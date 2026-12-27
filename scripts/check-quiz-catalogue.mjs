import assert from 'node:assert/strict';
import {QUIZZES,ALL_QUIZZES,validateQuizCatalogue} from '../src/features/quiz/catalogue.js';
import {scoreQuestion,calculateDimensionScores,calculateTotalScore,getQuizScoreBounds,findScoreRange} from '../src/features/quiz/scoring.js';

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
console.log('Quiz tests passed:',tests.length,'catalogue entries.');
