import assert from 'node:assert/strict';
import {parseAgentDispatch, ALLOWED_INTENTS, MAX_SKILLS} from '../src/features/agent/dispatcher.js';
const allow = ['breath','quiz_gad7','art_sleep'];
assert.deepEqual(parseAgentDispatch('{"intent":"焦虑","severity":2,"actions":["chat","breath","breath","unknown","quiz_gad7"]}',allow),
  {intent:'焦虑',severity:2,actions:['chat','breath','quiz_gad7']});
assert.equal(parseAgentDispatch('```json\n{"intent":"压力","severity":3,"actions":["breath"]}\n```',allow).actions[1],'breath');
assert.deepEqual(parseAgentDispatch('{"intent":"危机","severity":5,"actions":["chat","breath"]}',allow),
  {intent:'危机',severity:5,actions:['chat']});
for (const invalid of ['', 'not json', '{"intent":"无效","severity":2,"actions":["chat"]}',
  '{"intent":"焦虑","severity":0,"actions":["chat"]}', '{"intent":"焦虑","severity":6,"actions":["chat"]}',
  '{"intent":"焦虑","severity":2,"actions":"breath"}', '{"intent":"焦虑","severity":2,"actions":["chat",1]}', '[]', 'null']) {
  assert.equal(parseAgentDispatch(invalid,allow),null);
}
assert.ok(ALLOWED_INTENTS.has('中性'));
assert.equal(MAX_SKILLS,2);
console.log('Agent dispatcher tests passed: schema, allowlist, deduplication, max skills, crisis guard.');
