import assert from 'node:assert/strict';
import {getHistoricalChatSessions} from '../src/features/chat/history.js';

const active = {id:'active-session',msgs:[{role:'user',text:'hi'}]};
const previous = {id:'previous-session',msgs:[{role:'user',text:'昨天考试压力很大'}]};
assert.deepEqual(getHistoricalChatSessions([previous,active],'active-session'),[previous],
  'The active session must never be exposed as a previous conversation.');
assert.deepEqual(getHistoricalChatSessions([active],'active-session'),[],
  'A first message in a fresh session must produce no historical conversations.');
assert.deepEqual(getHistoricalChatSessions(null,'active-session'),[]);
assert.deepEqual(getHistoricalChatSessions([previous], 'another-session'),[previous],
  'A genuinely different session remains available as history.');

console.log('Chat memory tests passed: active-session isolation and first-contact history.');
