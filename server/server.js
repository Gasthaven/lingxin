// 聆心后端：API Key 保护、请求校验、限流与 SSE / JSON 代理。
require('dotenv').config();const express=require('express');const cors=require('cors');const {createRateLimiter,validateChatPayload}=require('./security');
const app=express();const PORT=process.env.PORT||3000;const DEEPSEEK_API_URL=process.env.DEEPSEEK_API_URL||'https://api.deepseek.com/v1/chat/completions';const DEEPSEEK_API_KEY=process.env.DEEPSEEK_API_KEY;const UPSTREAM_TIMEOUT_MS=45_000;
if(!DEEPSEEK_API_KEY)console.warn('[警告] 未设置 DEEPSEEK_API_KEY 环境变量，请求将失败。');app.set('trust proxy',1);
const allowedOrigins=new Set(['https://gasthaven.github.io','http://localhost:5173','http://localhost:3000','http://127.0.0.1:5173','http://127.0.0.1:3000',...(process.env.ALLOWED_ORIGINS||'').split(',').map(v=>v.trim()).filter(Boolean)]);
const corsOptions={origin(origin,callback){if(!origin)return callback(null,true);if(allowedOrigins.has(origin))return callback(null,true);console.warn('[CORS] 拒绝来源:',origin);return callback(new Error('不允许的跨域来源'));},methods:['POST','OPTIONS'],allowedHeaders:['Content-Type'],credentials:false,maxAge:600};
app.use(cors(corsOptions));app.use(express.json({limit:'256kb'}));app.options('/api/chat',cors(corsOptions));app.get('/health',(req,res)=>res.json({status:'ok',service:'lingxin-server',key_configured:!!DEEPSEEK_API_KEY,uptime:process.uptime()}));
const chatRateLimit=createRateLimiter({windowMs:60_000,maxRequests:60});
app.post('/api/chat',chatRateLimit,async(req,res)=>{
 const validation=validateChatPayload(req.body);if(!validation.ok)return res.status(400).json({error:validation.error});if(!DEEPSEEK_API_KEY)return res.status(503).json({error:'AI 服务暂不可用'});
 const payload=validation.payload;const controller=new AbortController();let timedOut=false;const timeout=setTimeout(()=>{timedOut=true;controller.abort();},UPSTREAM_TIMEOUT_MS);timeout.unref?.();
 const abortIfDisconnected=()=>{if(!res.writableEnded)controller.abort();};req.on('aborted',abortIfDisconnected);res.on('close',abortIfDisconnected);
 try{
  const upstreamRes=await fetch(DEEPSEEK_API_URL,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${DEEPSEEK_API_KEY}`},body:JSON.stringify(payload),signal:controller.signal});
  if(!upstreamRes.ok)return res.status(upstreamRes.status).json({error:'AI 上游服务暂不可用'});
  if(!payload.stream){const body=await upstreamRes.json().catch(()=>null);return res.status(200).json(body||{error:'AI 上游返回了无效响应'});}
  res.status(upstreamRes.status);res.setHeader('Content-Type','text/event-stream; charset=utf-8');res.setHeader('Cache-Control','no-cache, no-transform');res.setHeader('Connection','keep-alive');res.setHeader('X-Accel-Buffering','no');
  if(!upstreamRes.body){res.write('data: [DONE]\\n\\n');return res.end();}
  const reader=upstreamRes.body.getReader();const decoder=new TextDecoder('utf-8');let buffer='';
  while(true){const {done,value}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});const lines=buffer.split('\\n');buffer=lines.pop();for(const line of lines){if(res.destroyed){await reader.cancel().catch(()=>{});return;}res.write(line+'\\n');}}
  buffer+=decoder.decode();if(buffer)res.write(buffer+'\\n');res.write('data: [DONE]\\n\\n');return res.end();
 }catch(error){if(res.destroyed||res.writableEnded)return;const message=timedOut?'AI 服务响应超时，请稍后重试':'AI 服务连接中断，请稍后重试';console.error('[代理错误]',error.name,error.message);if(payload.stream&&res.headersSent){res.write(`data: ${JSON.stringify({error:message})}\\n\\n`);return res.end();}return res.status(timedOut?504:502).json({error:message});}
 finally{clearTimeout(timeout);req.off('aborted',abortIfDisconnected);res.off('close',abortIfDisconnected);}
});
app.listen(PORT,()=>console.log(`聆心 API 代理已启动，端口 ${PORT}`));
