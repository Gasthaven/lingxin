// Stable session IDs prevent collisions when separate chats share the same opening sentence.
export function createChatSessionId() {
  try { if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID(); } catch {}
  return 'lx-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,12);
}

export function upsertChatSession(history,sessionId,messages,now=new Date()) {
  const items=Array.isArray(history)?[...history]:[];
  const id=String(sessionId||createChatSessionId());
  const index=items.findIndex(item=>String(item.id)===id);
  const previous=index>=0?items[index]:null;
  const time=now.toLocaleDateString('zh-CN',{year:'numeric',month:'numeric',day:'numeric'})+' '+now.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'});
  const session={...(previous||{}),id,msgs:messages,time:previous?.time||time,updatedAt:now.toISOString()};
  if(index>=0)items[index]=session;else items.push(session);
  return items.slice(-30);
}


// Return only completed/other sessions; the active session is already present in chat messages.
export function getHistoricalChatSessions(history, currentSessionId) {
  if (!Array.isArray(history)) return [];
  return history.filter(session => session && String(session.id) !== String(currentSessionId));
}
