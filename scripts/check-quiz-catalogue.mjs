import assert from 'node:assert/strict';
import {QUIZZES,ALL_QUIZZES,MBTI_DIM_MAP,validateQuizCatalogue} from '../src/features/quiz/catalogue.js';
import {scoreQuestion,calculateDimensionScores,calculateTotalScore,getQuizScoreBounds,findScoreRange,calculateMbtiScores,getMbtiType} from '../src/features/quiz/scoring.js';

assert.deepEqual(validateQuizCatalogue(),[]);
const tests=[...QUIZZES,...ALL_QUIZZES];
const ids=tests.map(test=>test.id);
assert.equal(new Set(ids).size,ids.length);
assert.ok(ids.every(Boolean));
assert.equal(scoreQuestion({opts:['A','B','C','D'],rev:true},0),3);
assert.equal(scoreQuestion({opts:['A','B'],scoreByOption:[0,3]},1),3);
assert.equal(scoreQuestion({opts:['A','B']},-1),null);
assert.deepEqual(calculateDimensionScores([
  {dim:'A',opts:['0','1','2','3']},
  {dim:'A',opts:['0','1','2','3'],rev:true},
  {dim:'B',opts:['0','1','2','3'],scoreByOption:[0,2,4,6]}
],{0:3,1:0,2:2}),{A:3,B:4});
assert.equal(calculateTotalScore([{opts:['0','1','2'],scoreByOption:[0,2,4]}],{0:2}),4);
assert.deepEqual(getQuizScoreBounds([
  {opts:['0','1','2'],scoreByOption:[0,2,4]},
  {opts:['0','1'],rev:true}
]),{min:0,max:5});
assert.equal(findScoreRange([{range:[0,4],title:'low'},{range:[5,8],title:'high'}],6).title,'high');
const mbtiQuestions=[{},{},{},{}];
const mbtiDimensions=[['E','I'],['S','N'],['T','F'],['J','P']];
const mbtiScores=calculateMbtiScores(mbtiQuestions,{0:0,1:3,2:2,3:0},mbtiDimensions);
assert.deepEqual(mbtiScores,{E:2,I:0,S:0,N:2,T:0,F:1,J:2,P:0});
assert.equal(getMbtiType(mbtiScores),'ENFJ');
assert.equal(getMbtiType({E:1,I:1,S:0,N:0,T:0,F:0,J:0,P:0}),'ESTJ','ties preserve E/S/T/J preference');
// MBTI must be scored with the real catalogue data (60 questions + real dimension map), not a synthetic mapping.
const mbtiQuiz=QUIZZES.find(q=>q.id==='mbti');
const answerAll=value=>Object.fromEntries(mbtiQuiz.questions.map((_,i)=>[i,value]));
assert.deepEqual(calculateMbtiScores(mbtiQuiz.questions,answerAll(0),MBTI_DIM_MAP),{E:36,I:0,S:30,N:0,T:26,F:0,J:28,P:0},'real MBTI dimension map must score all 60 questions');
assert.equal(getMbtiType(calculateMbtiScores(mbtiQuiz.questions,answerAll(0),MBTI_DIM_MAP)),'ESTJ');
assert.equal(getMbtiType(calculateMbtiScores(mbtiQuiz.questions,answerAll(3),MBTI_DIM_MAP)),'INFP');
assert.equal(getMbtiType(calculateMbtiScores(mbtiQuiz.questions,answerAll(2),MBTI_DIM_MAP)),'INFP');
console.log('Quiz tests passed:',tests.length,'catalogue entries.');
