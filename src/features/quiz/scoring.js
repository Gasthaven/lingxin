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