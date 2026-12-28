const ALLOWED_INTENTS = new Set([
  '焦虑', '抑郁', '压力', '失眠', '愤怒', '孤独', '学业',
  '感情', '人际', '自我认知', '放松', '积极', '危机', '中性'
]);
const MAX_SKILLS = 2;

export function parseAgentDispatch(raw, allowedSkills) {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const clean = raw.trim()
    .replace(/^\x60{3}(?:json)?\s*/i, '')
    .replace(/\s*\x60{3}$/i, '')
    .trim();
  let value;
  try { value = JSON.parse(clean); } catch { return null; }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  if (typeof value.intent !== 'string' || !ALLOWED_INTENTS.has(value.intent)) return null;
  if (!Number.isInteger(value.severity) || value.severity < 1 || value.severity > 5) return null;
  if (!Array.isArray(value.actions) || !value.actions.every(action => typeof action === 'string')) return null;
  const allowlist = new Set(Array.isArray(allowedSkills) ? allowedSkills : []);
  const skills = [...new Set(value.actions)]
    .filter(action => action !== 'chat' && allowlist.has(action))
    .slice(0, MAX_SKILLS);
  return {
    intent: value.intent,
    severity: value.severity,
    actions: value.severity === 5 ? ['chat'] : ['chat', ...skills]
  };
}
export {ALLOWED_INTENTS, MAX_SKILLS};
