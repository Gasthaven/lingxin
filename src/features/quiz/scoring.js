export function getQuestionScores(question) {
  if(!question||!Array.isArray(question.opts)) return [];
  if(Array.isArray(question.scoreByOption)) return question.scoreByOption;
  return question.opts.map((_,i)=>question.rev?question.opts.length-1-i:i);
}
export function scoreQuestion(question,answer) {
  if(!Number.isInteger(answer)||answer<0||answer>=(question?.opts?.length||0)) return null;
  const score=getQuestionScores(question)[answer];
  return Number.isFinite(score)?score:null;
}
export function calculateDimensionScores(questions,answers) {
  const totals=Object.create(null),counts=Object.create(null);
  (questions||[]).forEach((q,i)=>{
    if(!q.dim)return;
    const score=scoreQuestion(q,answers?.[i]);
    if(score===null)return;
    totals[q.dim]=(totals[q.dim]||0)+score;counts[q.dim]=(counts[q.dim]||0)+1;
  });
  return Object.fromEntries(Object.keys(totals).map(k=>[k,Number((totals[k]/counts[k]).toFixed(2))]));
}
export function calculateTotalScore(questions,answers) {
  return (questions||[]).reduce((sum,q,i)=>sum+(scoreQuestion(q,answers?.[i])??0),0);
}
export function getQuizScoreBounds(questions) {
  let min=0,max=0;
  (questions||[]).forEach(q=>{const s=getQuestionScores(q);if(!s.length||s.some(x=>!Number.isFinite(x)))return;min+=Math.min(...s);max+=Math.max(...s);});
  return {min,max};
}
export function findScoreRange(results,total) {
  return (results||[]).find(x=>Array.isArray(x.range)&&total>=x.range[0]&&total<=x.range[1])||null;
}

export function calculateMbtiScores(questions,answers,dimensionMap) {
  const scores={E:0,I:0,S:0,N:0,T:0,F:0,J:0,P:0};
  (questions||[]).forEach((question,index)=>{
    const answer=answers?.[index];
    const dimension=dimensionMap?.[index];
    if(!Number.isInteger(answer)||answer<0||answer>3||!Array.isArray(dimension)||dimension.length!==2) return;
    const [pole1,pole2]=dimension;
    if(!(pole1 in scores)||!(pole2 in scores)) return;
    if(answer<2) scores[pole1]+=(answer===0?2:1);
    else scores[pole2]+=(answer===3?2:1);
  });
  return scores;
}

export function getMbtiType(scores) {
  return (scores.E>=scores.I?'E':'I')+
    (scores.S>=scores.N?'S':'N')+
    (scores.T>=scores.F?'T':'F')+
    (scores.J>=scores.P?'J':'P');
}
