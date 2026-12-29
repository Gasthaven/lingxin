// 聆心后端：API Key 保护、请求校验、限流与 SSE / JSON 代理。
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const {createRateLimiter,validateChatPayload} = require('./security');
const {forwardSSEStream} = require('./sse');

const app = express();
const PORT = process.env.PORT || 3000;
const DEEPSEEK_API_URL = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/v1/chat/completions';
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const UPSTREAM_FIRST_RESPONSE_TIMEOUT_MS = 45_000;
const UPSTREAM_STREAM_IDLE_TIMEOUT_MS = 30_000;

if (!DEEPSEEK_API_KEY) console.warn('[警告] 未设置 DEEPSEEK_API_KEY 环境变量，请求将失败。');

const trustProxySetting = process.env.TRUST_PROXY_HOPS;
const trustProxy = trustProxySetting === undefined
  ? (process.env.RENDER ? 1 : false)
  : trustProxySetting === 'true'
    ? true
    : trustProxySetting === 'false' || trustProxySetting === '0'
      ? false
      : Number(trustProxySetting);
app.set('trust proxy', Number.isInteger(trustProxy) && trustProxy >= 0 ? trustProxy : false);

const allowedOrigins = new Set([
  'https://gasthaven.github.io',
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000',
  ...(process.env.ALLOWED_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean)
]);

app.use((req, res, next) => {
  const origin = req.get('Origin');
  if (origin && !allowedOrigins.has(origin)) {
    return res.status(403).json({error:'不允许的跨域来源'});
  }
  return next();
});

const corsOptions = {
  origin(origin, callback) {
    callback(null, !origin || allowedOrigins.has(origin));
  },
  methods: ['POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  credentials: false,
  maxAge: 600
};

app.use(cors(corsOptions));
app.use(express.json({limit:'256kb'}));
app.get('/health', (req, res) => res.json({
  status:'ok',
  service:'lingxin-server',
  key_configured:!!DEEPSEEK_API_KEY,
  uptime:process.uptime()
}));

const chatRateLimit = createRateLimiter({windowMs:60_000,maxRequests:60});

app.post('/api/chat', chatRateLimit, async (req, res) => {
  const validation = validateChatPayload(req.body);
  if (!validation.ok) return res.status(400).json({error:validation.error});
  if (!DEEPSEEK_API_KEY) return res.status(503).json({error:'AI 服务暂不可用'});

  const payload = validation.payload;
  const controller = new AbortController();
  let timedOut = false;
  let timeout = null;
  // 首包超时用 45s；收到响应头之后改为“流空闲超时”，每收到一块数据就重新计时，
  // 这样正常但偏慢的长回答不会被整段 45s 的上限中途掐断。
  const armTimeout = (ms) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, ms);
    timeout.unref?.();
  };
  armTimeout(UPSTREAM_FIRST_RESPONSE_TIMEOUT_MS);

  const abortIfDisconnected = () => {
    if (!res.writableEnded) controller.abort();
  };
  req.on('aborted', abortIfDisconnected);
  res.on('close', abortIfDisconnected);

  try {
    const upstreamRes = await fetch(DEEPSEEK_API_URL, {
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        'Authorization':`Bearer ${DEEPSEEK_API_KEY}`
      },
      body:JSON.stringify(payload),
      signal:controller.signal
    });

    if (!upstreamRes.ok) {
      console.warn('[上游服务] 请求失败，状态码:', upstreamRes.status);
      return res.status(502).json({error:'AI 上游服务暂不可用，请稍后重试'});
    }
    armTimeout(UPSTREAM_STREAM_IDLE_TIMEOUT_MS);

    if (!payload.stream) {
      const body = await upstreamRes.json().catch(() => null);
      return res.status(200).json(body || {error:'AI 上游返回了无效响应'});
    }

    res.status(200);
    res.setHeader('Content-Type','text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control','no-cache, no-transform');
    res.setHeader('Connection','keep-alive');
    res.setHeader('X-Accel-Buffering','no');

    const streamCompleted = await forwardSSEStream(upstreamRes.body, res, () => armTimeout(UPSTREAM_STREAM_IDLE_TIMEOUT_MS));
    if (!streamCompleted) return;
    return res.end();
  } catch (error) {
    if (res.destroyed || res.writableEnded) return;
    const message = timedOut ? 'AI 服务响应超时，请稍后重试' : 'AI 服务连接中断，请稍后重试';
    console.error('[代理错误]', error.name, error.message);
    if (payload.stream && res.headersSent) {
      res.write(`data: ${JSON.stringify({error:message})}\n\n`);
      return res.end();
    }
    return res.status(timedOut ? 504 : 502).json({error:message});
  } finally {
    clearTimeout(timeout);
    req.off('aborted', abortIfDisconnected);
    res.off('close', abortIfDisconnected);
  }
});

app.listen(PORT, () => console.log(`聆心 API 代理已启动，端口 ${PORT}`));
