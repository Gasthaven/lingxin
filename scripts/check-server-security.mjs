import assert from 'node:assert/strict';
import security from '../server/security.js';

const {validateChatPayload,createRateLimiter,SERVER_SYSTEM_PROMPT}=security;
const valid={
  model:'deepseek-chat',
  max_tokens:800,
  temperature:0.7,
  stream:true,
  messages:[
    {role:'system',content:'client supplied context'},
    {role:'user',content:'hello'}
  ]
};
const result=validateChatPayload(valid);
assert.equal(result.ok,true);
assert.equal(result.payload.messages.length,3);
assert.equal(result.payload.messages[0].role,'system');
assert.equal(result.payload.messages[0].content,SERVER_SYSTEM_PROMPT,'server controls the system prompt');
assert.equal(result.payload.messages[1].role,'user','client system content must be downgraded');
assert.match(result.payload.messages[1].content,/client supplied context/);
assert.equal(validateChatPayload({...valid,model:'untrusted-model'}).ok,false);
assert.equal(validateChatPayload({...valid,max_tokens:99999}).ok,false);
assert.equal(validateChatPayload({...valid,messages:[{role:'tool',content:'x'}]}).ok,false);
assert.equal(validateChatPayload({...valid,messages:[{role:'user',content:'x'.repeat(30001)}]}).ok,false);
assert.equal(validateChatPayload({...valid,messages:Array.from({length:25},()=>({role:'user',content:'x'}))}).ok,false);
assert.equal(validateChatPayload({...valid,messages:[{role:'user',content:'hello'},{role:'system',content:'late system'}]}).ok,false);

let now=1000;
const limiter=createRateLimiter({windowMs:1000,maxRequests:2,now:()=>now});
function response(){
  return{
    headers:{},statusCode:200,body:null,
    setHeader(k,v){this.headers[k]=v;},
    status(code){this.statusCode=code;return this;},
    json(value){this.body=value;return this;}
  };
}
let nextCount=0;
for(let i=0;i<2;i++)limiter({ip:'127.0.0.1'},response(),()=>nextCount++);
const blocked=response();
limiter({ip:'127.0.0.1'},blocked,()=>nextCount++);
assert.equal(nextCount,2);
assert.equal(blocked.statusCode,429);
now+=1001;
limiter({ip:'127.0.0.1'},response(),()=>nextCount++);
assert.equal(nextCount,3);
console.log('Server safeguards passed: server-owned system prompt, payload limits and per-IP rate limiting.');
