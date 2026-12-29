// Stable session IDs prevent collisions when separate chats share the same opening sentence.
const isRecord=item=>item!==null&&typeof item==='object'&&!Array.isArray(item);
export function createChatSessionId() {
  try { if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID(); } catch {}
  return 'lx-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,12);
}

export function upsertChatSession(history,sessionId,messages,now=new Date()) {
  const items=Array.isArray(history)?history.filter(item=>item&&isRecord(item)):[];
  const id=String(sessionId||createChatSessionId());
  const previous=items.find(item=>String(item.id)===id)||null;
  // 只用有效记录参与“最近使用”排序：更新后的会话移到末尾，并刷新显示时间。
  const rest=items.filter(item=>String(item.id)!==id);
  const time=now.toLocaleDateString('zh-CN',{year:'numeric',month:'numeric',day:'numeric'})+' '+now.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'});
  const session={...(previous||{}),id,msgs:messages,time};
  rest.push(session);
  return rest.slice(-30);
}


// Return only completed/other sessions; the active session is already present in chat messages.
export function getHistoricalChatSessions(history, currentSessionId) {
  if (!Array.isArray(history)) return [];
  return history.filter(session => session && String(session.id) !== String(currentSessionId));
}
