import assert from 'node:assert/strict';
import { createInitialState, createAppStore } from '../src/state/store.js';

const values = new Map([
  ['lx_dark','1'],['lx_style','steady'],
  ['lx_chat_history',JSON.stringify([{id:'session-1',msgs:[{role:'user',text:'hello'}]},{msgs:[]}])],
  ['lx_d',JSON.stringify([{date:'2026-12-28',mood:{sc:4,lb:'平静'}}])],
  ['lx_grat',JSON.stringify([{date:'2026-12-27',items:['阳光','','']}])],
  ['lx_profile',JSON.stringify({nickname:'小树',testHistory:[]})],
  ['lx_quiz_draft',JSON.stringify({quizId:'mbti',quizStep:2,quizAns:{1:0}})]
]);
const storage={getItem(key){return values.has(key)?values.get(key):null;},setItem(key,value){values.set(key,String(value));return true;},removeItem(key){values.delete(key);return true;}};
let id=0;
const initial=createInitialState({storage,createChatSessionId:()=>'session-new-'+(++id)});
assert.equal(initial.darkMode,true);assert.equal(initial.chatStyle,'steady');assert.equal(initial.chatHistory.length,2);
assert.equal(initial.chatHistory[0].id,'session-1');assert.equal(initial.chatHistory[1].id,'session-new-1');assert.equal(initial.chatSessionId,'session-new-2');
assert.equal(initial.moodDiaries.length,1);assert.equal(initial.gratSaved.length,1);assert.equal(initial.userProfile.nickname,'小树');assert.equal(initial.quizDraft.quizStep,2);
const store=createAppStore(initial);let notifications=0;let lastPatch;
const unsubscribe=store.subscribe((state,patch,previous)=>{notifications++;lastPatch={page:patch.page,previousPage:previous.page,currentPage:state.page};});
store.patch({page:'quiz',quizStep:3});assert.equal(store.state.page,'quiz');assert.equal(store.state.quizStep,3);assert.equal(notifications,1);
assert.deepEqual(lastPatch,{page:'quiz',previousPage:'chat',currentPage:'quiz'});
assert.throws(()=>{store.state.page='chat';},TypeError);
assert.throws(()=>{store.state.moodDiaries[0].mood.sc=1;},TypeError);
assert.throws(()=>{store.state.chatHistory[0].msgs[0].text='changed';},TypeError);
assert.throws(()=>{delete store.state.page;},TypeError);
assert.throws(()=>{Object.defineProperty(store.state,'page',{value:'chat'});},TypeError);
assert.throws(()=>store.patch(null),TypeError);unsubscribe();store.patch({page:'profile'});assert.equal(notifications,1);
const malformedStorage={getItem:()=>'{bad json',setItem:()=>true,removeItem:()=>true};
const fallback=createInitialState({storage:malformedStorage,createChatSessionId:()=>'fallback-id'});
assert.deepEqual(fallback.chatHistory,[]);assert.deepEqual(fallback.moodDiaries,[]);assert.equal(fallback.userProfile,null);assert.equal(fallback.quizDraft,null);
const invalidStorage={getItem:key=>key==='lx_d'?JSON.stringify({not:'an array'}):key==='lx_profile'?JSON.stringify([]):null,setItem:()=>true,removeItem:()=>true};
const sanitized=createInitialState({storage:invalidStorage,createChatSessionId:()=>'sanitized-id'});
assert.deepEqual(sanitized.moodDiaries,[]);assert.equal(sanitized.userProfile,null);
console.log('State store checks passed: persisted-data validation, malformed-data fallback, patch notifications and deep read-only state.');
