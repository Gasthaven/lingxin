// Centralized application state initialization and patch-based updates.
// Persisted values are validated at the boundary; nested state is read-only as well.
function readJSON(storage,key,fallback){try{const value=storage.getItem(key);return value==null?fallback:JSON.parse(value);}catch{return fallback;}}
const isRecord=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const asArray=value=>Array.isArray(value)?value:[];
export function createInitialState({storage,createChatSessionId}){
 const history=asArray(readJSON(storage,'lx_chat_history',[])).filter(isRecord).map(item=>({...item,id:typeof item.id==='string'&&item.id?item.id:createChatSessionId(),msgs:asArray(item.msgs).filter(message=>isRecord(message)&&['user','ai','system-notice'].includes(message.role)&&typeof message.text==='string')}));
 const profileValue=readJSON(storage,'lx_profile',null);const profile=isRecord(profileValue)?{...profileValue,testHistory:asArray(profileValue.testHistory).filter(isRecord)}:null;
 const draftValue=readJSON(storage,'lx_quiz_draft',null);const quizDraft=isRecord(draftValue)&&typeof draftValue.quizId==='string'?{...draftValue,quizStep:Number.isInteger(draftValue.quizStep)&&draftValue.quizStep>=0?draftValue.quizStep:0,quizAns:isRecord(draftValue.quizAns)?draftValue.quizAns:{}}:null;
 return{page:'chat',darkMode:storage.getItem('lx_dark')==='1',quizActive:null,quizStep:0,quizAns:{},quizResult:null,chatMsgs:[{role:'ai',text:'想聊聊吗？'}],chatInput:'',chatLoading:false,chatStyle:storage.getItem('lx_style')||'gentle',chatListening:false,showHistory:false,chatHistory:history,chatSessionId:createChatSessionId(),returnTo:null,kDetail:null,kShowAll:false,moodSel:null,moodNote:'',moodSaved:false,moodDiaries:asArray(readJSON(storage,'lx_d',[])).filter(entry=>isRecord(entry)&&typeof entry.date==='string'&&isRecord(entry.mood)),activeRelax:null,breathPhase:null,breathCycle:0,medStarted:false,medStep:0,gratItems:['','',''],doodleTool:'pen',doodleColor:'#B07B3A',doodleSize:6,gratSaved:asArray(readJSON(storage,'lx_grat',[])).filter(entry=>isRecord(entry)&&Array.isArray(entry.items)),userProfile:profile,quizDraft};
}
export function createAppStore(initialState){
 const target={...initialState};const listeners=new Set();const proxyCache=new WeakMap();
 function protect(value){if(!value||typeof value!=='object')return value;if(proxyCache.has(value))return proxyCache.get(value);const proxy=new Proxy(value,{get(object,key,receiver){return protect(Reflect.get(object,key,receiver));},set(){throw new TypeError('Application state is read-only; use appStore.patch().');},deleteProperty(){throw new TypeError('Application state keys cannot be deleted.');},defineProperty(){throw new TypeError('Application state keys cannot be redefined.');}});proxyCache.set(value,proxy);return proxy;}
 const state=protect(target);
 function patch(updates){if(!updates||typeof updates!=='object'||Array.isArray(updates))throw new TypeError('State patch must be a plain object.');const previous={};for(const key of Object.keys(updates))previous[key]=target[key];Object.assign(target,updates);for(const listener of listeners)listener(state,updates,previous);return state;}
 function subscribe(listener){if(typeof listener!=='function')throw new TypeError('State listener must be a function.');listeners.add(listener);return()=>listeners.delete(listener);}
 return Object.freeze({state,patch,subscribe});
}
