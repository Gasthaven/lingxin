// ─── 聆心后端代理服务器 ─────────────────────────────────────────────────────
// 职责：隐藏 DeepSeek API Key，透传前端请求，支持流式(SSE)与非流式两种模式
// 部署：Render.com 免费层（Node.js + Express）
// ────────────────────────────────────────────────────────────────────────────

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── 配置 ────────────────────────────────────────────────────────────────────
const DEEPSEEK_API_URL =
  process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/v1/chat/completions';
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;

if (!DEEPSEEK_API_KEY) {
  console.warn('[警告] 未设置 DEEPSEEK_API_KEY 环境变量，请求将失败。');
}

// ─── CORS 跨域配置 ───────────────────────────────────────────────────────────
// 允许 GitHub Pages（*.github.io）、localhost 开发环境，以及自定义前端域名
const ALLOWED_ORIGINS = [
  /^https:\/\/[a-zA-Z0-9-]+\.github\.io$/,       // GitHub Pages 静态站
  /^https:\/\/[a-zA-Z0-9-]+\.github\.io\/.*$/,   // GitHub Pages 子路径（Origin 不含路径，保留以防自定义）
  /^http:\/\/localhost(:\d+)?$/,                   // 本地开发
  /^http:\/\/127\.0\.0\.1(:\d+)?$/,               // 本地 IP
];

// 额外允许的域名（通过环境变量配置，逗号分隔）
if (process.env.ALLOWED_ORIGINS) {
  process.env.ALLOWED_ORIGINS.split(',').forEach(origin => {
    const trimmed = origin.trim();
    if (trimmed) ALLOWED_ORIGINS.push(new RegExp('^' + trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'));
  });
}

const corsOptions = {
  origin(origin, callback) {
    // 允许无 Origin 的请求（如 curl / Postman 测试）
    if (!origin) return callback(null, true);
    const allowed = ALLOWED_ORIGINS.some(regex => regex.test(origin));
    if (allowed) {
      callback(null, true);
    } else {
      console.warn(`[CORS] 拒绝来源: ${origin}`);
      callback(new Error('不允许的跨域来源'));
    }
  },
  methods: ['POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  credentials: false,
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));

// 预检请求
app.options('/api/chat', cors(corsOptions));

// ─── 健康检查 ────────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'lingxin-server',
    deepseek_url: DEEPSEEK_API_URL,
    key_configured: !!DEEPSEEK_API_KEY,
    uptime: process.uptime(),
  });
});

// ─── 核心路由：/api/chat ─────────────────────────────────────────────────────
// 自动透传前端 payload（model / messages / temperature / max_tokens / stream 等）
// 流式请求：以 SSE 方式逐块转发 DeepSeek 响应
// 非流式请求：等待完整响应后返回 JSON
app.post('/api/chat', async (req, res) => {
  const payload = req.body;

  if (!payload || !Array.isArray(payload.messages)) {
    return res.status(400).json({ error: '请求体必须包含 messages 数组' });
  }

  if (!DEEPSEEK_API_KEY) {
    return res.status(500).json({ error: '服务器未配置 DEEPSEEK_API_KEY' });
  }

  const isStream = payload.stream === true;

  try {
    const upstreamRes = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    // 透传 HTTP 状态码
    res.status(upstreamRes.status);

    // ── 流式模式：SSE 透传 ──
    if (isStream) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no'); // 禁用 Nginx 缓冲

      if (!upstreamRes.body) {
        res.write('data: [DONE]\n\n');
        return res.end();
      }

      const reader = upstreamRes.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // 按行切分 SSE 数据，逐行转发
        const lines = buffer.split('\n');
        buffer = lines.pop(); // 保留可能不完整的最后一行

        for (const line of lines) {
          res.write(line + '\n');
        }
      }

      // 刷新缓冲区剩余内容
      if (buffer) res.write(buffer + '\n');
      res.write('data: [DONE]\n\n');
      res.end();
      return;
    }

    // ── 非流式模式：完整 JSON 透传 ──
    const data = await upstreamRes.json();
    res.json(data);

  } catch (err) {
    console.error('[代理错误]', err.message);
    if (isStream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    } else {
      res.status(502).json({ error: '上游服务请求失败', detail: err.message });
    }
  }
});

// ─── 启动 ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`┌─────────────────────────────────────────────┐`);
  console.log(`│  聆心后端代理已启动                           │`);
  console.log(`│  本地地址: http://localhost:${PORT}             │`);
  console.log(`│  聊天接口: POST /api/chat                     │`);
  console.log(`│  健康检查: GET  /health                       │`);
  console.log(`│  DeepSeek: ${DEEPSEEK_API_URL.slice(0, 42)}... │`);
  console.log(`└─────────────────────────────────────────────┘`);
});
