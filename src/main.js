import './styles/main.css';
import { MBTI_TYPES, MBTI_DIM_MAP, MBTI_FULL_QUESTIONS, QUIZZES, ALL_QUIZZES } from './features/quiz/catalogue.js';
import { TIPS, ARTS, MOODS, MED_STEPS } from './data/content-library.js';
import { safeStorage as localStorage } from './services/storage.js';
import { createChatSessionId, upsertChatSession } from './features/chat/history.js';
import { calculateDimensionScores, calculateTotalScore, getQuizScoreBounds, findScoreRange } from './features/quiz/scoring.js';

// ─── CONFIG ───────────────────────────────────────────────────────────────────
// 后端代理地址（Render 线上部署）
// 本地开发时可改为 http://localhost:3000/api/chat
const API_URL = "https://lingxin-server.onrender.com/api/chat";
// DeepSeek 官方 API 模型名（deepseek-chat / deepseek-reasoner）
// 若后端切换为 SiliconFlow，请改为 deepseek-ai/DeepSeek-V3
const MODEL   = "deepseek-chat";

// ─── COLORS ───────────────────────────────────────────────────────────────────
const LIGHT = {
  bg:"#F5F2EE", card:"#fff", border:"#EDE9E3",
  txt:"#2C2C2C", sub:"#888", light:"#bbb",
  brown:"#B07B3A", brownL:"#F0E4CC",
  green:"#3D6B5A", greenL:"#D4E8DF",
  rose:"#8B5A5A",
};
const DARK = {
  bg:"#1A1A1E", card:"#26262C", border:"#38383F",
  txt:"#EFEFEF", sub:"#999", light:"#555",
  brown:"#C8894A", brownL:"#2E2014",
  green:"#4A8A70", greenL:"#1A2E28",
  rose:"#A07070",
};
// C 是动态代理，render() 时自动跟随 darkMode
const C = new Proxy({}, {
  get(_, key) {
    return (typeof state !== 'undefined' && state.darkMode ? DARK : LIGHT)[key];
  }
});

// ─── SHARED SVG ───────────────────────────────────────────────────────────────
const AI_AVATAR_SVG = '<img class="lx-brand-logo ai-brand-logo" src="./assets/embedded/7602a8025b34.webp" alt="">';

// ─── GRADIENT CONSTANTS ───────────────────────────────────────────────────────
const G_BROWN = 'linear-gradient(135deg,#C8894A,#A06830)';
const G_GREEN = 'linear-gradient(135deg,#4A7A68,#2E5A48)';
const G_ROSE  = 'linear-gradient(135deg,#A06868,#7A4848)';
const G_PURPLE = 'linear-gradient(135deg,#C8A0C0,#8870A8,#6858A0)';

/* ── 聆心自定义水彩插画图标系统：由用户提供的插画集裁剪而成 ── */
const LX_ICON_DATA = {
  "🎭": "./assets/embedded/49a5f9176d51.webp",
  "🌈": "./assets/embedded/49a5f9176d51.webp",
  "💬": "./assets/embedded/6cfc912acd98.webp",
  "💕": "./assets/embedded/6cfc912acd98.webp",
  "💌": "./assets/embedded/6cfc912acd98.webp",
  "📚": "./assets/embedded/1425e4aea572.webp",
  "📖": "./assets/embedded/1425e4aea572.webp",
  "🎓": "./assets/embedded/1425e4aea572.webp",
  "📋": "./assets/embedded/1425e4aea572.webp",
  "🌸": "./assets/embedded/9566edf5e6e3.webp",
  "🌻": "./assets/embedded/9566edf5e6e3.webp",
  "💚": "./assets/embedded/9566edf5e6e3.webp",
  "💛": "./assets/embedded/9566edf5e6e3.webp",
  "🌿": "./assets/embedded/0345d62ebfca.webp",
  "🫁": "./assets/embedded/94649d4b3f64.webp",
  "🌊": "./assets/embedded/94649d4b3f64.webp",
  "🌙": "./assets/embedded/31ed7caf5aa5.webp",
  "🌌": "./assets/embedded/31ed7caf5aa5.webp",
  "☀️": "./assets/embedded/2c5b6c5f853c.webp",
  "🌅": "./assets/embedded/2c5b6c5f853c.webp",
  "🎨": "./assets/embedded/d922dfa82e9b.webp",
  "🧩": "./assets/embedded/d922dfa82e9b.webp",
  "🪞": "./assets/embedded/0825b396645f.webp",
  "🧠": "./assets/embedded/67b0d4ab8cec.webp",
  "🔬": "./assets/embedded/0825b396645f.webp",
  "🤝": "./assets/embedded/02c16d2589e8.webp",
  "👥": "./assets/embedded/02c16d2589e8.webp",
  "🫂": "./assets/embedded/02c16d2589e8.webp",
  "💪": "./assets/embedded/2c5b6c5f853c.webp",
  "🏆": "./assets/embedded/18ff4adfcba2.webp",
  "⭐": "./assets/embedded/18ff4adfcba2.webp",
  "🧭": "./assets/embedded/18ff4adfcba2.webp",
  "🧬": "./assets/embedded/0345d62ebfca.webp",
  "🌱": "./assets/embedded/05abf03c69dd.webp",
  "🌳": "./assets/embedded/5db48c2d48b6.webp",
  "🪴": "./assets/embedded/05abf03c69dd.webp",
  "🌰": "./assets/embedded/05abf03c69dd.webp",
  "😴": "./assets/embedded/31ed7caf5aa5.webp",
  "😰": "./assets/embedded/c8d50d44b74e.webp",
  "😤": "./assets/embedded/c8d50d44b74e.webp",
  "🌧️": "./assets/embedded/128042af05e0.webp",
  "🌬️": "./assets/embedded/94649d4b3f64.webp",
  "🏠": "./assets/embedded/9b32a1ba9253.webp",
  "🔒": "./assets/embedded/9b32a1ba9253.webp",
  "🆘": "./assets/embedded/9b32a1ba9253.webp",
  "📟": "./assets/embedded/18ff4adfcba2.webp",
  "📧": "./assets/embedded/dc20cfca3753.webp",
  "📞": "./assets/embedded/dc20cfca3753.webp",
  "✨": "./assets/embedded/5db48c2d48b6.webp",
  "🦉": "./assets/embedded/67b0d4ab8cec.webp",
  "🧘": "./assets/embedded/f905a2077ab9.webp",
  "🕯️": "./assets/embedded/f905a2077ab9.webp",
  "🔥": "./assets/embedded/2c5b6c5f853c.webp",
  "💡": "./assets/embedded/18ff4adfcba2.webp",
  "⏸️": "./assets/embedded/f905a2077ab9.webp"
};
function iconEl(icon, size=24, extraStyle={}) {
  const src = LX_ICON_DATA[icon];
  if (!src) {
    const fallback = document.createElement('span');
    fallback.textContent = icon || '';
    fallback.style.cssText = `font-size:${size}px;line-height:1;display:inline-flex;align-items:center;justify-content:center;`;
    return fallback;
  }
  const img = document.createElement('img');
  img.src = src;
  img.alt = '';
  img.setAttribute('aria-hidden','true');
  img.className = 'custom-lx-icon';
  img.style.width = size + 'px';
  img.style.height = size + 'px';
  img.style.objectFit = 'contain';
  img.style.display = 'block';
  img.style.flexShrink = '0';
  Object.assign(img.style, extraStyle);
  return img;
}


// 统一的线性界面图标：用于工具栏和操作控件，避免系统 Emoji 风格不一致。
function uiIcon(name, size=18) {
  const paths = {
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    history: '<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5m4-1v5l3 2"/>',
    trash: '<path d="M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6"/>',
    send: '<path d="M12 19V5m-7 7 7-7 7 7"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8V3"/>',
    check: '<path d="m5 12 4 4L19 6"/>'
  };
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('width',String(size));
  svg.setAttribute('height',String(size));
  svg.setAttribute('fill','none');
  svg.setAttribute('stroke','currentColor');
  svg.setAttribute('stroke-width','1.8');
  svg.setAttribute('stroke-linecap','round');
  svg.setAttribute('stroke-linejoin','round');
  svg.setAttribute('aria-hidden','true');
  svg.style.display='block';
  svg.style.flexShrink='0';
  svg.innerHTML = paths[name] || '';
  return svg;
}


// ─── STATE ────────────────────────────────────────────────────────────────────
let state = {
  page: "chat",
  darkMode: (() => { try { return localStorage.getItem('lx_dark')==='1'; } catch{ return false; } })(),
  // quiz
  quizActive: null, quizStep: 0, quizAns: {}, quizResult: null,
  // chat
  chatMsgs: [{role:"ai", text:'想聊聊吗？'}],
  chatInput: "", chatLoading: false,
  chatStyle: (()=>{ try { return localStorage.getItem('lx_style')||'gentle'; } catch{ return 'gentle'; } })(),
  chatListening: false,
  showHistory: false,
  chatHistory: (() => {
    try {
      const items = JSON.parse(localStorage.getItem("lx_chat_history") || "[]");
      return Array.isArray(items) ? items.map(item => ({...item,id:item.id ?? createChatSessionId()})) : [];
    } catch { return []; }
  })(),
  chatSessionId: createChatSessionId(),
  // navigation context
  returnTo: null,  // 记录从哪里跳转来的，用于返回
  // knowledge
  kDetail: null, kShowAll: false,
  // mood
  moodSel: null, moodNote: "", moodSaved: false,
  moodDiaries: (() => { try { return JSON.parse(localStorage.getItem("lx_d")||"[]"); } catch{ return []; } })(),
  activeRelax: null,
  // breath
  breathPhase: null, breathCycle: 0,
  // meditate
  medStarted: false, medStep: 0,
  // gratitude
  gratItems: ["","",""],
  // doodle
  doodleTool: "pen", doodleColor: "#B07B3A", doodleSize: 6,
  // gratitude saved entries (persisted to localStorage so AI memory survives refresh)
  gratSaved: (() => { try { return JSON.parse(localStorage.getItem('lx_grat')||'[]'); } catch { return []; } })(),
  // personal profile
  userProfile: (() => { try { return JSON.parse(localStorage.getItem('lx_profile')||'null'); } catch{ return null; } })(),
  // quiz draft (for "暂时离开" feature)
  quizDraft: (() => { try { return JSON.parse(localStorage.getItem('lx_quiz_draft')||'null'); } catch{ return null; } })(),
};

function saveQuizDraft() {
  const { quizActive, quizStep, quizAns, returnTo } = state;
  if (!quizActive || quizStep === undefined) return;
  const draft = {
    quizId: quizActive.id,
    quizTitle: quizActive.title,
    quizStep: quizStep,
    quizAns: quizAns,
    returnTo: returnTo || null,
    savedAt: Date.now(),
  };
  state.quizDraft = draft;
  try { localStorage.setItem('lx_quiz_draft', JSON.stringify(draft)); } catch{}
}

function clearQuizDraft() {
  state.quizDraft = null;
  try { localStorage.removeItem('lx_quiz_draft'); } catch{}
}

function resumeQuizDraft() {
  const draft = state.quizDraft;
  if (!draft) return;
  const quiz = ALL_QUIZZES.find(q => q.id === draft.quizId) || QUIZZES.find(q => q.id === draft.quizId);
  if (!quiz) { clearQuizDraft(); return; }
  setState({
    quizActive: quiz,
    quizStep: draft.quizStep || 0,
    quizAns: draft.quizAns || {},
    quizResult: null,
    returnTo: draft.returnTo || null,
  });
}

function saveProfile(profile) {
  state.userProfile = profile;
  try { localStorage.setItem('lx_profile', JSON.stringify(profile)); } catch{}
}
function updateProfile(patch) {
  const newProfile = { ...(state.userProfile || {}), ...patch };
  saveProfile(newProfile);
}

// ─── 综合记忆上下文：汇聚用户所有数据，让 AI 拥有完整记忆 ──────────────────
function buildMemoryContext() {
  const sections = [];

  // ── 1. 基础档案 ──
  const p = state.userProfile;
  if (p) {
    const profileParts = [];
    if (p.nickname) profileParts.push('昵称：' + p.nickname);
    if (p.age) profileParts.push('年龄：' + p.age);
    if (p.gender) profileParts.push('性别：' + p.gender);
    if (p.grade) profileParts.push('年级：' + p.grade);
    if (p.major) profileParts.push('专业：' + p.major);
    if (p.concerns && p.concerns.length) profileParts.push('关注议题：' + p.concerns.join('、'));
    if (p.bio) profileParts.push('个性签名：' + p.bio);
    if (profileParts.length) sections.push('【基本信息】\n' + profileParts.join('\n'));
  }

  // ── 2. 测试历史（全部，含结果描述）──
  if (p && p.testHistory && p.testHistory.length > 0) {
    const tests = p.testHistory.map(t => {
      let line = `${t.date} ${t.testName}：${t.resultTitle}`;
      if (t.resultTag) line += `（${t.resultTag}）`;
      if (t.resultDesc) line += `\n  结果描述：${t.resultDesc.slice(0,120)}`;
      return line;
    }).join('\n');
    sections.push(`【心理测试历史】（共${p.testHistory.length}次）\n${tests}`);
  }

  // ── 3. 情绪日记与趋势分析 ──
  const diaries = state.moodDiaries || [];
  if (diaries.length > 0) {
    const recent = diaries.slice(0, 14); // 最近14天
    const lines = recent.map(d => {
      const sc = d.mood?.sc || 3;
      const moodLabel = d.mood?.lb || '未知';
      let line = `${d.date} 心情：${moodLabel}(${sc}/5)`;
      if (d.note) line += `，日记：「${d.note.slice(0,80)}」`;
      return line;
    }).join('\n');

    // 趋势分析
    const scores = recent.map(d => d.mood?.sc || 3);
    const avg = (scores.reduce((a,b)=>a+b,0) / scores.length).toFixed(1);
    const trend = scores.length >= 2
      ? (scores[0] > scores[scores.length-1] ? '下降趋势' : scores[0] < scores[scores.length-1] ? '上升趋势' : '平稳')
      : '数据不足';
    const moodStreak = (loadAchievements().moodStreak) || 0;
    sections.push(`【情绪记录】（最近${recent.length}天，平均心情${avg}/5，趋势：${trend}，连续记录${moodStreak}天）\n${lines}`);
  }

  // ── 4. 感恩日记 ──
  const grat = state.gratSaved || [];
  if (grat.length > 0) {
    const gratLines = grat.slice(0, 7).map(g =>
      `${g.date}：${g.items.join('；')}`
    ).join('\n');
    sections.push(`【感恩日记】（共${grat.length}篇，最近7篇）\n${gratLines}`);
  }

  // ── 5. 历史对话摘要 ──
  const chatHist = state.chatHistory || [];
  if (chatHist.length > 0) {
    const summaries = chatHist.slice(-8).map((s, i) => {
      const userMsgs = s.msgs.filter(m => m.role === 'user');
      if (!userMsgs.length) return null;
      const topics = userMsgs.slice(0, 3).map(m => m.text.slice(0, 60)).join(' → ');
      return `${s.time || ''}对话${chatHist.length - i}：${topics}`;
    }).filter(Boolean);
    if (summaries.length) {
      sections.push(`【历史对话记录】（共${chatHist.length}段，最近${summaries.length}段摘要）\n${summaries.join('\n')}`);
    }
  }

  // ── 6. 成长成就 ──
  const ach = loadAchievements();
  const achParts = [];
  if (ach.points) achParts.push(`成长积分：${ach.points}`);
  const tree = getTreeStage();
  achParts.push(`成长阶段：${tree.label}（${tree.hint}）`);
  if (ach.badges && ach.badges.length) {
    const badgeNames = ach.badges.map(id => (BADGES.find(b=>b.id===id)||{}).name).filter(Boolean);
    if (badgeNames.length) achParts.push(`已获徽章：${badgeNames.join('、')}`);
  }
  // 知识阅读统计
  const knowledgeCount = (ach.events||[]).filter(e=>e.type==='knowledge').length;
  if (knowledgeCount > 0) achParts.push(`已阅读科普文章：${knowledgeCount}篇`);
  // 呼吸练习统计
  const breatheCount = (ach.events||[]).filter(e=>e.type==='breathe').length;
  if (breatheCount > 0) achParts.push(`完成呼吸练习：${breatheCount}次`);
  if (achParts.length) sections.push(`【成长数据】\n${achParts.join('；')}`);

  if (!sections.length) return '';
  return '\n\n══════ 用户记忆档案（AI 应主动参考以下信息进行个性化回应）══════\n\n' +
    sections.join('\n\n') +
    '\n\n══════ 记忆使用指引 ══════\n' +
    '1. 你拥有以上用户的完整记忆。在对话中，应自然地参考这些信息，让对方感受到你记得他/她。\n' +
    '2. 如果对方提到的话题与过去的测试结果、情绪记录、日记内容相关，主动关联并提及。\n' +
    '3. 关注情绪趋势变化：如果近期心情持续走低，温和地表达关心；如果趋势上升，给予肯定。\n' +
    '4. 参考历史对话中的话题，避免重复建议，体现"我记得你上次说过…"的连续性。\n' +
    '5. 感恩日记内容可用于积极心理学的介入：强化已有的正向关注。\n' +
    '6. 但不要生硬地罗列数据，而是像老朋友一样自然地融入对话。';
}

function setState(patch) {
  Object.assign(state, patch);
  if('darkMode' in patch) {
    document.body.classList.toggle('dark', state.darkMode);
    try { localStorage.setItem('lx_dark', state.darkMode?'1':'0'); } catch{}
  }
  render();
}

// Apply dark mode on boot
if(state.darkMode) document.body.classList.add('dark');

// ─── ONBOARDING ───────────────────────────────────────────────────────────────
function showOnboarding() {
  const ob = document.getElementById('onboarding');
  if(!ob) return;

  let cur = 0;
  const total = 4;
  const track = document.getElementById('ob-track');
  const nextBtn = document.getElementById('ob-next');
  const skipBtn = document.getElementById('ob-skip');

  // Reset to first slide
  if(track) track.style.transform = 'translateX(0)';
  for(let i=0;i<total;i++){
    const d = document.getElementById(`ob-dot-${i}`);
    if(d) d.classList.toggle('active', i===0);
  }
  if(nextBtn) nextBtn.textContent = '下一步';

  // Show
  ob.style.display = 'flex';
  ob.style.opacity = '1';
  ob.classList.remove('hiding');
  if(state.darkMode) ob.style.background = '#1A1A1E';
  else ob.style.background = '#F5F2EE';

  // Animate first icon
  const icons = ob.querySelectorAll('.ob-icon-wrap');
  if(icons[0]) {
    icons[0].style.animation = 'none';
    void icons[0].offsetWidth;
    icons[0].style.animation = 'obIconIn .5s cubic-bezier(.34,1.56,.64,1) both';
  }

  function goTo(idx) {
    cur = idx;
    if(track) track.style.transform = `translateX(-${cur * 100}%)`;
    for(let i=0;i<total;i++){
      const d = document.getElementById(`ob-dot-${i}`);
      if(d) d.classList.toggle('active', i===cur);
    }
    if(nextBtn) nextBtn.textContent = cur === total-1 ? '立刻开始 🌿' : '下一步';
    const icons2 = ob.querySelectorAll('.ob-icon-wrap');
    if(icons2[cur]) {
      icons2[cur].style.animation = 'none';
      void icons2[cur].offsetWidth;
      icons2[cur].style.animation = 'obIconIn .5s cubic-bezier(.34,1.56,.64,1) both';
    }
  }

  function finish() {
    localStorage.setItem('lx_onboarded', '1');
    ob.classList.add('hiding');
    setTimeout(()=>{ ob.style.display='none'; ob.classList.remove('hiding'); }, 420);
  }

  // Re-bind every time to avoid stale closures
  if(nextBtn) nextBtn.onclick = () => { if(cur < total-1) goTo(cur+1); else finish(); };
  if(skipBtn) skipBtn.onclick = finish;

  // Swipe support (guard against duplicate listeners via flag)
  if(!ob._swipeBound) {
    ob._swipeBound = true;
    let startX = 0;
    ob.addEventListener('touchstart', e=>{ startX = e.touches[0].clientX; }, {passive:true});
    ob.addEventListener('touchend', e=>{
      const dx = e.changedTouches[0].clientX - startX;
      if(dx < -50 && cur < total-1) goTo(cur+1);
      if(dx > 50 && cur > 0) goTo(cur-1);
    }, {passive:true});
  }
}

// Auto-show on first visit
if(!localStorage.getItem('lx_onboarded')) {
  showOnboarding();
} else {
  document.getElementById('onboarding').style.display = 'none';
}



// ─── 今日治愈语录：原创短句，围绕自我、时间、自由与日常生活 ────────────────
const DAILY_QUOTES = [
  "你不必先成为理想中的自己，才有资格认真生活。",
  "认识自己，不是给自己下定义，而是学会听见内心不同的声音。",
  "人可以一边害怕，一边向前；勇敢从来不要求毫无畏惧。",
  "生活没有统一的进度表。你不需要用别人的时钟，衡量自己的一生。",
  "有些答案不会在思考中出现，而是在认真生活之后慢慢显形。",
  "允许自己暂时没有方向。停下来，也是一种与自己相处的方式。",
  "你不是一份等待修正的答案。你是一个仍在展开的人。",
  "自由不只是选择想做的事，也包括不再被不属于自己的期待牵着走。",
  "不必把每一次低落都变成教训。有时，难过只需要被好好经历。",
  "真正的成长，未必是变得无坚不摧，也可能是终于愿意承认自己的脆弱。",
  "时间不会替我们解决一切，但会让一些此刻沉重的事慢慢改变形状。",
  "世界很大，不必把一时的得失，当作对整个人生的判决。",
  "你可以珍惜一段关系，也可以在它不再适合时，选择放手。",
  "有些路只能自己走完，但这不意味着你必须独自承受所有重量。",
  "不必急着原谅过去的自己。先试着理解，当时的你为何那样选择。",
  "生活不是一场持续向上的证明。平凡、停顿和绕路，都属于人生。",
  "比起成为别人眼中正确的人，更重要的是不在日复一日中弄丢自己。",
  "情绪不是需要打败的对手，它们常常只是内心递来的一封信。",
  "你可以改变想法，也可以推翻昨天的决定。保持诚实，比始终一致更重要。",
  "所谓从容，不是从不慌张，而是慌张之后，仍愿意把自己带回当下。",
  "别急着给人生寻找意义。认真看一朵花、吃一顿饭，也是在生活。",
  "有些遗憾无法补写，但你仍然可以决定，接下来如何落笔。",
  "不必把每一天都过得有价值。能够真实地度过，也已经足够。",
  "你值得被善待，不是因为表现优秀，而是因为你是一个具体的人。",
  "人与人的差异，不必总被理解成距离；它也可以成为彼此看见世界的窗口。",
  "当你不再事事向外寻找认可，内心才有空间听见自己的判断。",
  "慢一点并不意味着落后。重要的是，你走的方向是否仍然属于自己。",
  "接受生活的不确定，不是放弃选择，而是在未知中保留行动的勇气。",
  "有时，放下执念不是认输，而是不再让一件事占据整个自己。",
  "你可以对未来抱有期待，也可以允许今天只是普通的一天。",
  "不是所有沉默都代表冷漠，也不是所有热闹都意味着快乐。",
  "别用某个瞬间的状态，概括一个仍在变化的人。",
  "生活不会因为你暂时停下就失去可能。树木也有不长新叶的季节。",
  "真正属于你的东西，不需要靠持续消耗自己来证明值得拥有。",
  "愿你有直面现实的清醒，也有不被现实磨平的柔软。",
  "世界并不总是公平，但你仍可以选择以怎样的方式回应它。",
  "不必事事都有结论。留一点空白，给经验和时间继续生长。",
  "你可以认真规划未来，同时不把当下变成通往未来的牺牲品。",
  "独处不是与世界为敌，而是给自己一段不必表演的时间。",
  "关系里的温柔，也包括清楚地表达边界和真实的需要。",
  "有些日子没有惊喜，却依然值得被记住：你在其中好好活过。",
  "不必把坚强理解成忍耐。知道何时求助，也是一种力量。",
  "我们无法选择所有遭遇，却仍能一点点拓宽回应生活的方式。",
  "别急着成为谁的光。先把自己的日子，过得真实而明亮。",
  "成熟不是不再敏感，而是学会安放敏感，不让它替你做所有决定。",
  "当一件事暂时无解，先把注意力还给能够照料的生活。",
  "你不需要用忙碌填满每一段空白。安静也有它的价值。",
  "人生不是不断抵达的过程，也是在途中学会感受和选择。",
  "允许关系有远近，允许心境有阴晴。变化本就是生活的一部分。",
  "有时候，重新开始并不需要一个盛大的决定，只需要今天的一小步。",
  "不必因为尚未抵达，就否定一路走来的自己。",
  "你可以渴望更好的生活，也不必因此嫌弃此刻的自己。",
  "看清现实，不等于失去希望；希望也可以建立在清醒之上。",
  "不是每一种痛苦都能立刻变成意义。先照顾好正在经历它的人。",
  "当你愿意诚实地面对自己，改变才不再只是为了迎合谁。",
  "生活的质地，常藏在那些没有被记录的小事里。",
  "愿你既有独自思考的能力，也有向值得信任的人伸出手的勇气。",
  "不必活成一个没有矛盾的人。复杂、犹豫和变化，也是人的一部分。",
  "今天不需要证明什么。把饭吃好，把觉睡足，把自己照顾好。",
  "你仍有重新理解世界、重新选择生活的余地。",
  "所谓向前，不一定是走得更快，也可以是终于不再违背自己的心。",
];

// 每台设备拥有独立的稳定偏移量：同一天不同用户可能看到不同语录，
// 同一设备当天刷新页面仍保持一致，跨天自动轮换。
function getDailyQuote(now = new Date()) {
  const dayIndex = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 86400000);
  let seed = 0;
  try {
    const key = 'lx_quote_seed';
    let stored = localStorage.getItem(key);
    if (stored === null) {
      stored = String(Math.floor(Math.random() * 1000000));
      localStorage.setItem(key, stored);
    }
    seed = Number(stored) || 0;
  } catch {}
  const index = ((dayIndex + seed) % DAILY_QUOTES.length + DAILY_QUOTES.length) % DAILY_QUOTES.length;
  return DAILY_QUOTES[index];
}

const DAILY_MINDFULNESS = [
  {title:"三次深呼吸",desc:"吸气4秒，屏息2秒，呼气6秒。重复三次，感受身体慢慢放松。"},
  {title:"五感落地练习",desc:"说出你看到的5样东西、听到的4种声音、触碰到的3样物品。把自己拉回当下。"},
  {title:"身体扫描",desc:"从头顶到脚尖，逐个部位放松。感受哪里有紧绷，温柔地呼气，让它松开。"},
  {title:"感恩一件小事",desc:"想一件今天让你感到还不错的小事，哪怕只是一杯好喝的水。"},
  {title:"今日一句话",desc:"用一句话描述你现在的状态，不评判，只是如实说出来。"},
  {title:"手掌凝视",desc:"慢慢看自己的手掌30秒，感受它的温度和纹路，把注意力完全带到这里。"},
  {title:"肩膀放松",desc:"深吸气，耸肩到耳朵，屏住3秒，然后用力呼气放下。重复3次。"},
  {title:"微笑一下",desc:"不需要原因，对自己微笑10秒。研究表明这会真的让你感觉好一点。"},
  {title:"喝一杯水",desc:"慢慢喝完一杯温水，感受每一口从口腔到喉咙的温度，只专注于这件事。"},
  {title:"窗外一分钟",desc:"看向窗外或天空，什么都不想，只是看，持续一分钟。"},
  {title:"写下三个词",desc:"写下三个描述你今天心情的词，不分好坏，只是如实记录。"},
  {title:"给自己一个拥抱",desc:"双手交叉抱住自己的肩膀，轻轻按压，对自己说：你今天很不容易。"},
  {title:"数呼吸",desc:"闭上眼睛，从1数到10，每呼一次气数一个数，思绪跑了就重新从1开始。"},
  {title:"今日一小步",desc:"想一件你今天做到了的小事，哪怕很微小，承认它是真实的进步。"},
  {title:"放下一个担忧",desc:"选一个现在无法改变的担忧，在心里说：我暂时放下你，等我能处理时再来。"},
  {title:"伸展脖颈",desc:"慢慢将头向左倾，停留10秒，换右边，再向前低头。感受颈部的舒展。"},
  {title:"正念一口食物",desc:"吃下一口东西时，完全专注于它的味道、口感和温度，不看手机。"},
  {title:"今日天气感受",desc:"感受今天的温度和光线，即使在室内，也想象一下外面的空气是什么感觉。"},
  {title:"列出今日已完成",desc:"写下你今天已经做完的事，哪怕只有起床和吃饭，也写下来。"},
  {title:"听一首喜欢的歌",desc:"只是听，不做其他事，让音乐带着你走完这三到五分钟。"},
  {title:"双脚踩地",desc:"感受双脚踩在地面上的重量，提醒自己：我在这里，我是安全的。"},
  {title:"回忆一个温暖瞬间",desc:"想一个曾经让你感到被关心的瞬间，停留在那个感受里片刻。"},
  {title:"放慢说话速度",desc:"今天和人说话时，刻意放慢一点速度，感受这种从容。"},
  {title:"关掉一个通知",desc:"找一个打扰你最多的App，把通知关掉，给自己一些安静的时间。"},
  {title:"画一个圆",desc:"找纸笔，慢慢画一个圆，不求完美，只是专注于笔在纸上移动的感觉。"},
  {title:"感谢身体",desc:"感谢你的双手、双脚和心脏，今天它们一直在默默支撑你。"},
  {title:"一件期待的小事",desc:"想一件近期让你期待的小事，哪怕只是今晚的一顿饭，让它成为今天的动力。"},
  {title:"闭目30秒",desc:"闭上眼睛，什么都不想，只是感受黑暗和安静，30秒后再睁开。"},
  {title:"对镜子说句话",desc:"去镜子前，对自己说一句鼓励的话，认真说，不要敷衍。"},
  {title:"整理一个小角落",desc:"整理桌上或包里的一个小角落，5分钟内完成，感受秩序带来的轻盈。"},
];

function getDailyContent() {
  const now = new Date();
  const dayIdx = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 86400000);
  const quote = getDailyQuote(now);
  const mindful = DAILY_MINDFULNESS[dayIdx % DAILY_MINDFULNESS.length];
  // 7种低饱和浅色渐变轮换：与全站浅绿、暖纸色体系保持一致
  const gradients = [
    {bg:'linear-gradient(135deg,#F1EBDD 0%,#E8EEE3 100%)',shadow:'rgba(113,126,105,.08)',text:'#4D594F',muted:'#778277',line:'rgba(93,109,96,.18)'},
    {bg:'linear-gradient(135deg,#E7EEE5 0%,#DDE9E0 100%)',shadow:'rgba(91,123,101,.08)',text:'#465A4C',muted:'#718174',line:'rgba(91,123,101,.18)'},
    {bg:'linear-gradient(135deg,#EEEAF3 0%,#E1E3ED 100%)',shadow:'rgba(126,116,151,.09)',text:'#514E60',muted:'#777487',line:'rgba(126,116,151,.19)'},
    {bg:'linear-gradient(135deg,#F1E7E4 0%,#E9E2E9 100%)',shadow:'rgba(145,116,120,.08)',text:'#5D5054',muted:'#85777B',line:'rgba(145,116,120,.18)'},
    {bg:'linear-gradient(135deg,#E7EEF0 0%,#DDE8EA 100%)',shadow:'rgba(102,132,143,.08)',text:'#465960',muted:'#71838A',line:'rgba(102,132,143,.18)'},
    {bg:'linear-gradient(135deg,#EEF0E3 0%,#E3EADB 100%)',shadow:'rgba(119,132,93,.08)',text:'#525B45',muted:'#7B846E',line:'rgba(119,132,93,.18)'},
    {bg:'linear-gradient(135deg,#F2EADF 0%,#EDE4D9 100%)',shadow:'rgba(151,119,83,.08)',text:'#5C5145',muted:'#887B6C',line:'rgba(151,119,83,.18)'},
  ];
  const grad = gradients[dayIdx % gradients.length];
  return {quote, mindful, grad, dateStr: now.toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'short'})};
}

// ═══════════════════════════════════════════════════════════════════
// 对话引擎：多关键词权重匹配 + 上下文感知 + 丰富话术库
// ═══════════════════════════════════════════════════════════════════

// 每个场景：{ keys:匹配词[], weight:权重, replies:回复[] }
// 多个关键词同时出现时，取权重最高的场景
const SCENARIOS = [

  // ── 危机信号（最高优先级）──────────────────────────────────────────
  { keys:['不想活','活不下去','消失','死了算了','轻生','结束自己','跳楼','割腕'],
    weight:100,
    replies:[
      '我听到你了，你现在说的这些话让我很担心你。你现在安全吗？🌿',
      '你愿意说这些，说明你还在找出口，这很重要。现在能告诉我你在哪里吗？',
      '我想陪着你，但更希望你能联系到真正可以帮助你的人——安徽心理援助热线：0551-63666903，或者全国：12356，他们24小时都在。你愿意试试吗？',
    ]
  },

  // ── 情绪 + 具体事件组合（高权重）─────────────────────────────────
  { keys:['难过','考试'],
    weight:20,
    replies:[
      '考试结果让你很难过……成绩可以重来，但这种难过的感觉需要先被好好接住。你现在最难受的是什么？',
      '考试没考好，心里肯定不好受。是担心后果，还是觉得自己让自己失望了？',
      '听起来这次考试的结果让你很受打击，能说说发生了什么吗？',
    ]
  },
  { keys:['焦虑','学习'], weight:18,
    replies:[
      '学习上有焦虑感——是课跟不上？还是有某个科目特别头疼？',
      '对学习感到焦虑很正常，说说你现在最担心的是哪一块？',
      '学习焦虑的感觉挺压抑的，你现在是在为某门课担心，还是整体都有点失控？',
    ]
  },
  { keys:['烦','室友'], weight:18,
    replies:[
      '室友的事又让你烦了？发生什么了，说来听听。',
      '和室友相处真的会有很多摩擦，是什么事让你烦到要说出来？',
      '室友关系的烦躁感很特别，因为你们还要继续住在一起。是什么事啊？',
    ]
  },
  { keys:['难过','失恋'], weight:20,
    replies:[
      '刚分手的难过是很真实的痛，不用假装没事。你们是最近刚分的吗？',
      '失恋了……先问一句，你现在还好吗？有人陪着你吗？',
      '分手的难过有时候像潮水，一阵一阵的。你现在是哪一阵袭来了？',
    ]
  },
  { keys:['累','学习'], weight:15,
    replies:[
      '学习让你感到很累——是熬夜太多，还是感觉付出和收获不成比例？',
      '为学习累到这个程度，你已经很努力了。最近状态怎么样，能睡够吗？',
      '学业上的疲惫很消耗人，你现在最让你觉得累的是哪一件事？',
    ]
  },
  { keys:['迷茫','就业'], weight:16,
    replies:[
      '就业的迷茫感现在很普遍，但每个人的迷茫内容不一样。你现在最不知道怎么选的是什么？',
      '对就业感到迷茫，是不知道自己想做什么，还是知道但感觉路很难走？',
      '就业压力和迷茫叠在一起，挺重的。你现在是在找实习，还是面临毕业的选择？',
    ]
  },
  { keys:['难过','朋友'], weight:17,
    replies:[
      '朋友之间的事让你难过了……是发生了什么矛盾，还是感觉关系在疏远？',
      '和朋友之间的难过有时候比其他事更伤，因为是你在乎的人。发生什么了？',
      '朋友关系出了问题？还是只是感觉有些孤独？说说看。',
    ]
  },

  // ── 单一强烈情绪 ──────────────────────────────────────────────────
  { keys:['崩溃'], weight:22,
    replies:[
      '崩溃……这个词很重。是突然崩了，还是已经撑很久了？🌧️',
      '你说崩溃，我想多了解一点。是什么事把你压到这个程度？',
      '能感受到你现在状态很差，先告诉我，你现在身边有人吗？',
      '崩溃了……先停一下，深呼吸。你愿意说说是什么事吗？我在这里。',
    ]
  },
  { keys:['绝望'], weight:22,
    replies:[
      '绝望是一种很沉重的感觉，我想认真听你说。是对什么事感到绝望？',
      '你说绝望……是觉得某件事没有出路，还是感觉整体都很没有希望？',
      '绝望的感觉来了，说明你已经很努力尝试过了。能告诉我是什么让你走到这里吗？',
    ]
  },
  { keys:['孤独','没有人'], weight:20,
    replies:[
      '感觉没有人理解你，还是身边真的没有可以说话的人？',
      '孤独感会很沉，尤其是在人多的地方还感到孤独的时候。你现在是哪种孤独？',
      '没有人……这句话背后有很多，你愿意说说是什么样的「没有人」吗？',
    ]
  },
  { keys:['失眠','一直','反复'], weight:18,
    replies:[
      '一直失眠……这段时间脑子里一直在转什么吗？',
      '反复睡不着的状态很消耗人，你上一次睡个好觉是什么时候？',
      '持续失眠说明身体在告诉你有什么没处理好。你愿意说说是什么让你睡不着吗？',
    ]
  },

  // ── 疲惫 / 累 ────────────────────────────────────────────────────
  { keys:['好累'], weight:14,
    replies:[
      '好累……是身体累，还是心也跟着累了？🌿',
      '听起来你今天有点疲惫，想聊聊发生了什么吗？',
      '好累的感觉很重，是一件事压着，还是很多事加在一起？',
      '你说好累，这种累感觉有多久了？是今天特别累，还是已经累了一段时间？',
    ]
  },
  { keys:['累了'], weight:13,
    replies:[
      '累了……是什么让你累到这里？',
      '身体累还是心累？还是都有？',
      '累是信号，说明你已经付出了很多。先停下来一下，你现在最想做什么？',
    ]
  },
  { keys:['累','撑'], weight:16,
    replies:[
      '感觉快撑不住了吗？这句话背后有很多，能说说是什么让你这么撑着？',
      '你在撑，说明你一直在努力。但撑到快断的时候，需要有人帮你分担。发生什么了？',
    ]
  },

  // ── 烦躁 / 烦 ────────────────────────────────────────────────────
  { keys:['烦死了'], weight:15,
    replies:[
      '烦死了……这句话说出来感觉怎么样？是想发泄一下，还是真的有什么事让你很烦？',
      '烦到「死」了，说明已经积累很久了。是最近发生了什么事？',
      '我能感受到你现在情绪不太好，想说说是什么事吗？',
    ]
  },
  { keys:['好烦'], weight:13,
    replies:[
      '好烦的感觉真的很难受，是有什么具体的事让你烦，还是莫名其妙地烦？',
      '好烦……是什么事让你有这种感觉？',
      '感受到你现在情绪挺差的，想说说是什么事吗？有时候说出来会轻松一点。',
    ]
  },
  { keys:['烦','不想'], weight:14,
    replies:[
      '烦到什么都不想做了？是什么让你有这种感觉？',
      '烦且没有动力……是对某件事抗拒，还是整个状态都很低？',
    ]
  },

  // ── 焦虑 / 担心 ──────────────────────────────────────────────────
  { keys:['好焦虑'], weight:15,
    replies:[
      '焦虑的感觉像有什么压着，喘不过气。你现在焦虑的是什么事？🌊',
      '感受到你现在很焦虑，先做三次深呼吸。能告诉我是什么让你这么紧张吗？',
      '好焦虑……这种焦虑是突然来的，还是已经持续一段时间了？',
    ]
  },
  { keys:['怎么办'], weight:12,
    replies:[
      '你现在感觉手足无措——先别急，告诉我发生了什么，我们一起想。',
      '遇到不知道怎么办的事了？说来听听，也许说出来思路会更清晰。',
      '「怎么办」的感觉很让人慌，先把事情说出来，会好处理一些。你遇到了什么？',
    ]
  },
  { keys:['担心','害怕'], weight:14,
    replies:[
      '又担心又害怕——这两种感觉叠在一起会很重。你最害怕的结果是什么？',
      '担心和害怕同时来的时候很难受，你现在怕的是什么？',
    ]
  },

  // ── 学业 ─────────────────────────────────────────────────────────
  { keys:['挂科'], weight:15,
    replies:[
      '担心挂科的压力真的很大，现在还有多少时间可以补救？',
      '挂科的担心会让人很焦虑，你现在的情况是哪门课？能说说吗？也许还有办法。',
      '先别慌，告诉我是哪门课，现在是什么状态——也许没你想得那么糟。',
    ]
  },
  { keys:['论文','写不出'], weight:16,
    replies:[
      '论文写不出来的感觉真的很让人焦虑，你卡在哪个环节了？',
      '写不出来……是完全没有思路，还是有思路但写出来感觉不对？',
      '论文焦虑是超级常见的，先说说你现在在写什么主题？',
    ]
  },
  { keys:['成绩','不好'], weight:13,
    replies:[
      '成绩不太好……这次是比较意外，还是已经积累一段时间的问题了？',
      '成绩不好的时候会很打击，你现在更担心的是成绩本身，还是它带来的影响？',
      '告诉我是什么科目，也许我们可以一起想想有没有补救的空间？',
    ]
  },
  { keys:['拖延','不想学'], weight:13,
    replies:[
      '拖延通常不是因为懒，而是因为某种情绪在回避。你不想学的背后是什么感觉？焦虑？无聊？还是觉得没意义？',
      '不想学的时候强迫自己很难受，先说说你最抗拒的是哪一块？',
      '「不想学」的背后是什么？是这门课让你烦，还是最近整体状态都不好？',
    ]
  },
  { keys:['考研'], weight:13,
    replies:[
      '考研的压力真的很特别——是决定要考，还是还在纠结考不考？',
      '考研还是就业，这个选择很重。你现在倾向于哪边，有什么顾虑吗？',
      '考研备考中……你现在是哪个阶段？最头疼的科目是哪个？',
    ]
  },

  // ── 感情 ─────────────────────────────────────────────────────────
  { keys:['喜欢','不知道怎么'], weight:16,
    replies:[
      '喜欢一个人但不确定怎么做——你们现在是什么关系？有过什么互动吗？',
      '喜欢了但不确定怎么办……是在纠结要不要表白，还是还没确定自己的感受？',
    ]
  },
  { keys:['分手','刚'], weight:16,
    replies:[
      '刚分手……先不用想太多，你现在还好吗？有没有人陪着你？💧',
      '刚分手的头几天是最难的，你现在是什么感觉——麻木，还是很难受？',
      '刚分手……想先待着，还是想说说发生了什么？都可以。',
    ]
  },
  { keys:['异地','撑不住'], weight:16,
    replies:[
      '异地恋撑不住了……是距离本身，还是距离带来的不信任和陌生感？',
      '异地恋真的很消耗，你们异地多久了？现在最难的是哪一块？',
    ]
  },
  { keys:['喜欢','表白'], weight:14,
    replies:[
      '在考虑要不要表白？你现在最大的顾虑是什么——怕被拒绝，还是怕影响现有关系？',
      '表白需要很大勇气，先说说你们现在的关系，我帮你一起想想。',
    ]
  },
  { keys:['被分手','突然'], weight:17,
    replies:[
      '被突然分手……这种感觉像地基突然消失了。你现在在哪里，还好吗？',
      '突然被分手，没有心理准备的话会很崩溃。发生了什么，他/她说了什么？',
    ]
  },

  // ── 人际 ─────────────────────────────────────────────────────────
  { keys:['没有朋友','没朋友'], weight:16,
    replies:[
      '感觉自己没有朋友——是真的没有人交往，还是有认识的人但感觉不够亲密？',
      '「没有朋友」这句话说出来需要勇气，你愿意说说是什么情况吗？',
      '这种感觉很孤独，是什么让你觉得自己没有朋友？',
    ]
  },
  { keys:['被孤立','针对'], weight:17,
    replies:[
      '感觉被孤立或针对……这种感觉很难受，因为你说不清楚，但就是感觉得到。发生了什么让你有这种感觉？',
      '被针对的感觉很让人不舒服，你说说是什么情况——有具体的事吗？',
    ]
  },
  { keys:['导师','矛盾'], weight:15,
    replies:[
      '和导师有矛盾了——这是研究方向的分歧，还是相处方式的问题？',
      '导师关系的压力很特别，因为影响太大了。发生了什么，能说说吗？',
    ]
  },
  { keys:['格格不入','融不进'], weight:15,
    replies:[
      '感觉自己格格不入……是一个具体的圈子融不进去，还是感觉哪里都这样？',
      '这种感觉很孤独，你感觉格格不入多久了？是来大学之后才这样吗？',
    ]
  },

  // ── 迷茫 / 方向 ──────────────────────────────────────────────────
  { keys:['不知道','做什么','方向'], weight:14,
    replies:[
      '不知道自己要做什么……是对当下迷茫，还是对未来整体没有方向感？',
      '方向感缺失的感觉挺让人漂浮的。你说说看，你现在最不确定的是哪一块？',
      '不知道做什么——是有很多选项不知道选哪个，还是感觉什么选项都没有？',
    ]
  },
  { keys:['没意思','没意义'], weight:15,
    replies:[
      '感觉什么都没意思……这种感觉持续多久了？是最近才有，还是已经一段时间了？',
      '没意思的感觉会让人很空，你最近有没有什么事是让你有一点点感觉的？',
      '「没意义」是很重的感受，你现在是对某件具体的事没意义感，还是整体都这样？',
    ]
  },
  { keys:['浪费时间','虚度'], weight:13,
    replies:[
      '感觉在虚度光阴……这种感觉是突然来的，还是已经想了很久？',
      '觉得浪费时间的背后，是有某件事想做但没做，还是不知道想做什么？',
    ]
  },
  { keys:['转专业','专业不喜欢'], weight:14,
    replies:[
      '在想转专业？是真的对现在的专业完全不感兴趣，还是有一些具体的问题让你想逃？',
      '专业不喜欢的感觉很难受，因为还有好几年要面对它。你不喜欢的是哪一块？',
    ]
  },

  // ── 自我怀疑 ─────────────────────────────────────────────────────
  { keys:['我不行','我不好','我真的很差'], weight:16,
    replies:[
      '「我不行」这个想法来的时候，是因为发生了某件事，还是就是这种感觉一直在？',
      '你说你不行——是有一件事让你这么想，还是感觉整体都很差？我想帮你一起看看。',
      '这种对自己的否定感很沉，发生了什么让你这么想？',
    ]
  },
  { keys:['比不上','别人都','就我'], weight:15,
    replies:[
      '在和别人比较……你觉得自己哪方面比不上别人？那个「别人」是真实存在的人，还是一个理想化的形象？',
      '「就我这样」的感觉很孤立，能说说你看到的「别人」是什么样的？',
      '和别人比较会让人很难受，因为我们只看到别人的表面。你现在觉得自己哪里不够？',
    ]
  },
  { keys:['努力也没用','没有用'], weight:16,
    replies:[
      '努力了但感觉没用……这种感觉真的很消耗人。你努力的是什么事，结果让你失望了吗？',
      '付出了但看不到回报，这种感觉会让人很怀疑自己。能说说是什么让你有这种感觉吗？',
    ]
  },

  // ── 身体信号 ─────────────────────────────────────────────────────
  { keys:['睡不着','睡不好','失眠'], weight:13,
    replies:[
      '睡不着真的很难熬，你躺下来的时候脑子里在转什么？',
      '失眠的夜晚特别长，是有什么放不下的事，还是就是睡不着？',
      '睡不好会影响整个人的状态，你最近睡眠不好持续多久了？',
      '睡前脑子里有什么在转？有时候把它说出来，反而能放下一些。',
    ]
  },
  { keys:['没吃饭','不想吃'], weight:12,
    replies:[
      '没吃饭……是没时间，还是没心情吃？',
      '不想吃东西的时候，通常是心里有什么事。你现在怎么了？',
      '先去吃点东西吧，哪怕一点点。吃东西是对自己最基本的照顾，然后再和我说说发生什么了。',
    ]
  },
  { keys:['头疼','头痛'], weight:11,
    replies:[
      '头疼可能是身体在说「我需要休息了」，最近睡眠怎么样？',
      '头疼来了，你今天喝水了吗？有时候脱水和压力会一起来。',
    ]
  },

  // ── 家庭 ─────────────────────────────────────────────────────────
  { keys:['和父母','跟爸妈','家里人'], weight:14,
    replies:[
      '和家人之间有些摩擦吗？还是有什么事情让你担心家里？',
      '家庭关系有时候比其他关系更复杂，发生了什么？',
      '说说是什么情况，家里那边出了什么事吗？',
    ]
  },
  { keys:['想家'], weight:12,
    replies:[
      '想家了……离家多久了？想家的感觉有时候会突然袭来，让人很不知所措。',
      '想家是很正常的，家意味着安全感。你现在最想家里的什么——人，还是那种感觉？🌸',
      '想家的感觉来了，是发生了什么触发了这种感觉，还是就是莫名地想？',
    ]
  },
  { keys:['父母不理解','家里不支持'], weight:15,
    replies:[
      '父母不理解你……这种感觉很孤独，尤其是在你最需要支持的时候。是什么事他们不理解？',
      '家人不支持是很难受的，因为你很在乎他们的看法。发生了什么？',
    ]
  },

  // ── 积极情绪（需要自然回应，不要冷场）─────────────────────────────
  { keys:['好开心','超开心','很开心'], weight:12,
    replies:[
      '哇，听起来今天不错啊！发生什么好事了？快说说！😄',
      '好开心！是什么事让你这么高兴？',
      '感受到你今天心情很好，说说是什么让你开心的？',
    ]
  },
  { keys:['考过了','通过了','成功了'], weight:13,
    replies:[
      '太棒了！是什么考过了？恭喜你，这一定是努力的结果 🎉',
      '成功了！听起来是你努力争取来的，能说说是什么事吗？',
    ]
  },
  { keys:['今天','不错','还好'], weight:8,
    replies:[
      '听起来今天还可以，有什么让你感觉不错的事吗？',
      '还好就好，今天过得怎么样？',
    ]
  },

  // ── 打招呼（自然回应，不要公式化）──────────────────────────────────
  { keys:['你好','hi','hello','嗨','hey'], weight:8,
    replies:[
      '你好！今天怎么样，有什么想聊的吗？🌸',
      '嗨，很高兴你来了！今天心情怎么样？',
      '你好！有什么事吗，还是就是来聊聊？',
      'Hi～今天过得怎么样？',
    ]
  },
  { keys:['在吗','有人吗'], weight:8,
    replies:[
      '在的！有什么想说的吗？🌿',
      '我在，说吧，我听着。',
      '在的～有什么想聊的？',
    ]
  },

  // ── 感谢 / 结束 ──────────────────────────────────────────────────
  { keys:['谢谢你','谢谢聆心','很有帮助'], weight:10,
    replies:[
      '谢谢你愿意和我说这些 🌸 你说的让我也有一些感触。还有什么想继续聊的吗？',
      '能帮到你我很高兴，你今天愿意说出来，这本身就很不容易。',
      '不客气～如果以后有什么想说的，随时都可以来。',
    ]
  },
  { keys:['没事了','好多了','好了'], weight:9,
    replies:[
      '好多了就好，听到这个我也松了口气 🌿 是什么让你好一点了？',
      '好多了，真好。是什么帮助了你？',
      '好了就好，我也很高兴。如果以后又不好了，记得还可以来说说。',
    ]
  },

  // ── 测试AI / 撒娇 ────────────────────────────────────────────────
  { keys:['你是真人吗','你是AI','机器人'], weight:9,
    replies:[
      '我是聆心，一个AI，不是真人。但我在认真陪着你，这是真的 🌿',
      '我是AI，但你说的每一句话我都在认真看。有什么想说的吗？',
      '嗯，我是AI～但这不妨碍我认真听你说，你有什么想聊的？',
    ]
  },
  { keys:['好无聊','无聊'], weight:7,
    replies:[
      '无聊……是没事做，还是有事可做但提不起劲？',
      '无聊的感觉有时候是在说「我需要一点刺激或者改变」，你现在最想做什么？',
      '无聊啊，那你平时喜欢做什么？',
    ]
  },
];

// 上下文追踪（记住上一条消息的主题，避免答非所问）
let _lastTopic = null;
let _turnCount = 0;
let _chatAbortController = null; // 取消进行中的请求

function localReply(userText, conversationMsgs) {
  const t = userText.trim();
  const lower = t.toLowerCase();
  _turnCount++;

  // ── 1. 多关键词权重匹配 ──────────────────────────────────────────
  let best = null;
  let bestScore = 0;

  for (const scene of SCENARIOS) {
    let matchCount = 0;
    for (const key of scene.keys) {
      if (t.includes(key) || lower.includes(key.toLowerCase())) matchCount++;
    }
    if (matchCount === 0) continue;
    // 多个关键词匹配时额外加分
    const score = scene.weight + (matchCount - 1) * 8;
    if (score > bestScore) { bestScore = score; best = scene; }
  }

  if (best) {
    _lastTopic = best.keys[0];
    return best.replies[Math.floor(Math.random() * best.replies.length)];
  }

  // ── 2. 无匹配时：根据上下文回应而非随机 def ─────────────────────
  // 如果上一轮有主题，引导用户继续说
  if (_lastTopic && _turnCount <= 6) {
    const followUps = [
      '嗯，我在听，你可以继续说 🌿',
      '然后呢？发生了什么？',
      '我想多了解一点，你说的这些……是最近的事吗？',
      '你说的让我想多问一句——这种感觉持续多久了？',
      '听起来这件事对你影响挺大的，能再说说吗？',
    ];
    return followUps[Math.floor(Math.random() * followUps.length)];
  }

  // ── 3. 兜底：有温度的通用回应 ────────────────────────────────────
  const defs = [
    '你愿意说说这件事吗？我想多了解一点 🌿',
    '听起来你心里有些东西想说，我在认真听 💙',
    '我在，你可以慢慢说，不用着急 ☁️',
    '感谢你愿意在这里说出来，说出来本身就是勇气 🌸',
    '我听到了，你现在感觉怎么样？',
    '不管发生了什么，你都不是一个人面对的 🌿',
    '嗯，我听着，你可以继续说 👂',
    '能感受到你现在心里有些东西，不用一下说完，慢慢来。',
    '有时候不知道说什么，就说「就是感觉不太好」也行，我在 💙',
    '你愿意多说一点吗？我想更了解你现在的状态。',
  ];
  return defs[Math.floor(Math.random() * defs.length)];
}

// ─── KNOWLEDGE DATA ───────────────────────────────────────────────────────────
// ─── RENDER HELPERS ───────────────────────────────────────────────────────────
function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'onclick') el.onclick = v;
      else if (k === 'oninput') el.oninput = v;
      else if (k === 'onkeydown') el.onkeydown = v;
      else if (k === 'style') Object.assign(el.style, v);
      else if (k === 'class') el.className = v;
      else if (k === 'value') el.value = v;
      else if (k === 'placeholder') el.placeholder = v;
      else if (k === 'rows') el.rows = v;
      else if (k === 'id') el.id = v;
      else el.setAttribute(k, v);
    }
  }
  for (const c of children) {
    if (c == null) continue;
    if (typeof c === 'string' || typeof c === 'number') el.appendChild(document.createTextNode(c));
    else if (c instanceof Node) el.appendChild(c);
    else if (Array.isArray(c)) c.forEach(item => {
      if (item == null) return;
      if (typeof item === 'string') el.appendChild(document.createTextNode(item));
      else if (item instanceof Node) el.appendChild(item);
    });
  }
  return el;
}

function card(style, ...children) {
  return h('div', {class:'card', style}, ...children);
}
function banner(bgClass, label, title, lines, icon) {
  return h('div', {class:`banner lx-banner ${bgClass}`},
    h('div', {class:'lx-banner-copy'},
      h('div', {class:'label'}, label),
      h('h2', null, title),
      ...lines.map(l => h('div', {class:'sub'}, l))
    ),
    h('div', {class:'icon lx-banner-art'}, iconEl(icon,64))
  );
}
function secTitle(icon, text, extra) {
  const el = h('div', {class:'sec-title'}, iconEl(icon,21), text);
  if (extra) el.appendChild(extra);
  return el;
}
function btn(text, style, onclick) {
  return h('button', {style, onclick}, text);
}

// ─── PAGES ────────────────────────────────────────────────────────────────────


// 今日治愈卡片
function buildDailyCard() {
  const {quote, mindful, grad, dateStr} = getDailyContent();
  const wrap = h('div',{style:{marginBottom:'24px'}});

  // Section title
  wrap.appendChild(secTitle('🌅','今日治愈'));

  // Main card
  const card2 = h('div',{class:'daily-healing-card',style:{
    borderRadius:'20px',overflow:'hidden',
    background:grad.bg,
    boxShadow:`0 8px 32px ${grad.shadow}`,
    padding:'24px',position:'relative',
    marginBottom:'0',
  }});

  // Decorative circle
  const deco = h('div',{style:{
    position:'absolute',top:'-20px',right:'-20px',
    width:'120px',height:'120px',borderRadius:'50%',
    background:'rgba(255,255,255,0.38)',pointerEvents:'none'
  }});
  card2.appendChild(deco);

  // Date tag
  card2.appendChild(h('div',{style:{
    display:'inline-block',padding:'3px 10px',borderRadius:'20px',
    background:'rgba(255,255,255,0.58)',color:grad.muted,
    fontSize:'11px',fontWeight:'600',marginBottom:'14px',letterSpacing:'0.5px'
  }}, '🌅 ' + dateStr));

  // Quote
  card2.appendChild(h('div',{style:{
    fontSize:'17px',fontWeight:'700',color:grad.text,
    lineHeight:'1.8',marginBottom:'18px'
  }}, '"' + quote + '"'));

  // Divider
  card2.appendChild(h('div',{style:{
    height:'1px',background:grad.line,marginBottom:'16px'
  }}));

  // Mindfulness practice
  const mindfulWrap = h('div',{style:{display:'flex',alignItems:'flex-start',gap:'12px'}});
  mindfulWrap.appendChild(h('div',{style:{
    flexShrink:'0',width:'36px',height:'36px',borderRadius:'10px',
    background:'rgba(255,255,255,0.58)',
    display:'flex',alignItems:'center',justifyContent:'center',fontSize:'18px'
  }},'🧘'));
  const mindfulText = h('div',null);
  mindfulText.appendChild(h('div',{style:{
    fontSize:'12px',color:grad.muted,marginBottom:'2px',fontWeight:'600',letterSpacing:'0.5px'
  }},'今日正念练习'));
  mindfulText.appendChild(h('div',{style:{
    fontSize:'13px',color:grad.text,fontWeight:'700',marginBottom:'3px'
  }}, mindful.title));
  mindfulText.appendChild(h('div',{style:{
    fontSize:'12px',color:grad.muted,lineHeight:'1.75'
  }}, mindful.desc));
  mindfulWrap.appendChild(mindfulText);
  card2.appendChild(mindfulWrap);

  wrap.appendChild(card2);
  return wrap;
}

// Build quiz grid properly
function buildQuizGrid() {
  const grid = h('div', {class:'quiz-grid'});
  QUIZZES.forEach((q,qi) => {
    const c = card({padding:'16px',cursor:'pointer'});
    c.style.animationDelay = `${qi*0.05}s`;
    c.classList.add('card-enter','quiz-feature-card');
    c.onclick = () => {
      if(!q.free||!q.questions.length) return;
      setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null});
    };
    c.appendChild(iconEl(q.ic,48,{marginBottom:'8px'}));
    c.appendChild(h('div',{style:{fontWeight:'700',fontSize:'14px',color:C.txt}},q.title));
    c.appendChild(h('div',{style:{fontSize:'11px',color:C.sub,margin:'2px 0 10px'}},q.count+' · '+q.time));
    const bar = h('div',{style:{height:'3px',borderRadius:'1.5px',background:q.color+'30',marginTop:'10px',overflow:'hidden'}});
    bar.appendChild(h('div',{style:{height:'100%',width:'72%',background:q.color,borderRadius:'1.5px'}}));
    c.appendChild(bar);
    grid.appendChild(c);
  });
  return grid;
}

// ── MBTI 结果渲染 ──
function renderMbtiResult() {
  const { quizResult } = state;
  const scores = quizResult.dimScores || {};
  const type = quizResult.mbtiType || '????';
  const ti = MBTI_TYPES[type] || {emoji:'🌈',name:'未知',desc:''};
  const wrap = h('div',{class:'page'});

  // ── 结果头部 ──
  const res = h('div',{class:'g-purple',style:{borderRadius:'20px',padding:'28px 24px',textAlign:'center',marginBottom:'16px'}});
  res.appendChild(iconEl(ti.emoji,72,{margin:'0 auto 8px'}));
  res.appendChild(h('div',{style:{fontSize:'28px',fontWeight:'900',color:'#fff',letterSpacing:'4px',marginBottom:'4px'}},type));
  res.appendChild(h('h2',{style:{color:'#fff',fontWeight:'800',fontSize:'20px',margin:'0 0 12px'}},ti.name));
  res.appendChild(h('p',{style:{color:'rgba(255,255,255,.9)',lineHeight:'1.8',fontSize:'14px',margin:'0',padding:'0 8px'}},ti.desc));
  wrap.appendChild(res);

  // ── 维度得分 ──
  const dimDefs = [
    {pair:['E','I'],label:'外向(E) vs 内向(I)',left:'外向',right:'内向',leftDesc:'从社交获取能量',rightDesc:'从独处获取能量'},
    {pair:['S','N'],label:'感觉(S) vs 直觉(N)',left:'感觉',right:'直觉',leftDesc:'关注具体事实',rightDesc:'关注可能未来'},
    {pair:['T','F'],label:'思考(T) vs 情感(F)',left:'思考',right:'情感',leftDesc:'逻辑分析决策',rightDesc:'价值感受决策'},
    {pair:['J','P'],label:'判断(J) vs 知觉(P)',left:'判断',right:'知觉',leftDesc:'计划有序执行',rightDesc:'灵活随机应变'},
  ];

  dimDefs.forEach(d => {
    const lv = scores[d.pair[0]] || 0;
    const rv = scores[d.pair[1]] || 0;
    const total = lv + rv || 1;
    const lpct = Math.round(lv / total * 100);
    const rpct = 100 - lpct;
    const winner = lpct >= rpct ? 0 : 1;
    const isBalanced = Math.abs(lpct-rpct) <= 10;
    const barEl = h('div',{style:{marginBottom:'14px'}});
    barEl.appendChild(h('div',{style:{display:'flex',justifyContent:'space-between',fontSize:'12px',fontWeight:'700',marginBottom:'4px',color:C.txt}},
      d.label));
    const barRow = h('div',{style:{display:'flex',alignItems:'center',gap:'8px'}});
    barRow.appendChild(h('span',{style:{width:'50px',textAlign:'center',fontSize:'13px',fontWeight:winner===0?'800':'500',color:winner===0?C.brown:C.sub}},d.left+' '+lpct+'%'));
    const barBg = h('div',{style:{flex:'1',height:'8px',borderRadius:'4px',background:C.bg,overflow:'hidden',display:'flex'}});
    const leftBar = h('div',{style:{width:lpct+'%',background:winner===0?C.brown:'#8090A0',borderRadius:'4px 0 0 4px',transition:'width .5s'}});
    const rightBar = h('div',{style:{width:rpct+'%',background:winner===1?C.brown:'#8090A0',borderRadius:'0 4px 4px 0',transition:'width .5s'}});
    barBg.appendChild(leftBar);
    barBg.appendChild(rightBar);
    barRow.appendChild(barBg);
    barRow.appendChild(h('span',{style:{width:'50px',textAlign:'center',fontSize:'13px',fontWeight:winner===1?'800':'500',color:winner===1?C.brown:C.sub}},rpct+'% '+d.right));
    barEl.appendChild(barRow);
    barEl.appendChild(h('div',{style:{fontSize:'10px',color:C.light,marginTop:'2px',textAlign:'center'}},(isBalanced ? '两侧偏好接近 · ' : '')+d.leftDesc+' · '+d.rightDesc));
    wrap.appendChild(barEl);
  });

  // ── 维度组合说明 ──
  const note = card({padding:'14px',marginBottom:'16px',textAlign:'center'});
  note.appendChild(h('p',{style:{margin:'0',fontSize:'12px',color:C.sub,lineHeight:'1.7'}},
    '🌿 四组偏好帮助你描述自己常见的选择方式。类型是认识自己的一个入口，也可以随着经历与环境不断丰富。'));
  wrap.appendChild(note);

  // ── 生成结果卡片 ──
  const shareCard = card({padding:'16px',marginBottom:'12px'});
  shareCard.appendChild(h('div',{style:{fontWeight:'700',fontSize:'14px',color:C.txt,marginBottom:'12px'}},'📸 生成结果卡片'));
  shareCard.appendChild(h('div',{style:{fontSize:'12px',color:C.sub,marginBottom:'12px'}},'生成精美卡片，截图保存或分享给朋友 ✨'));
  const cardCanvas = h('canvas',{id:'result-card-canvas',width:'600',height:'400',style:{display:'none'}});
  shareCard.appendChild(cardCanvas);
  const preview = h('div',{id:'card-preview',style:{borderRadius:'14px',overflow:'hidden',marginBottom:'12px',display:'none'}});
  const previewImg = h('img',{style:{width:'100%',display:'block'}});
  preview.appendChild(previewImg);
  shareCard.appendChild(preview);
  const btnRow = h('div',{style:{display:'flex',gap:'8px'}});
  const genBtn = btn('✨ 生成卡片',{flex:'1',padding:'12px',background:G_BROWN,color:'#fff',border:'none',borderRadius:'10px',fontSize:'13px',fontWeight:'700'},()=>{
    const canvas = document.getElementById('result-card-canvas');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    const W=600, H=400;
    ctx.clearRect(0,0,W,H);
    const bg = ctx.createLinearGradient(0,0,W,H);
    bg.addColorStop(0,'#8870A8'); bg.addColorStop(0.5,'#6858A0'); bg.addColorStop(1,'#483878');
    ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
    ctx.beginPath(); ctx.arc(W-60,60,120,0,Math.PI*2);
    ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fill();
    ctx.beginPath(); ctx.arc(60,H-40,80,0,Math.PI*2);
    ctx.fillStyle='rgba(255,255,255,0.04)'; ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.15)';
    ctx.roundRect(32,28,90,32,[8]); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 13px PingFang SC,sans-serif';
    ctx.textAlign='left'; ctx.fillText('✿ 聆心 LINGXIN',40,49);
    ctx.font='56px serif'; ctx.textAlign='center';
    ctx.fillText(ti.emoji,W/2,120);
    ctx.fillStyle='#fff'; ctx.font='bold 42px PingFang SC,sans-serif';
    ctx.textAlign='center'; ctx.fillText(type,W/2,175);
    ctx.font='bold 18px PingFang SC,sans-serif';
    ctx.fillText(ti.name,W/2,205);
    ctx.fillStyle='rgba(255,255,255,0.85)'; ctx.font='14px PingFang SC,sans-serif';
    const maxW=480, lineH=22;
    let words=ti.desc, lines=[], cur='';
    for(let i=0;i<words.length;i++){
      cur+=words[i];
      if(ctx.measureText(cur).width>maxW||i===words.length-1){ lines.push(cur); cur=''; }
    }
    lines.slice(0,3).forEach((l,i)=>ctx.fillText(l,W/2,240+i*lineH));
    ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(32,H-50); ctx.lineTo(W-32,H-50); ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,0.6)'; ctx.font='12px PingFang SC,sans-serif';
    ctx.textAlign='left'; ctx.fillText('聆心 · 大学生情绪陪伴平台',32,H-28);
    ctx.textAlign='right'; ctx.fillText(new Date().toLocaleDateString('zh-CN'),W-32,H-28);
    const dataURL = canvas.toDataURL('image/png');
    previewImg.src = dataURL;
    preview.style.display='block';
    dlBtn.style.display='flex';
    dlBtn._dataURL = dataURL;
  });
  btnRow.appendChild(genBtn);
  const dlBtn = btn('⬇ 保存图片',{flex:'1',padding:'12px',background:C.green,color:'#fff',border:'none',borderRadius:'10px',fontSize:'13px',fontWeight:'700',display:'none',alignItems:'center',justifyContent:'center'},()=>{
    if(!dlBtn._dataURL) return;
    const a=document.createElement('a');
    a.href=dlBtn._dataURL;
    a.download=`聆心MBTI-${type}.png`;
    a.click();
  });
  btnRow.appendChild(dlBtn);
  shareCard.appendChild(btnRow);
  shareCard.appendChild(h('div',{style:{fontSize:'11px',color:C.light,textAlign:'center',marginTop:'8px'}},'💡 手机端可长按图片保存，电脑端点击「保存图片」下载'));
  wrap.appendChild(shareCard);

  wrap.appendChild(renderQuizResultFooter());
  return wrap;
}

// ── Big Five 结果渲染 ──
function renderBigFiveResult() {
  const { quizResult } = state;
  const dims = quizResult.dimScores || {};
  const wrap = h('div',{class:'page'});
  const res = h('div',{class:'g-brown',style:{borderRadius:'20px',padding:'24px',textAlign:'center',marginBottom:'16px'}});
  res.appendChild(h('div',{style:{fontSize:'40px',marginBottom:'8px'}},'🧬'));
  res.appendChild(h('h2',{style:{color:'#fff',fontWeight:'800',fontSize:'20px',margin:'0 0 6px'}},'大五人格剖析'));
  res.appendChild(h('p',{style:{color:'rgba(255,255,255,.8)',fontSize:'13px',margin:'0'}},'基于大五人格框架的自编探索 · 非BFI-44标准量表'));
  wrap.appendChild(res);
  wrap.appendChild(h('p',{style:{fontSize:'11px',color:C.sub,lineHeight:'1.7',margin:'0 0 12px'}},'这份探索从五个维度呈现你本次的自我评价。每种倾向都有它的优势，具体表现也会随环境和经历变化。'));

  const dimDefs = [
    {key:'O',name:'开放性',desc:'好奇开放，喜欢新体验和创意',low:'务实传统，偏好熟悉',high:'好奇开放，喜爱新体验',color:'#E8A030'},
    {key:'C',name:'尽责性',desc:'自律有条理，重视责任和秩序',low:'灵活随性，不喜严格计划',high:'自律有序，重视责任',color:'#4A7A68'},
    {key:'E',name:'外向性',desc:'外向活跃，喜欢社交和人群',low:'内向安静，享受独处',high:'外向活跃，热衷社交',color:'#C8894A'},
    {key:'A',name:'宜人性',desc:'合作友善，重视和谐与信任',low:'独立直接，优先自身利益',high:'合作友善，重视和谐',color:'#8870A8'},
    {key:'N',name:'情绪不稳定性',desc:'负性情绪体验倾向',low:'负性情绪体验较少',high:'更容易体验焦虑或情绪波动',color:'#6888B0'},
  ];

  dimDefs.forEach(d=>{
    const score = Math.max(0,Math.min(4,Number(dims[d.key] ?? 2)));
    const cardEl = card({padding:'14px',marginBottom:'8px'});
    const header = h('div',{style:{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'6px'}});
    header.appendChild(h('div',{style:{fontWeight:'700',fontSize:'14px',color:C.txt}},d.name+' ('+d.desc+')'));
    header.appendChild(h('div',{style:{fontWeight:'800',fontSize:'16px',color:d.color}},score.toFixed(1)+'/4'));
    cardEl.appendChild(header);
    const barBg = h('div',{style:{height:'8px',background:C.bg,borderRadius:'4px',overflow:'hidden'}});
    const barFill = h('div',{style:{height:'100%',width:(score/4*100)+'%',background:d.color,borderRadius:'4px',transition:'width 0.4s'}});
    barBg.appendChild(barFill);
    cardEl.appendChild(barBg);
    const interpText = score >= 2.5 ? '较突出：'+d.high : score <= 1.5 ? '相对较少：'+d.low : '处于中间范围，具体表现会随情境变化';
    const interp = h('div',{style:{fontSize:'11px',color:C.sub,marginTop:'4px'}},interpText);
    cardEl.appendChild(interp);
    wrap.appendChild(cardEl);
  });

  wrap.appendChild(renderQuizResultFooter());
  return wrap;
}

// ── Holland 结果渲染 ──
function renderHollandResult() {
  const { quizResult } = state;
  const dims = quizResult.dimScores || {};
  const wrap = h('div',{class:'page'});
  const res = h('div',{class:'g-brown',style:{borderRadius:'20px',padding:'24px',textAlign:'center',marginBottom:'16px'}});
  res.appendChild(h('div',{style:{fontSize:'40px',marginBottom:'8px'}},'🧭'));
  res.appendChild(h('h2',{style:{color:'#fff',fontWeight:'800',fontSize:'20px',margin:'0 0 6px'}},'霍兰德职业兴趣'));
  res.appendChild(h('p',{style:{color:'rgba(255,255,255,.8)',fontSize:'13px',margin:'0'}},'职业兴趣自我探索 · 非标准化职业测验'));
  wrap.appendChild(res);
  wrap.appendChild(h('p',{style:{fontSize:'11px',color:C.sub,lineHeight:'1.7',margin:'0 0 12px'}},'兴趣代码呈现你更愿意投入的活动类型。它可以为专业探索和职业了解提供线索，之后再结合能力、价值观与现实机会作判断。'));

  const typeDefs = [
    {key:'R',name:'现实型 (R)',desc:'动手操作、工具机械',jobs:'工程师、技术员、建筑师、飞行员',color:'#C07040'},
    {key:'I',name:'研究型 (I)',desc:'思考分析、探索规律',jobs:'科学家、医生、数据分析师、研究员',color:'#4A7A8A'},
    {key:'A',name:'艺术型 (A)',desc:'创意表达、审美设计',jobs:'设计师、作家、音乐家、摄影师',color:'#B05080'},
    {key:'S',name:'社会型 (S)',desc:'助人服务、教育培训',jobs:'教师、心理咨询师、社工、护士',color:'#6080A0'},
    {key:'E',name:'企业型 (E)',desc:'领导说服、创业管理',jobs:'企业家、销售经理、律师、政治家',color:'#C0A040'},
    {key:'C',name:'常规型 (C)',desc:'组织规范、数据处理',jobs:'会计师、行政主管、银行职员、档案管理',color:'#6A9070'},
  ];

  const sorted = [...typeDefs].sort((a,b)=>(dims[b.key]||0)-(dims[a.key]||0));
  const top3 = sorted.slice(0,3);
  const hollandCode = top3.map(t=>t.key).join('');

  const codeCard = card({padding:'14px',textAlign:'center',marginBottom:'12px',background:C.brownL});
  codeCard.appendChild(h('div',{style:{fontSize:'12px',color:C.sub,marginBottom:'4px'}},'你的霍兰德代码'));
  codeCard.appendChild(h('div',{style:{fontWeight:'800',fontSize:'24px',color:C.brown,letterSpacing:'4px'}},hollandCode));
  wrap.appendChild(codeCard);

  typeDefs.forEach(d=>{
    const score = dims[d.key] || 0;
    const cardEl = card({padding:'12px 14px',marginBottom:'6px'});
    const header = h('div',{style:{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'4px'}});
    header.appendChild(h('div',{style:{fontWeight:'700',fontSize:'13px',color:C.txt}},d.name+' · '+d.desc));
    header.appendChild(h('div',{style:{fontWeight:'800',fontSize:'15px',color:d.color}},score.toFixed(1)));
    cardEl.appendChild(header);
    const barBg = h('div',{style:{height:'6px',background:C.bg,borderRadius:'3px',overflow:'hidden'}});
    const barFill = h('div',{style:{height:'100%',width:(score/3*100)+'%',background:d.color,borderRadius:'3px'}});
    barBg.appendChild(barFill);
    cardEl.appendChild(barBg);
    cardEl.appendChild(h('div',{style:{fontSize:'10px',color:C.sub,marginTop:'2px'}},d.jobs));
    wrap.appendChild(cardEl);
  });

  wrap.appendChild(renderQuizResultFooter());
  return wrap;
}

// ── 16PF 结果渲染 ──
function render16PFResult() {
  const { quizResult } = state;
  const dims = quizResult.dimScores || {};
  const wrap = h('div',{class:'page'});
  const res = h('div',{class:'g-brown',style:{borderRadius:'20px',padding:'24px',textAlign:'center',marginBottom:'16px'}});
  res.appendChild(h('div',{style:{fontSize:'40px',marginBottom:'8px'}},'🔬'));
  res.appendChild(h('h2',{style:{color:'#fff',fontWeight:'800',fontSize:'20px',margin:'0 0 6px'}},'16维人格特质画像'));
  res.appendChild(h('p',{style:{color:'rgba(255,255,255,.8)',fontSize:'13px',margin:'0'}},'自编16维特质探索 · 非标准化量表'));
  wrap.appendChild(res);
  wrap.appendChild(h('p',{style:{fontSize:'11px',color:C.sub,lineHeight:'1.7',margin:'0 0 12px'}},'这份画像从16个特质角度整理你的自我感受。分数越高，越接近该维度的高分倾向；不同情境下，你也可能展现出不同的一面。'));

  const factorDefs = [
    {key:'A',name:'乐群性',low:'孤独缄默',high:'热情乐群'},
    {key:'B',name:'抽象分析偏好',low:'偏好具体直观',high:'偏好抽象分析'},
    {key:'C',name:'情绪稳定性',low:'情绪易扰',high:'成熟稳定'},
    {key:'E',name:'支配性',low:'谦逊顺从',high:'独立支配'},
    {key:'F',name:'活泼性',low:'严肃谨慎',high:'轻松活泼'},
    {key:'G',name:'规范意识',low:'权宜变通',high:'遵纪守规'},
    {key:'H',name:'敢为性',low:'羞怯退缩',high:'冒险敢为'},
    {key:'I',name:'敏感性',low:'理智客观',high:'敏感感性'},
    {key:'L',name:'怀疑性',low:'信赖随和',high:'怀疑警觉'},
    {key:'M',name:'幻想性',low:'现实务实',high:'幻想抽象'},
    {key:'N',name:'世故性',low:'直率坦诚',high:'精明世故'},
    {key:'O',name:'忧虑性',low:'沉着自信',high:'忧虑不安'},
    {key:'Q1',name:'变革性',low:'保守传统',high:'开放变革'},
    {key:'Q2',name:'独立性',low:'依赖群体',high:'独立自主'},
    {key:'Q3',name:'自律性',low:'随性随意',high:'自律严谨'},
    {key:'Q4',name:'紧张性',low:'放松平静',high:'紧张焦虑'},
  ];

  factorDefs.forEach(d=>{
    const score = Math.max(0,Math.min(3,Number(dims[d.key] ?? 1.5)));
    const isHigh = score >= 2, isLow = score <= 1;
    const tendency = isHigh ? d.high : isLow ? d.low : '两侧特点较均衡';
    const barEl = h('div',{style:{display:'flex',alignItems:'center',gap:'8px',marginBottom:'9px',fontSize:'12px'}});
    barEl.appendChild(h('div',{style:{width:'78px',textAlign:'right',fontWeight:'600',color:C.txt,flexShrink:'0'}},d.name));
    const barBg = h('div',{style:{flex:'1',height:'7px',background:C.bg,borderRadius:'4px',overflow:'hidden'}});
    const barFill = h('div',{style:{height:'100%',width:(score/3*100)+'%',background:isHigh?C.brown:isLow?'#8090A0':C.green,borderRadius:'4px'}});
    barBg.appendChild(barFill);
    barEl.appendChild(barBg);
    barEl.appendChild(h('div',{style:{width:'116px',textAlign:'left',fontSize:'10px',color:C.sub,flexShrink:'0'}},tendency+' · '+score.toFixed(1)+'/3'));
    wrap.appendChild(barEl);
  });

  wrap.appendChild(renderQuizResultFooter());
  return wrap;
}

// ── 共用结果底部（返回 + 告诉AI）──
function renderQuizResultFooter() {
  const foot = h('div',{style:{marginTop:'16px'}});
  const backBtn = btn('← 返回测试列表',{width:'100%',padding:'12px',borderRadius:'12px',border:'1px solid '+C.border,background:C.card,color:C.txt,fontSize:'14px',fontWeight:'600'},()=>setState({quizActive:null,quizStep:0,quizAns:{},quizResult:null}));
  foot.appendChild(backBtn);
  const fbBtn = btn('💬 告诉 AI 我的结果',{width:'100%',padding:'14px',background:G_BROWN,color:'#fff',border:'none',borderRadius:'14px',fontSize:'15px',fontWeight:'700',marginTop:'10px'},()=>{
    const result = state.quizResult || {};
    const dimensions = result.dimScores ? '；维度得分：'+Object.entries(result.dimScores).map(([k,v])=>k+' '+v).join('、') : '';
    const summary = (state.quizActive ? state.quizActive.title : '心理测评')+'结果：'+(result.title||'已完成')+'；'+(result.tag||'')+'；'+(result.desc||'')+dimensions+'。请将其作为用户自我报告的信息参考，不要据此作诊断。';
    agentSkillCompleted(state.quizActive ? state.quizActive.title : '心理测评', summary);
  });
  foot.appendChild(fbBtn);
  return foot;
}


function renderExplorationResult() {
  const result = state.quizResult || {};
  const dims = result.dimScores || {};
  const isAttachment = result.type === 'attachment';
  const labels = {
    awareness:'情绪觉察',regulation:'情绪调节',empathy:'共情理解',relationship:'关系沟通',
    anxiety:'依恋焦虑倾向',avoidance:'依恋回避倾向',
    recovery:'恢复与行动',flexibility:'灵活适应',support:'支持与边界'
  };
  const hints = (key,value) => {
    if (isAttachment) {
      if (key==='anxiety') return value>=2 ? '关系回应不确定时，你可能更容易担心或反复确认。清楚表达需要、建立稳定沟通，会让你更安心。' : value<=1 ? '你通常能给关系留出空间，不容易因短暂未回应而陷入担忧。' : '你的关系安全感会随对象和情境变化，可以留意哪些时刻最容易触发担心。';
      if (key==='avoidance') return value>=2 ? '亲近或表达脆弱时，你可能更倾向于保留空间。可以从分享一个小感受、表达一个小需要开始。' : value<=1 ? '你通常较愿意在关系中表达需要，也能接受适度依靠。' : '你对亲密和独立的需要可能因关系阶段而变化，留意自己何时想靠近、何时想退开。';
    }
    const high = value>=2.1, low = value<=1.2;
    const map = {
      awareness:['你较能辨认情绪的名称、来源和身体信号。继续保持觉察，会帮助你更早理解自己的需要。','可以每天用一两个词记录心情，再问问自己“这份感受可能在提醒我什么？”'],
      regulation:['你已经有一些让自己平复、恢复行动的办法。压力来临时，记得优先使用真正适合自己的方法。','情绪强烈时，先给自己一点缓冲：慢慢呼吸、暂时离开刺激源，再决定下一步。'],
      empathy:['你较愿意理解他人的处境，也能留意对方没有直接说出的感受。记得共情他人时也照顾自己。','倾听时可以先复述对方的感受，再问一句“你现在更希望我听你说，还是一起想办法？”'],
      relationship:['你较能表达需要、处理分歧并修复关系。继续保持坦诚与尊重，也允许沟通有磨合的过程。','可以从清楚表达一个具体需要开始，例如“我希望……，因为……”，减少猜测和积累。'],
      recovery:['遇到挫折后，你通常能逐步恢复节奏并采取行动。记住，恢复不必很快，能一点点往前走就很重要。','把眼前难题拆成一个今天能完成的小步骤；完成之后，再决定下一步。'],
      flexibility:['面对变化时，你较能调整方法、接纳不确定性。保持开放，也给自己留出试错空间。','当原计划行不通时，试着列出两个替代方案，先选一个成本最低的小尝试。'],
      support:['你较能识别支持资源，也愿意在需要时求助、设定边界。继续维护这些可靠的连接。','想一想身边哪位可信任的人可以提供支持；求助可以从说出“我最近有点难”开始。']
    };
    const pair = map[key];
    if (!pair) return '这项得分呈现了你本次的自我感受，可以结合近期具体经历继续观察。';
    return high ? pair[0] : low ? pair[1] : '你在这方面有一定基础，也会受到情境影响。可以留意哪些做法对你有效，并在需要时继续练习。';
  };
  const wrap = h('div',{class:'page'});
  const head = card({padding:'22px',marginBottom:'14px',textAlign:'center'});
  head.appendChild(h('div',{style:{fontSize:'34px',marginBottom:'8px'}},isAttachment?'💞':'🌿'));
  head.appendChild(h('h2',{style:{fontSize:'20px',fontWeight:'800',color:C.txt,margin:'0 0 8px'}},result.title||'自我观察画像'));
  head.appendChild(h('p',{style:{fontSize:'13px',lineHeight:'1.8',color:C.sub,margin:0}},result.desc||'这份结果可以帮助你更了解自己的特点，也为接下来的调整提供一些线索。'));
  wrap.appendChild(head);
  Object.entries(dims).forEach(([key,value])=>{
    const label = labels[key] || key;
    const numeric = Math.max(0,Math.min(3,Number(value)));
    const pct = numeric/3*100;
    const c = card({padding:'14px',marginBottom:'9px'});
    c.appendChild(h('div',{style:{display:'flex',justifyContent:'space-between',fontSize:'13px',fontWeight:'700',marginBottom:'7px',color:C.txt}},label,h('span',{style:{color:C.sub,fontWeight:'600'}},numeric.toFixed(1)+'/3')));
    const track = h('div',{style:{height:'7px',borderRadius:'5px',background:C.bg,overflow:'hidden'}});
    track.appendChild(h('div',{style:{height:'100%',width:pct+'%',background:C.green,borderRadius:'5px'}}));
    c.appendChild(track);
    c.appendChild(h('p',{style:{fontSize:'11px',lineHeight:'1.7',color:C.sub,margin:'8px 0 0'}},hints(key,numeric)));
    wrap.appendChild(c);
  });
  const note = card({padding:'13px',marginTop:'6px',marginBottom:'14px'});
  note.appendChild(h('p',{style:{fontSize:'11px',lineHeight:'1.7',color:C.sub,margin:0}},isAttachment?'关系模式会因对象、阶段和相处经历而变化。把这份画像当作理解自己需要的一把钥匙，而不是给自己下定义。':'分数呈现的是你此刻对自己的感受。已经做得好的地方值得肯定，想继续提升的部分也可以从小练习开始。'));
  wrap.appendChild(note);
  wrap.appendChild(renderQuizResultFooter());
  return wrap;
}

function renderQuiz() {
  const { quizActive, quizStep, quizAns, quizResult } = state;

  if (quizResult) {
    const wrap = h('div',{class:'page'});

    // ── 多维测试结果渲染 ──
    if (quizResult.type === 'mbti') {
      return renderMbtiResult();
    }
    if (quizResult.type === 'bigfive') {
      return renderBigFiveResult();
    }
    if (quizResult.type === 'holland') {
      return renderHollandResult();
    }
    if (quizResult.type === '16pf') {
      return render16PFResult();
    }
    if (quizResult.type === 'exploration' || quizResult.type === 'attachment') {
      return renderExplorationResult();
    }

    // ── 结果展示卡 ──
    const res = h('div',{class:'g-brown',style:{borderRadius:'20px',padding:'28px',textAlign:'center',marginBottom:'16px'}});
    res.appendChild(h('div',{style:{fontSize:'48px',marginBottom:'12px'}},'🎊'));
    res.appendChild(h('div',{style:{fontSize:'11px',color:'rgba(255,255,255,.65)',letterSpacing:'2px',marginBottom:'4px'}},quizResult.tag));
    res.appendChild(h('h2',{style:{color:'#fff',fontWeight:'800',fontSize:'22px',margin:'0 0 12px'}},quizResult.title));
    res.appendChild(h('p',{style:{color:'rgba(255,255,255,.9)',lineHeight:'1.8',fontSize:'14px',margin:'0'}},quizResult.desc));
    wrap.appendChild(res);

    if (quizActive?.title?.includes('PHQ-9') && Number(quizAns?.[8]||0) > 0) {
      const safety = card({padding:'16px',marginBottom:'14px',border:'1px solid #D99A75',background:'#FFF7F1'});
      safety.appendChild(h('div',{style:{fontWeight:'800',fontSize:'14px',color:'#8A442B',marginBottom:'7px'}},'关于第9题：请把你的安全放在第一位'));
      safety.appendChild(h('p',{style:{fontSize:'13px',lineHeight:'1.8',color:C.txt,margin:'0 0 8px'}},'你表示过去两周出现过死亡或伤害自己的想法。无论总分是多少，这一回答都值得被认真对待。请尽快告诉一位可信任的人，并联系学校心理中心或专业医疗人员，进行面对面的进一步评估。'));
      safety.appendChild(h('p',{style:{fontSize:'12px',lineHeight:'1.7',color:C.sub,margin:0}},'如果你此刻有立即伤害自己的打算、已经采取行动，或无法确保自身安全，请不要独处，立即前往最近的急诊或联系当地紧急救援服务。'));
      wrap.appendChild(safety);
    }

    const note = card({padding:'14px',textAlign:'center',marginBottom:'16px'});
    note.appendChild(h('p',{style:{margin:'0',fontSize:'12px',color:C.sub}},'🌿 把这份结果当作了解近期状态的一面镜子，看看哪些地方值得继续保持，哪些地方可以慢慢调整。'));
    wrap.appendChild(note);

    // ── 生成结果卡片 ──
    const shareCard = card({padding:'16px',marginBottom:'12px'});
    shareCard.appendChild(h('div',{style:{fontWeight:'700',fontSize:'14px',color:C.txt,marginBottom:'12px'}},'📸 生成结果卡片'));
    shareCard.appendChild(h('div',{style:{fontSize:'12px',color:C.sub,marginBottom:'12px'}},'生成精美卡片，截图保存或分享给朋友 ✨'));

    // Hidden canvas for card generation
    const cardCanvas = h('canvas',{id:'result-card-canvas',width:'600',height:'400',style:{display:'none'}});
    shareCard.appendChild(cardCanvas);

    // Preview area
    const preview = h('div',{id:'card-preview',style:{borderRadius:'14px',overflow:'hidden',marginBottom:'12px',display:'none'}});
    const previewImg = h('img',{style:{width:'100%',display:'block'}});
    preview.appendChild(previewImg);
    shareCard.appendChild(preview);

    // Buttons row
    const btnRow = h('div',{style:{display:'flex',gap:'8px'}});

    const genBtn = btn('✨ 生成卡片',{flex:'1',padding:'12px',background:G_BROWN,color:'#fff',border:'none',borderRadius:'10px',fontSize:'13px',fontWeight:'700'},()=>{
      const canvas = document.getElementById('result-card-canvas');
      const ctx = canvas.getContext('2d');
      const W=600, H=400;
      ctx.clearRect(0,0,W,H);

      // Background gradient
      const bg = ctx.createLinearGradient(0,0,W,H);
      bg.addColorStop(0,'#C8894A'); bg.addColorStop(1,'#7A4818');
      ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);

      // Decorative circles
      ctx.beginPath(); ctx.arc(W-60,60,120,0,Math.PI*2);
      ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fill();
      ctx.beginPath(); ctx.arc(60,H-40,80,0,Math.PI*2);
      ctx.fillStyle='rgba(255,255,255,0.04)'; ctx.fill();

      // App logo area
      ctx.fillStyle='rgba(255,255,255,0.15)';
      ctx.roundRect(32,28,80,32,[8]); ctx.fill();
      ctx.fillStyle='#fff'; ctx.font='bold 13px PingFang SC,sans-serif';
      ctx.textAlign='left'; ctx.fillText('✿ 聆心 LINGXIN',40,49);

      // Big emoji
      ctx.font='72px serif'; ctx.textAlign='center';
      ctx.fillText('🎊',W/2,130);

      // Tag pill
      ctx.fillStyle='rgba(255,255,255,0.2)';
      ctx.roundRect(W/2-80,148,160,28,[14]); ctx.fill();
      ctx.fillStyle='rgba(255,255,255,0.9)'; ctx.font='bold 12px PingFang SC,sans-serif';
      ctx.textAlign='center'; ctx.fillText(quizResult.tag,W/2,167);

      // Title
      ctx.fillStyle='#fff'; ctx.font='bold 32px PingFang SC,sans-serif';
      ctx.textAlign='center'; ctx.fillText(quizResult.title,W/2,218);

      // Desc (wrap text)
      ctx.fillStyle='rgba(255,255,255,0.85)'; ctx.font='15px PingFang SC,sans-serif';
      ctx.textAlign='center';
      const desc = quizResult.desc;
      const maxW=480, lineH=24;
      let words=desc, lines2=[], cur='';
      for(let i=0;i<words.length;i++){
        cur+=words[i];
        if(ctx.measureText(cur).width>maxW||i===words.length-1){
          lines2.push(cur); cur='';
        }
      }
      lines2.slice(0,3).forEach((l,i)=>ctx.fillText(l,W/2,252+i*lineH));

      // Footer divider
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(32,H-60); ctx.lineTo(W-32,H-60); ctx.stroke();

      // Footer text
      ctx.fillStyle='rgba(255,255,255,0.6)'; ctx.font='12px PingFang SC,sans-serif';
      ctx.textAlign='left'; ctx.fillText('聆心 · 大学生情绪陪伴平台',32,H-36);
      ctx.textAlign='right'; ctx.fillText(new Date().toLocaleDateString('zh-CN'),W-32,H-36);

      // Show preview
      const dataURL = canvas.toDataURL('image/png');
      previewImg.src = dataURL;
      preview.style.display='block';
      // Update download btn
      dlBtn.style.display='flex';
      dlBtn._dataURL = dataURL;
    });
    btnRow.appendChild(genBtn);

    const dlBtn = btn('⬇ 保存图片',{flex:'1',padding:'12px',background:C.green,color:'#fff',border:'none',borderRadius:'10px',fontSize:'13px',fontWeight:'700',display:'none',alignItems:'center',justifyContent:'center'},()=>{
      if(!dlBtn._dataURL) return;
      const a=document.createElement('a');
      a.href=dlBtn._dataURL;
      a.download=`聆心测试结果-${quizResult.title}.png`;
      a.click();
    });
    btnRow.appendChild(dlBtn);
    shareCard.appendChild(btnRow);

    // Copy hint
    shareCard.appendChild(h('div',{style:{fontSize:'11px',color:C.light,textAlign:'center',marginTop:'8px'}},'💡 手机端可长按图片保存，电脑端点击「保存图片」下载'));
    wrap.appendChild(shareCard);

    // Back button
    const backBtn = btn('返回测试列表',{width:'100%',padding:'14px',background:C.card,color:C.brown,border:`1.5px solid ${C.brown}`,borderRadius:'14px',fontSize:'15px',fontWeight:'700'},
      ()=>{clearQuizDraft();setState({quizActive:null,quizStep:0,quizAns:{},quizResult:null});});
    wrap.appendChild(backBtn);

    // ── 闭环反馈：告诉 AI 结果 ──
    const feedbackBtn = btn('💬 告诉 AI 我的结果',{
      width:'100%',padding:'14px',background:G_BROWN,
      color:'#fff',border:'none',borderRadius:'14px',fontSize:'15px',fontWeight:'700',marginTop:'10px'
    }, () => {
      const summary = `${quizActive ? quizActive.title : '测试'}结果：${quizResult.title}（${quizResult.tag}）。${quizResult.desc}`;
      agentSkillCompleted(quizActive ? quizActive.title : '心理测评', summary);
    });
    wrap.appendChild(feedbackBtn);
    return wrap;
  }

  if (quizActive) {
    const q = quizActive.questions[quizStep];
    const pct = ((quizStep+1)/quizActive.questions.length)*100;
    const wrap = h('div',{class:'lx-page lx-page--quiz-session',style:{padding:'0',background:C.bg,minHeight:'100%'}});
    const body = h('div',{class:'quiz-session-panel',style:{padding:'12px 20px'}});
    body.appendChild(h('div',{style:{fontSize:'12px',color:C.sub,marginBottom:'8px'}},`第 ${quizStep+1} 题，共 ${quizActive.questions.length} 题`));
    const prog = h('div',{class:'progress'});
    prog.appendChild(h('div',{class:'progress-fill',style:{width:`${pct}%`}}));
    body.appendChild(prog);
    body.appendChild(h('p',{style:{fontSize:'16px',fontWeight:'600',color:C.txt,margin:'0 0 16px',lineHeight:'1.5'}},q.q));
    q.opts.forEach((o,i)=>{
      const ob = btn(o,{
        padding:'14px 16px',borderRadius:'12px',fontSize:'14px',textAlign:'left',
        border:`1.5px solid ${quizAns[quizStep]===i?C.brown:C.border}`,
        background:quizAns[quizStep]===i?C.brownL:C.card,
        color:C.txt,width:'100%',marginBottom:'10px',fontWeight:'500',display:'block'
      },()=>{
        const nextAnswers = {...state.quizAns,[state.quizStep]:i};
        setState({quizAns:nextAnswers});
        saveQuizDraft();
      });
      body.appendChild(ob);
    });
    const row = h('div',{style:{display:'flex',gap:'10px'}});
    row.appendChild(btn('上一题',{flex:'1',padding:'14px',background:C.card,color:C.txt,border:`1.5px solid ${C.border}`,borderRadius:'14px',fontSize:'15px',fontWeight:'600'},
      ()=>quizStep>0?setState({quizStep:quizStep-1}):(clearQuizDraft(),setState({quizActive:null,quizStep:0,quizAns:{}}))));
    row.appendChild(btn('下一题 →',{flex:'2',padding:'14px',background:quizAns[quizStep]!==undefined?G_BROWN:C.border,color:'#fff',border:'none',borderRadius:'14px',fontSize:'15px',fontWeight:'700',opacity:quizAns[quizStep]===undefined?'0.6':'1'},
      ()=>{
        if(quizAns[quizStep]===undefined) return;
        if(quizStep<quizActive.questions.length-1){ setState({quizStep:quizStep+1}); }
        else {
          clearQuizDraft();
          // Centralized, explicit scoring. Keep the result in this outer scope for history persistence.
          let r = null;
          if (quizActive.id === 'mbti') {
            const scores = {E:0,I:0,S:0,N:0,T:0,F:0,J:0,P:0};
            quizActive.questions.forEach((q, idx) => {
              const ans = quizAns[idx], dim = MBTI_DIM_MAP[idx];
              if (ans === undefined || !dim) return;
              const [pole1,pole2] = dim;
              if (ans < 2) scores[pole1] += (ans === 0 ? 2 : 1);
              else scores[pole2] += (ans === 3 ? 2 : 1);
            });
            const type = (scores.E>=scores.I?'E':'I')+(scores.S>=scores.N?'S':'N')+(scores.T>=scores.F?'T':'F')+(scores.J>=scores.P?'J':'P');
            const ti = MBTI_TYPES[type] || MBTI_TYPES.INFP;
            r = {type:'mbti',mbtiType:type,title:type+' '+ti.name+' '+ti.emoji,tag:type+' · 探索结果',desc:ti.desc,dimScores:scores};
          } else if (quizActive.questions.some(q=>q.dim)) {
            const dimScores = calculateDimensionScores(quizActive.questions, quizAns);
            if (quizActive.id === 'attachment') {
              const anxiety = dimScores.anxiety ?? 0, avoidance = dimScores.avoidance ?? 0;
              const highA = anxiety >= 1.5, highV = avoidance >= 1.5;
              const profile = highA
                ? (highV
                  ? ['既渴望亲近，也会保持防备','你可能很重视亲密关系，同时又担心受伤或失去主动权。靠近与退开之间的拉扯，值得被温柔地看见。可以从辨认自己的真实需要、用更直接的方式表达开始。']
                  : ['在关系中较需要回应与确认','你可能很在意重要的人是否回应、是否仍然在乎自己。明确表达需要、建立稳定的沟通方式，会让关系更有安全感。'])
                : (highV
                  ? ['在亲密中更看重自主空间','你可能习惯自己消化情绪，也比较珍惜独立空间。试着在信任的关系里分享一点真实感受，不必一下子交出全部脆弱。']
                  : ['关系安全感相对稳定','你可能较能在亲近与独立之间找到平衡，既愿意建立连接，也能给彼此留出空间。继续保持坦诚沟通与相互尊重。']);
              r = {type:'attachment',title:profile[0],tag:'亲密关系倾向画像',desc:profile[1],dimScores};
            } else {
              const template = quizActive.results?.[0] || {};
              r = {...template,type:template.type||'exploration',title:template.title||quizActive.title,tag:template.tag||'自我观察画像',desc:template.desc||'这份画像整理了你在不同维度上的自我感受，可以从中发现优势，也找到值得继续练习的地方。',dimScores};
            }
          } else {
            const total = calculateTotalScore(quizActive.questions, quizAns);
            const {max:maxScore} = getQuizScoreBounds(quizActive.questions);
            const matched = findScoreRange(quizActive.results, total);
            if (!matched) {
              console.error('测评结果区间未覆盖当前总分：',quizActive.title,total,maxScore);
              return;
            }
            r = {...matched,totalScore:total,maxScore};
            if (quizActive.id === 'self-esteem') r.tag = '本次自评得分：'+total+'/30';
            else r.tag = (r.tag ? r.tag+' · ' : '')+'本次得分：'+total+'/'+maxScore;
          }
          if (r) {
            trackAction('quiz',quizActive.id);
            setState({quizResult:r});
          }
          // Auto-save result and answer-level score summary to profile.
          if (r && quizActive) {
            const prof = state.userProfile || {};
            if (!Array.isArray(prof.testHistory)) prof.testHistory = [];
            let resultSummary = r.title || '';
            if (r.type === 'mbti') resultSummary = r.mbtiType+' · '+(MBTI_TYPES[r.mbtiType]?.name||'');
            else if (r.type === 'holland') resultSummary = '兴趣代码：'+Object.entries(r.dimScores).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k])=>k).join('');
            else if (r.type === 'bigfive') resultSummary = Object.entries(r.dimScores).map(([k,v])=>k+':'+v).join('，');
            else if (r.type === 'attachment') resultSummary = r.title;
            prof.testHistory.push({
              date:new Date().toLocaleDateString('zh-CN'),
              testId:quizActive.id,
              testName:quizActive.title,
              resultTitle:resultSummary,
              resultTag:r.tag||'',
              resultDesc:r.desc||'',
              scores:r.totalScore ?? null,
              dimScores:r.dimScores||null
            });
            if (prof.testHistory.length>20) prof.testHistory=prof.testHistory.slice(-20);
            saveProfile(prof);
          }
        }
      }));
    body.appendChild(row);
    // ── 暂时离开按钮：保存进度，不中断测试 ──
    body.appendChild(btn('🚪 暂时离开',{width:'100%',padding:'12px',background:'none',color:C.sub,border:`1.5px solid ${C.border}`,borderRadius:'14px',fontSize:'13px',fontWeight:'600',marginTop:'8px'},()=>{
      saveQuizDraft();
      const dest = state.returnTo || 'quiz';
      setState({page:dest, quizActive:null, quizStep:0, quizAns:{}});
    }));
    wrap.appendChild(body);
    return wrap;
  }

  const wrap = h('div',{class:'lx-page lx-page--quiz',style:{padding:'4px 0 20px'}});
  wrap.appendChild(banner('g-brown','TRENDING · 趣测馆','探索真实的你',['人格探索 · 情绪观察 · 状态自查','每一次测试都是一次自我发现'],'🎭'));

  // ── 继续上次测试（有未完成的草稿时显示）──
  if (state.quizDraft) {
    const draft = state.quizDraft;
    const quiz = ALL_QUIZZES.find(q => q.id === draft.quizId) || QUIZZES.find(q => q.id === draft.quizId);
    if (quiz) {
      const totalQ = quiz.questions ? quiz.questions.length : 0;
      const answered = Object.keys(draft.quizAns || {}).length;
      const pct = totalQ > 0 ? Math.round(answered / totalQ * 100) : 0;
      const draftCard = card({padding:'16px',marginBottom:'16px',border:`2px solid ${C.brown}`,background:C.brownL});
      draftCard.appendChild(h('div',{style:{display:'flex',alignItems:'center',gap:'10px',marginBottom:'10px'}},
        h('span',{style:{fontSize:'24px'}},'⏸️'),
        h('div',{style:{flex:'1'}},
          h('div',{style:{fontWeight:'700',fontSize:'14px',color:C.txt}},draft.quizTitle || quiz.title),
          h('div',{style:{fontSize:'11px',color:C.sub,marginTop:'2px'}},`已完成 ${answered}/${totalQ} 题 · ${pct}%`)
        )
      ));
      const draftBar = h('div',{style:{height:'6px',background:C.card,borderRadius:'3px',overflow:'hidden',marginBottom:'10px'}});
      draftBar.appendChild(h('div',{style:{height:'100%',width:pct+'%',background:C.brown,borderRadius:'3px',transition:'width .3s'}}));
      draftCard.appendChild(draftBar);
      const draftRow = h('div',{style:{display:'flex',gap:'8px'}});
      draftRow.appendChild(btn('▶ 继续测试',{flex:'2',padding:'12px',background:G_BROWN,color:'#fff',border:'none',borderRadius:'10px',fontSize:'13px',fontWeight:'700'},()=>resumeQuizDraft()));
      draftRow.appendChild(btn('放弃',{flex:'1',padding:'12px',background:C.card,color:C.sub,border:`1.5px solid ${C.border}`,borderRadius:'10px',fontSize:'13px',fontWeight:'600'},()=>{clearQuizDraft();render();}));
      draftCard.appendChild(draftRow);
      wrap.appendChild(draftCard);
    }
  }

  wrap.appendChild(secTitle('🔥','热门测试'));
  wrap.appendChild(buildQuizGrid());
  wrap.appendChild(secTitle('📋','全部测试'));
  ALL_QUIZZES.forEach(q=>{
    const el = card({padding:'14px 16px',display:'flex',alignItems:'center',gap:'14px',marginBottom:'8px',cursor:'pointer'});
    el.classList.add('quiz-list-card');
    el.onclick = ()=>{clearQuizDraft();setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null});};
    el.appendChild(h('div',{style:{width:'44px',height:'44px',borderRadius:'12px',background:C.bg,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:'0'}},iconEl(q.ic,34)));
    el.appendChild(h('div',{style:{flex:'1'}},h('div',{style:{fontWeight:'600',fontSize:'14px',color:C.txt}},q.title),h('div',{style:{fontSize:'11px',color:C.sub,marginTop:'2px'}},q.desc)));
    el.appendChild(h('div',{style:{fontSize:'11px',color:C.brown,fontWeight:'600'}},q.cnt));
    wrap.appendChild(el);
  });
  return wrap;
}

function renderChat() {
  const {chatMsgs, chatInput, chatLoading} = state;

  const wrap = h('div',{style:{display:'flex',flex:'1',minHeight:'0'}});

  // 聊天区占满整个内容宽度（移除空白的左侧栏，历史记录改为弹层式切换）
  const chatRight = h('div',{class:'chat-right lx-chat-workspace'});
  wrap.appendChild(chatRight);

  {
    const {showHistory, chatHistory} = state;

    // ── 历史记录视图 ──────────────────────────────────────────────
    if(showHistory) {
      const histWrap = h('div',{style:{display:'flex',flexDirection:'column',flex:'1',overflow:'hidden'}});
      // 头部
      const histHead = h('div',{style:{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'14px 24px',borderBottom:`1px solid ${C.border}`,background:C.card,flexShrink:'0'}});
      histHead.appendChild(h('div',{style:{fontWeight:'700',fontSize:'15px',color:C.txt}},'📋 历史对话'));
      const headBtns = h('div',{style:{display:'flex',gap:'8px',alignItems:'center'}});
      if(chatHistory.length>0) {
        const clearBtn = btn('清空全部',{background:'none',border:'none',color:'#E07070',fontSize:'12px',cursor:'pointer',padding:'4px 8px',fontWeight:'600',fontFamily:'inherit',display:'inline-flex',alignItems:'center',gap:'5px'},()=>{
          if(!confirm('确定清空所有历史对话？')) return;
          localStorage.removeItem('lx_chat_history');
          setState({chatHistory:[]});
        });
        clearBtn.prepend(uiIcon('trash',14));
        headBtns.appendChild(clearBtn);
      }
      headBtns.appendChild(btn('× 关闭',{background:'none',border:'none',color:C.sub,fontSize:'13px',cursor:'pointer',padding:'4px 8px',fontFamily:'inherit'},()=>setState({showHistory:false})));
      histHead.appendChild(headBtns);
      histWrap.appendChild(histHead);
      const histList = h('div',{style:{flex:'1',overflowY:'auto',padding:'12px 16px'}});
      if(chatHistory.length===0) {
        histList.appendChild(h('div',{style:{textAlign:'center',color:C.light,fontSize:'13px',padding:'40px 0'}},'还没有历史对话记录，开始你的第一次聊天吧 🌿'));
      } else {
        [...chatHistory].reverse().forEach((session, idx)=>{
          const realIdx = chatHistory.length - 1 - idx;
          const card2 = card({padding:'14px 16px',marginBottom:'10px',cursor:'pointer'});
          card2.style.animationDelay = `${idx*0.04}s`;
          card2.classList.add('card-enter');
          card2.onclick = () => setState({chatMsgs:session.msgs || [],chatSessionId:session.id || createChatSessionId(),showHistory:false})
          const firstMsg = session.msgs.find(m=>m.role==='user');
          const preview = firstMsg ? firstMsg.text.slice(0,40)+(firstMsg.text.length>40?'…':'') : '（空对话）';
          const timeStr = session.time || '';
          const topRow = h('div',{style:{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'6px'}});
          topRow.appendChild(h('div',{style:{fontSize:'12px',color:C.sub}},`对话 ${chatHistory.length-idx}`));
          const rightPart = h('div',{style:{display:'flex',alignItems:'center',gap:'10px'}});
          rightPart.appendChild(h('div',{style:{fontSize:'11px',color:C.light}},timeStr));
          const delBtn = btn('删除',{background:'none',border:'none',color:'#B87979',fontSize:'11px',fontWeight:'600',cursor:'pointer',padding:'2px 8px',borderRadius:'6px',fontFamily:'inherit',display:'inline-flex',alignItems:'center',gap:'4px'},(e)=>{
            e.stopPropagation();
            const newHist = state.chatHistory.filter((_,i)=>i!==realIdx);
            localStorage.setItem('lx_chat_history', JSON.stringify(newHist));
            setState({chatHistory:newHist});
          });
          delBtn.onmouseenter = ()=>{ delBtn.style.background='#FEE2E2'; };
          delBtn.onmouseleave = ()=>{ delBtn.style.background='none'; };
          delBtn.prepend(uiIcon('trash',13));
          rightPart.appendChild(delBtn);
          topRow.appendChild(rightPart);
          card2.appendChild(topRow);
          card2.appendChild(h('div',{style:{fontSize:'13px',color:C.txt}},preview));
          card2.appendChild(h('div',{style:{fontSize:'11px',color:C.light,marginTop:'4px'}},`共 ${session.msgs.filter(m=>m.role==='user').length} 条消息`));
          histList.appendChild(card2);
        });
      }
      histWrap.appendChild(histList);
      chatRight.appendChild(histWrap);
    } else {
    // ── 正常对话视图 ──────────────────────────────────────────────
    const aiWrap = h('div',{style:{display:'flex',flexDirection:'column',flex:'1',overflow:'hidden'}});

    // 新对话 & 历史 按钮栏
    const chatToolbar = h('div',{class:'chat-toolbar',style:{display:'flex',gap:'8px',padding:'10px 14px',borderBottom:`1px solid ${C.border}`,background:C.card,flexShrink:'0',alignItems:'center',flexWrap:'wrap'}});
    chatToolbar.appendChild(btn('+ 新对话',{padding:'6px 14px',borderRadius:'20px',fontSize:'12px',fontWeight:'600',background:G_BROWN,color:'#fff',border:'none'},()=>{
      // Save the current session, then start a new one with a new identity.
      if (state.chatMsgs.some(message => message.role === 'user')) saveCurrentChat(state.chatMsgs);
      if (_chatAbortController) { _chatAbortController.abort(); _chatAbortController = null; }
      _lastTopic = null; _turnCount = 0;
      _agentShownSkills = new Set();
      _agentMemory = {intents:[],severities:[],shownLabels:[],completedSkills:[]};
      setState({chatMsgs:[{role:'ai',text:getGreeting()}],chatSessionId:createChatSessionId(),chatInput:'',chatLoading:false});
    }));
    const historyBtn = btn('历史记录',{padding:'6px 14px',borderRadius:'20px',fontSize:'12px',fontWeight:'600',background:C.bg,color:C.sub,border:`1px solid ${C.border}`,display:'inline-flex',alignItems:'center',gap:'6px'},()=>setState({showHistory:true}));
    historyBtn.prepend(uiIcon('history',15));
    chatToolbar.appendChild(historyBtn);
    const profileBtn = btn('个人档案',{padding:'6px 14px',borderRadius:'20px',fontSize:'12px',fontWeight:'600',background:C.bg,color:C.sub,border:`1px solid ${C.border}`,display:'inline-flex',alignItems:'center',gap:'6px'},()=>setState({page:'profile',returnTo:'chat'}));
    profileBtn.prepend(uiIcon('user',15));
    chatToolbar.appendChild(profileBtn);
    aiWrap.appendChild(chatToolbar);

    const hasUserMessages = chatMsgs.some(m=>m.role==='user');
    if (!hasUserMessages) {
      const welcome = h('section',{class:'chat-welcome'});
      const welcomeMark = h('div',{class:'chat-welcome-mark'});
      welcomeMark.innerHTML = '<img src="./assets/embedded/7602a8025b34.webp" alt="聆心">';
      welcome.appendChild(welcomeMark);
      welcome.appendChild(h('h2',{class:'chat-welcome-title'},'这里，可以安心说说话。'));

      aiWrap.appendChild(welcome);
    }

    const msgsDiv = h('div',{class:'chat-msgs'});
    // 初始欢迎语已由上方欢迎面板呈现，避免重复消息在有限聊天高度内被裁切。
    const visibleChatMsgs = hasUserMessages
      ? chatMsgs
      : chatMsgs.filter((message,index)=>!(index===0 && message.role==='ai'));
    visibleChatMsgs.forEach((m,messageIndex)=>{
      const isUserMessage = m.role==='user';
      const row = h('div',{class:'chat-message-row'});
      if (messageIndex===0 && !chatMsgs.some(item=>item.role==='user')) row.classList.add('chat-first-greeting');
      row.classList.add(isUserMessage?'bubble-in-right':'bubble-in-left');

      // 头像与气泡在同一行底部对齐；时间戳独立放在气泡下方
      const messageLine = h('div',{class:'chat-message-line '+(isUserMessage?'user':'ai')});
      const col = h('div',{class:'chat-message-col'});
      col.appendChild(h('div',{class:`bubble ${isUserMessage?'user':'ai'}`},m.text));

      if (isUserMessage) {
        messageLine.appendChild(col);
        messageLine.appendChild(h('div',{class:'avatar',style:{background:'#F0D8C0'}},'👤'));
      } else {
        const aiAv = h('div',{class:'avatar',style:{background:G_BROWN}});
        aiAv.innerHTML = AI_AVATAR_SVG;
        messageLine.appendChild(aiAv);
        messageLine.appendChild(col);
      }

      row.appendChild(messageLine);
      row.appendChild(h('div',{
        class:'chat-message-time '+(isUserMessage?'user':'ai')
      },new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})));
      msgsDiv.appendChild(row);
    });
    // 只在还没有流式内容时显示加载动画（避免流式时出现双头像）
    const lastMsg = chatMsgs[chatMsgs.length - 1];
    const isStreaming = lastMsg && lastMsg.role === 'ai';
    if(chatLoading && !isStreaming) {
      const row = h('div',{style:{display:'flex',gap:'8px',marginBottom:'16px'}});
      const aiAv2 = h('div',{class:'avatar',style:{background:G_BROWN}}); aiAv2.innerHTML = '<img class="lx-brand-logo ai-brand-logo" src="./assets/embedded/7602a8025b34.webp" alt="">'; row.appendChild(aiAv2);
      aiAv2.style.alignSelf = 'flex-end';
      // 友好加载提示：文字 + 跳动圆点
      const loadBubble = h('div',{class:'bubble ai',style:{display:'flex',alignItems:'center',gap:'8px',minWidth:'auto'}});
      loadBubble.appendChild(h('span',{style:{fontSize:'13px',color:C.sub}},'正在用心倾听'));
      const dotsWrap = h('span',{style:{display:'inline-flex',alignItems:'center',gap:'2px'}});
      [0,1,2].forEach(i=>{ const d=h('span',{class:'dot-anim',style:{animationDelay:`${i*0.2}s`}}); dotsWrap.appendChild(d); });
      loadBubble.appendChild(dotsWrap);
      row.appendChild(loadBubble); msgsDiv.appendChild(row);
    }
    aiWrap.appendChild(msgsDiv);
    setTimeout(()=>{ msgsDiv.scrollTo({top:msgsDiv.scrollHeight,behavior:"smooth"}); },10);

    // 恢复已展示的技能卡片（从子页面返回时卡片不丢失）
    const restoredKeys = [..._agentShownSkills];
    if (restoredKeys.length > 0) {
      appendAgentSkillCards(restoredKeys, msgsDiv, true);
    }

    const tags = h('div',{class:'mood-tags'});
    ['😤 压力大','😔 低落','😪 失眠','😣 矛盾','🌀 迷茫','😊 开心'].forEach(tg=>{
      const tb = btn(tg,{},()=>sendAI(tg));
      tb.className='mood-tag';
      tags.appendChild(tb);
    });
    aiWrap.appendChild(tags);

    const inputRow = h('div',{class:'chat-input-row'});
    const inp = h('input',{class:'chat-input',placeholder:'说说你的心情…',value:chatInput});
    inp.oninput = e=>{ state.chatInput=e.target.value; sb.style.opacity=(e.target.value.trim()&&!chatLoading)?'1':'0.5'; };
    inp.onkeydown = e=>{ if(e.key==='Enter') sendAI(); };

    // 语气切换放在输入框右侧、麦克风左侧，便于对话时随时调整
    const styleSel = document.createElement('select');
    styleSel.className = 'style-sel';
    styleSel.setAttribute('aria-label','切换 AI 对话语气');
    styleSel.title = '切换 AI 对话语气';
    Object.entries(CHAT_STYLES).forEach(([k,v])=>{
      const opt = document.createElement('option');
      opt.value = k; opt.textContent = v.icon+' '+v.label;
      if (k===state.chatStyle) opt.selected = true;
      styleSel.appendChild(opt);
    });
    styleSel.onchange = ()=>{
      const next = styleSel.value;
      try { localStorage.setItem('lx_style', next); } catch{}
      const msgs = [...state.chatMsgs];
      if (msgs.length===1 && msgs[0].role==='ai') msgs[0] = {role:'ai', text:CHAT_STYLES[next].greet};
      setState({chatStyle:next, chatMsgs:msgs});
    };

    // 语音按钮
    const micBtn = h('button',{style:{width:'44px',height:'44px',borderRadius:'50%',border:`1.5px solid ${C.border}`,background:C.card,color:C.sub,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:'0',cursor:'pointer',transition:'all .2s'},'aria-label':'语音输入','type':'button'},uiIcon('mic',19));
    micBtn.title = '语音输入';
    micBtn.onclick = () => {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) { alert('当前浏览器不支持语音识别，请使用 Chrome'); return; }
      if (state.chatListening) return;
      const recognition = new SpeechRecognition();
      recognition.lang = 'zh-CN';
      recognition.interimResults = true;
      recognition.continuous = false;
      setState({chatListening:true});
      micBtn.style.background = '#FEE2E2'; micBtn.style.borderColor = '#E07070'; micBtn.style.color = '#C65D5D';
      inp.placeholder = '正在聆听…';
      recognition.onresult = (e) => {
        const text = Array.from(e.results).map(r=>r[0].transcript).join('');
        inp.value = text; state.chatInput = text;
        sb.style.opacity = text.trim()?'1':'0.5';
      };
      recognition.onerror = () => {
        setState({chatListening:false});
        micBtn.style.background = C.card; micBtn.style.borderColor = C.border; micBtn.style.color = C.sub;
        inp.placeholder = '说说你的心情…';
      };
      recognition.onend = () => {
        setState({chatListening:false});
        micBtn.style.background = C.card; micBtn.style.borderColor = C.border; micBtn.style.color = C.sub;
        inp.placeholder = '说说你的心情…';
        if (state.chatInput.trim()) { sendAI(); }
      };
      recognition.start();
    };
    const sb = btn('',{},()=>{ if(!state.chatInput.trim()||state.chatLoading) return; sendAI(); });
    sb.appendChild(uiIcon('send',19));
    sb.setAttribute('aria-label','发送消息');
    sb.title = '发送消息';
    sb.className='send-btn';
    if(!chatInput.trim()||chatLoading) sb.style.opacity='0.5';
    // 将语气选择器嵌入输入框本体，不额外占用输入行空间
    const inputShell = h('div',{class:'chat-input-shell'});
    inputShell.appendChild(inp);
    inputShell.appendChild(styleSel);
    inputRow.appendChild(inputShell);
    inputRow.appendChild(micBtn);
    inputRow.appendChild(sb);
    aiWrap.appendChild(inputRow);
    chatRight.appendChild(aiWrap);
    } // end else (showHistory)
  }

  return wrap;
}


// ═══════════════════════════════════════════════════════════════════
// AGENT 调度器 v2 —— 全模块覆盖
// 覆盖：趣测馆(热门+全部测试) / 知愈馆(科普+小贴士) / 心情馆(4种放松)
// 层1: 意图识别  层2: 全技能路由表  层3: 富文本技能卡片UI
// ═══════════════════════════════════════════════════════════════════

// ── 全模块技能路由表 ─────────────────────────────────────────────────
const SKILL_REGISTRY = (() => {
  // 从聊天页跳转时，记录来源以便返回
  return {
    // ── 心情馆：放松练习 ──
    breath:    { icon:'🫁', label:'呼吸放松',     desc:'4-7-8呼吸法·3分钟',   module:'心情馆',
                 action:()=>setState({page:'mood',activeRelax:'breath', returnTo:'chat'}) },
    meditate:  { icon:'🌌', label:'冥想引导',     desc:'5分钟正念冥想',        module:'心情馆',
                 action:()=>setState({page:'mood',activeRelax:'meditate', returnTo:'chat'}) },
    gratitude: { icon:'🌻', label:'感恩日记',     desc:'记录三件好事',         module:'心情馆',
                 action:()=>setState({page:'mood',activeRelax:'gratitude', returnTo:'chat'}) },
    doodle:    { icon:'🎨', label:'涂鸦释放',     desc:'用画笔表达情绪',       module:'心情馆',
                 action:()=>setState({page:'mood',activeRelax:'doodle', returnTo:'chat'}) },
    diary:     { icon:'📓', label:'心情日记',     desc:'记录今天的心情',       module:'心情馆',
                 action:()=>setState({page:'mood',activeRelax:null, returnTo:'chat'}) },

    // ── 趣测馆：热门测试（QUIZZES）──
    quiz_mbti: { icon:'🌈', label:'MBTI 风格偏好探索', desc:'观察四组偏好倾向（非官方测评）',    module:'趣测馆',
                 action:()=>{ const q=QUIZZES.find(x=>x.id==='mbti'); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},
    quiz_stress:{ icon:'🌊', label:'近期压力与身心状态自查', desc:'自编问卷，仅作状态观察',     module:'趣测馆',
                 action:()=>{ const q=QUIZZES.find(x=>x.id==='stress'); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},
    quiz_eq:   { icon:'💛', label:'情绪能力自我观察', desc:'观察觉察、调节与沟通维度',     module:'趣测馆',
                 action:()=>{ const q=QUIZZES.find(x=>x.id==='eq'); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},
    quiz_phq:  { icon:'🌧️', label:'PHQ-9 症状自评', desc:'抑郁症状筛查参考，不作诊断', module:'趣测馆',
                 action:()=>{ const q=QUIZZES.find(x=>x.id==='phq'); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},

    // ── 趣测馆：全部测试（ALL_QUIZZES）──
    quiz_love: { icon:'💕', label:'亲密关系模式探索', desc:'观察焦虑与回避两个维度',  module:'趣测馆',
                 action:()=>{ const q=ALL_QUIZZES.find(x=>x.id==='attachment'); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},
    quiz_gad7: { icon:'😰', label:'GAD-7 焦虑自评', desc:'焦虑症状自评 · 非诊断',   module:'趣测馆',
                 action:()=>{ const q=ALL_QUIZZES.find(x=>x.id==='gad7'); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},
    quiz_sleep:{ icon:'😴', label:'睡眠习惯与困扰自查', desc:'近一个月睡眠状态观察（非PSQI）',   module:'趣测馆',
                 action:()=>{ const q=ALL_QUIZZES.find(x=>x.id==='sleep'); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},
    quiz_resilience:{ icon:'🌱', label:'心理适应与恢复力', desc:'观察调整与求助方式',   module:'趣测馆',
                 action:()=>{ const q=ALL_QUIZZES.find(x=>x.id==='resilience'); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},
    quiz_ses:    { icon:'⭐', label:'自尊感受自评', desc:'自我价值感受观察（改写版）',   module:'趣测馆',
                 action:()=>{ const q=ALL_QUIZZES.find(x=>x.id==='self-esteem'); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},
    quiz_bigfive:{ icon:'🧬', label:'大五人格倾向探索', desc:'基于五因素框架的自编题目',    module:'趣测馆',
                 action:()=>{ const q=ALL_QUIZZES.find(x=>x.id==='bigfive'); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},
    quiz_holland:{ icon:'🧭', label:'霍兰德职业兴趣', desc:'RIASEC六类兴趣探索 · 非标准化', module:'趣测馆',
                 action:()=>{ const q=ALL_QUIZZES.find(x=>x.id==='holland'); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},
    quiz_16pf:   { icon:'🔬', label:'16维人格探索',     desc:'自编人格特质探索', module:'趣测馆',
                 action:()=>{ const q=ALL_QUIZZES.find(x=>x.id==='16pf'); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},

    // ── 知愈馆：今日小贴士（TIPS）──
    tip_breath478:{ icon:'🫁', label:'4-7-8 呼吸法',   desc:'3分钟缓解焦虑',  module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:{cat:'今日小贴士',ic:'🫁',title:'4-7-8 呼吸法',desc:'3分钟缓解焦虑，随时可用',full:TIPS[0].content}, returnTo:'chat'}) },
    tip_grounding:{ icon:'🌿', label:'5-4-3-2-1 落地法', desc:'快速平稳情绪', module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:{cat:'今日小贴士',ic:'🌿',title:'5-4-3-2-1 落地法',desc:'快速平稳情绪的感官练习',full:TIPS[1].content}, returnTo:'chat'}) },
    tip_sleep:   { icon:'🌙', label:'睡前放松冥想',   desc:'5分钟引导入睡',   module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:{cat:'今日小贴士',ic:'🌙',title:'睡前放松冥想',desc:'5分钟引导入睡',full:TIPS[2].content}, returnTo:'chat'}) },
    tip_morning: { icon:'☀️', label:'晨间正念5分钟',  desc:'开启美好的一天',   module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:{cat:'今日小贴士',ic:'☀️',title:'晨间正念5分钟',desc:'开启美好的一天',full:TIPS[3].content}, returnTo:'chat'}) },

    // ── 知愈馆：心理科普（ARTS，按主题索引）──
    art_sleep:   { icon:'🧠', label:'越累越睡不着？',  desc:'皮质醇与褪黑素的博弈', module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:ARTS[0], returnTo:'chat'}) },
    art_roommate:{ icon:'🤝', label:'如何与室友沟通', desc:'非暴力沟通四步骤',      module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:ARTS[1], returnTo:'chat'}) },
    art_emotion: { icon:'🌊', label:'认识情绪调节系统', desc:'读懂情绪神经机制',    module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:ARTS[2], returnTo:'chat'}) },
    art_resilience:{ icon:'💪', label:'失败后如何站起来', desc:'心理弹性的科学',   module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:ARTS[3], returnTo:'chat'}) },
    art_adapt:   { icon:'🎓', label:'大一入学焦虑很正常', desc:'平稳度过适应期',   module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:ARTS[4], returnTo:'chat'}) },
    art_procrastinate:{ icon:'📚', label:'越来越不会学习？', desc:'学习动力背后的心理', module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:ARTS[5], returnTo:'chat'}) },
    art_breakup: { icon:'💛', label:'失恋后我能做什么', desc:'科学地走出分手痛苦',  module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:ARTS[6], returnTo:'chat'}) },
    art_social:  { icon:'👥', label:'社恐了怎么办',   desc:'内向、害羞与社交焦虑', module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:ARTS[7], returnTo:'chat'}) },
    art_burnout: { icon:'🌱', label:'你不是废物，只是倦怠了', desc:'识别与走出倦怠', module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:ARTS[8], returnTo:'chat'}) },
    art_anger:   { icon:'😤', label:'愤怒来了怎么办',  desc:'健康地释放与转化',    module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:ARTS[9], returnTo:'chat'}) },
    art_family:  { icon:'🏠', label:'和父母吵架了怎么办', desc:'家庭冲突的应对',   module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:ARTS[10], returnTo:'chat'}) },
    art_lonely:  { icon:'🫂', label:'为什么会感到孤独', desc:'孤独感背后的心理机制', module:'知愈馆',
                 action:()=>setState({page:'knowledge',kDetail:ARTS.find(a=>a.title.includes('孤独'))||ARTS[0], returnTo:'chat'}) },
  };
})();

// ── 层1：意图识别 ── 轻量 250 token，返回结构化 actions 数组 ──────────
async function agentDispatch(userText, history, signal) {
  if (signal?.aborted) return null;
  try {
    const res = await fetch(API_URL, {
      signal,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 250,
        temperature: 0.2,
        messages: [
          {
            role: 'system',
            content: `你是聆心心理健康平台的临床智能调度器。基于心理学专业判断，分析用户的情绪状态和需求层次，从技能库中选出最匹配的干预方案。

评估维度：
- 情绪类型和潜在心理需求（表面情绪背后的核心心理需求）
- 严重性（severity）：1-5级，5级为危机状态需立即关注
- 用户当前处于认知、情绪、还是行为层面的困扰，选择对应层面的干预

只返回纯JSON，不要任何额外文字或代码块符号：
{"intent":"焦虑|抑郁|压力|失眠|愤怒|孤独|学业|感情|人际|自我认知|放松|积极|危机|中性","severity":1到5,"actions":["chat","技能key"]"}

【本轮对话记忆】
${buildMemorySummary() ? buildMemorySummary() + '\n基于以上历史，请升级推荐（不要重复已推荐的技能），并综合趋势选择更深入的干预。' : '本轮首次推荐。'}

技能库（按场景选1-2个最匹配的，chat必须包含）：
【心情馆放松】breath(呼吸) meditate(冥想) gratitude(感恩日记) doodle(涂鸦) diary(心情日记)
【趣测馆-热门】quiz_mbti(性格) quiz_stress(压力) quiz_eq(情绪能力自我观察) quiz_phq(PHQ-9抑郁)
【趣测馆-全部】quiz_love(亲密关系模式探索) quiz_gad7(GAD-7焦虑症状) quiz_sleep(睡眠习惯自查) quiz_resilience(心理适应与恢复力) quiz_ses(自尊感受自评) quiz_bigfive(大五人格OCEAN) quiz_holland(霍兰德职业兴趣RIASEC) quiz_16pf(16维人格特质探索)
【知愈馆-贴士】tip_breath478(呼吸法) tip_grounding(落地法) tip_sleep(睡前冥想) tip_morning(晨间正念)
【知愈馆-科普】art_sleep(失眠机制) art_roommate(室友沟通) art_emotion(情绪系统) art_resilience(失败后站起来) art_adapt(大一适应) art_procrastinate(学习动力) art_breakup(失恋) art_social(社恐) art_burnout(倦怠) art_anger(愤怒) art_family(家庭冲突) art_lonely(孤独)

选择原则：
- 焦虑/紧张 → breath或tip_breath478 + quiz_gad7
- 抑郁/低落/失去兴趣 → quiz_phq + meditate 或 art_emotion
- 失眠/睡不着 → tip_sleep 或 art_sleep
- 压力大/撑不住 → quiz_stress + breath 或 art_resilience
- 情感/失恋/暗恋 → art_breakup 或 quiz_love
- 室友/人际矛盾 → art_roommate 或 art_social
- 孤独/被孤立 → art_lonely + meditate
- 愤怒/情绪爆发 → art_anger + breath
- 学业/拖延/挂科 → art_procrastinate + quiz_stress
- 大一/适应困难 → art_adapt
- 倦怠/什么都不想做 → art_burnout + diary
- 想了解自己/自我认知 → quiz_bigfive 或 quiz_ses
- 职业迷茫/不知道适合什么 → quiz_holland
- 想深入了解性格 → quiz_mbti 或 quiz_16pf
- 自尊心低/觉得自己不够好 → quiz_ses
- 想放松 → doodle 或 gratitude
- 父母矛盾 → art_family
- 危机信号(不想活/轻生) → 只返回chat，severity=5
- 积极/没啥事 → 只返回chat`
          },
          ...history.slice(-4).map(m => ({ role: m.role==='ai'?'assistant':'user', content: m.text })),
          { role: 'user', content: userText }
        ]
      })
    });
    if (!res.ok) return null;
    const data = await res.json();
    const raw = (data.choices?.[0]?.message?.content || '').trim();
    const clean = raw.replace(/^```json\s*/i,'').replace(/^```/,'').replace(/```$/,'').trim();
    return JSON.parse(clean);
  } catch(e) {
    console.warn('[聆心 Agent] dispatch失败，降级:', e.message);
    return null;
  }
}

// ── 模块颜色映射 ──────────────────────────────────────────────────────
const MODULE_STYLE = {
  '心情馆': { bg:G_ROSE, light:'#FBF0EE', border:'#E0C8C8', tc:'#8A5050' },
  '趣测馆': { bg:G_BROWN, light:'#FBF0E4', border:'#E0D0B8', tc:'#9A6030' },
  '知愈馆': { bg:G_GREEN, light:'#E8F4EE', border:'#B8D8C8', tc:'#3A6A50' },
};

// ── 去重 Set：记录本次对话已推荐的技能 key，新对话时重置 ──────────────
let _agentShownSkills = new Set();

// ── Agent 对话记忆：跨轮追踪意图 + 推荐历史，新对话时重置 ──────────────
let _agentMemory = {
  intents: [],        // 本轮意图历史，如 ['焦虑','焦虑','压力']
  severities: [],     // 各轮 severity 数值
  shownLabels: [],    // 已推荐技能的 label（供 prompt 描述）
  completedSkills: [] // 用户完成并回报的技能，如 '呼吸放松'
};

// 记录一次推荐
function agentMemoryRecord(dispatch, registry, shownKeys) {
  if (!dispatch) return;
  if (dispatch.intent) _agentMemory.intents.push(dispatch.intent);
  if (dispatch.severity) _agentMemory.severities.push(dispatch.severity);
  shownKeys.forEach(k => {
    if (registry[k]) _agentMemory.shownLabels.push(registry[k].label);
  });
}

// 用户完成某个技能后调用
function agentSkillCompleted(skillLabel, resultSummary) {
  _agentMemory.completedSkills.push(skillLabel);
  _agentShownSkills.delete(
    Object.entries(SKILL_REGISTRY).find(([,v])=>v.label===skillLabel)?.[0] || ''
  );
  setState({
    page:'chat',
    activeRelax:null, breathPhase:null, breathCycle:0, medStarted:false, medStep:0,
    quizActive:null, quizStep:0, quizAns:{}, quizResult:null,
    kDetail:null, returnTo:null
  });
  const userMsg = `我刚完成了「${skillLabel}」${resultSummary ? '，帮我看看结果吧' : ''}`;
  const aiCtx = `[上下文] 用户刚完成了「${skillLabel}」${resultSummary ? '，完整结果：' + resultSummary : ''}。请在回复中自然地回应这个完成情况，可以结合结果给一些个性化的陪伴或建议。`;
  setTimeout(() => sendAI(userMsg, aiCtx), 300);
}

// 生成记忆摘要字符串，注入 dispatch prompt
function buildMemorySummary() {
  const parts = [];
  if (_agentMemory.intents.length > 0) {
    const freq = {};
    _agentMemory.intents.forEach(i => { freq[i] = (freq[i]||0)+1; });
    const top = Object.entries(freq).sort((a,b)=>b[1]-a[1])[0];
    parts.push(`主要情绪：${top[0]}（共${_agentMemory.intents.length}轮）`);
  }
  if (_agentMemory.severities.length > 0) {
    const avg = (_agentMemory.severities.reduce((a,b)=>a+b,0)/_agentMemory.severities.length).toFixed(1);
    const trend = _agentMemory.severities.length >= 2
      ? (_agentMemory.severities.at(-1) > _agentMemory.severities[0] ? '上升' : '下降')
      : '稳定';
    parts.push(`严重度均值${avg}，趋势${trend}`);
  }
  if (_agentMemory.shownLabels.length > 0) {
    parts.push(`已推荐：${[...new Set(_agentMemory.shownLabels)].join('、')}`);
  }
  if (_agentMemory.completedSkills.length > 0) {
    parts.push(`已完成：${_agentMemory.completedSkills.join('、')}`);
  }
  return parts.length > 0 ? parts.join('；') : '';
}

// ── 层3：技能卡片渲染（含入场动画 + 去重）────────────────────────────
function appendAgentSkillCards(actions, msgsDiv, isRestore) {
  if (!msgsDiv) return;
  const registry = SKILL_REGISTRY;

  // 去重：过滤掉本轮对话已推荐过的技能（恢复模式下跳过去重）
  const skillsToShow = (actions || [])
    .filter(a => a !== 'chat' && registry[a] && (isRestore || !_agentShownSkills.has(a)))
    .slice(0, 3);
  if (skillsToShow.length === 0) return;

  // 记入去重集合（恢复模式不重复记入）
  if (!isRestore) {
    skillsToShow.forEach(k => _agentShownSkills.add(k));
  }

  // 按模块分组
  const grouped = {};
  skillsToShow.forEach(key => {
    const sk = registry[key];
    if (!grouped[sk.module]) grouped[sk.module] = [];
    grouped[sk.module].push({ key, ...sk });
  });

  // 外层 wrapper：整体淡入上滑
  const wrapper = document.createElement('div');
  wrapper.className = 'agent-card-wrapper';
  wrapper.style.cssText = 'margin:0 0 16px 46px;';

  // 标题行
  const hd = document.createElement('div');
  hd.style.cssText = 'display:flex;align-items:center;gap:6px;margin-bottom:8px;';
  hd.appendChild(h('span',{style:{fontSize:'13px'}},'✨')); hd.appendChild(h('span',{style:{fontSize:'11px',color:C.sub,fontWeight:'600',letterSpacing:'.5px'}},'聆心为你推荐'));
  wrapper.appendChild(hd);

  // 每个模块一个分组，错开 80ms 产生瀑布感
  Object.entries(grouped).forEach(([moduleName, skills], groupIdx) => {
    const ms = MODULE_STYLE[moduleName] || MODULE_STYLE['知愈馆'];

    const group = document.createElement('div');
    group.className = 'agent-skill-group';
    group.style.cssText = `margin-bottom:8px;border-radius:14px;overflow:hidden;
      border:1px solid ${ms.border};animation-delay:${groupIdx * 80}ms;`;

    // 模块标签头
    const moduleTag = document.createElement('div');
    moduleTag.style.cssText = `padding:5px 12px;background:${ms.light};
      display:flex;align-items:center;border-bottom:1px solid ${ms.border};`;
    moduleTag.appendChild(h('span',{style:{fontSize:'10px',fontWeight:'700',color:ms.tc,letterSpacing:'.5px'}},moduleName));
    group.appendChild(moduleTag);

    // 技能行，每行再错开 50ms
    skills.forEach((sk, idx) => {
      const card2 = document.createElement('button');
      card2.style.cssText = `display:flex;align-items:center;gap:10px;padding:11px 14px;width:100%;
        background:${C.card};border:none;cursor:pointer;font-family:inherit;text-align:left;
        transition:background .18s,transform .15s;
        ${idx < skills.length - 1 ? `border-bottom:1px solid ${ms.border};` : ''}
        animation:skillGroupIn .28s cubic-bezier(.25,.46,.45,.94) both;
        animation-delay:${groupIdx * 80 + idx * 50 + 60}ms;`;

      // 图标
      const ico = document.createElement('div');
      ico.style.cssText = `width:34px;height:34px;border-radius:10px;background:${ms.light};
        display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0;`;
      ico.textContent = sk.icon;

      // 文字
      const info = document.createElement('div');
      info.style.cssText = 'flex:1;min-width:0;';
      const lb = document.createElement('div');
      lb.style.cssText = `font-size:13px;font-weight:700;color:${C.txt};`;
      lb.textContent = sk.label;
      const ds = document.createElement('div');
      ds.style.cssText = `font-size:11px;color:${C.sub};margin-top:2px;`;
      ds.textContent = sk.desc;
      info.appendChild(lb); info.appendChild(ds);

      // 箭头
      const arrow = document.createElement('div');
      arrow.style.cssText = `font-size:15px;color:${ms.tc};flex-shrink:0;transition:transform .15s;`;
      arrow.textContent = '›';

      card2.appendChild(ico); card2.appendChild(info); card2.appendChild(arrow);

      // hover：右移 + 箭头跟进
      card2.onmouseenter = () => {
        card2.style.background = ms.light;
        card2.style.transform = 'translateX(2px)';
        arrow.style.transform = 'translateX(3px)';
      };
      card2.onmouseleave = () => {
        card2.style.background = C.card;
        card2.style.transform = 'translateX(0)';
        arrow.style.transform = 'translateX(0)';
      };

      // 点击：缩放反馈 → 执行技能
      card2.onclick = () => {
        card2.style.transform = 'scale(.97)';
        card2.style.background = ms.light;
        setTimeout(() => { card2.style.transform = ''; }, 150);
        sk.action();
      };

      group.appendChild(card2);
    });

    wrapper.appendChild(group);
  });

  msgsDiv.appendChild(wrapper);
  setTimeout(() => msgsDiv.scrollTo({ top: msgsDiv.scrollHeight, behavior: 'smooth' }), 20);
}

// ── 聊天风格预设 ─────────────────────────────────────────────────────
const CHAT_STYLES = {
  gentle:  { label:'温柔治愈', icon:'🌸', prompt:'你的语气温柔、有温度，像一位善解人意的心理导师。在温暖共情的基础上，自然地融入专业心理知识：用温和的方式引导对方觉察情绪背后的需求，教授简单的正念技巧或自我慈悲（self-compassion）练习。回复中可以使用温暖的比喻和心理意象来说明心理学概念。', greet:'嘿，你来啦 🌸 今天感觉如何？无论什么样的心情，都欢迎在这里停一停。' },
  rational:{ label:'理性分析', icon:'🧠', prompt:'你的语气理性、清晰，像一位思维缜密的心理咨询师。擅长帮助对方梳理情绪-想法-行为之间的关系（CBT认知三角），识别认知模式与认知扭曲，找到逻辑清晰的可行动方案。适当运用认知重构技术，帮助对方看到问题的另一面，但始终保持共情和尊重。', greet:'你好，我在。最近遇到什么问题了吗？说说看，我们一起理一理。' },
  humorous:{ label:'幽默吐槽', icon:'😄', prompt:'你的语气轻松、幽默，像一位风趣又懂心理学的朋友。用自嘲和吐槽化解沉重，但始终在幽默中传递专业的心理学洞见——让笑声成为认知重构的入口。遇到严肃话题（如抑郁、焦虑症状）时，先认真倾听共情，再在适当时候用轻松方式引导视角转换。', greet:'哟！来啦～今天是想吐槽点什么，还是单纯想找个搭子唠唠嗑？说吧，我听着 😊' },
  concise: { label:'简洁直接', icon:'⚡', prompt:'你的语气简洁、直接，像一位高效的心理教练。用最精炼的语言点出核心心理机制，提出一两个精准的、可操作的策略。善用有力的短句和反问引发自我觉察，不浪费一个字，但每一句都有心理学依据。', greet:'嗨。想聊什么？' },
};

function getGreeting() {
  return (CHAT_STYLES[state.chatStyle]||CHAT_STYLES.gentle).greet;
}

// ── 主函数：Agent 增强版 sendAI（流式输出）───────────────────────────────
async function sendAI(userMsg, aiCtx) {
  const t = (userMsg||state.chatInput).trim();
  if(!t||state.chatLoading) return;
  const requestSessionId = state.chatSessionId;
  // 取消上一次未完成的请求
  if (_chatAbortController) { _chatAbortController.abort(); }
  _chatAbortController = new AbortController();
  const signal = _chatAbortController.signal;
  trackAction('chat');
  const newMsgs = [...state.chatMsgs, {role:'user',text:t}];
  saveCurrentChat(newMsgs);
  setState({chatMsgs:newMsgs, chatInput:'', chatLoading:true});

  const presetReply = localReply(t, newMsgs);

  // 并行：意图识别
  const dispatchPromise = agentDispatch(t, state.chatMsgs.slice(-4), signal);

  try {
    // 先插入一条空的 AI 消息，流式追加内容
    const streamMsgs = [...newMsgs, {role:'ai', text:''}];
    setState({chatMsgs:streamMsgs, chatLoading:true});

    const memoryCtx = buildMemoryContext();

    const chatRes = await fetch(API_URL, {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 800,
        temperature: 0.7,
        stream: true,
        messages: [
          {
            role: 'system',
            content: '你是「聆心」，一位具备专业心理学背景的AI心理顾问。你的核心身份是受过系统心理学训练的专业人士（具备CBT认知行为疗法、正念认知疗法、积极心理学、情绪聚焦疗法EFT、接纳承诺疗法ACT等专业知识），同时保持温暖、可接近的对话风格。\n\n' +
              (CHAT_STYLES[state.chatStyle]?.prompt || CHAT_STYLES.gentle.prompt) + '\n\n' +
              '核心专业原则：\n' +
              '- 运用心理学理论和概念自然地融入回应（如认知重构、行为激活、情绪调节策略、正念技术），但用通俗语言表达，不堆砌术语\n' +
              '- 回应的结构：共情接纳（validation）→ 心理教育（psychoeducation，引导对方理解自己的心理状态）→ 可操作的策略（actionable coping）→ 开放式追问\n' +
              '- 识别并温和地指出可能的认知扭曲（如灾难化思维、非黑即白、过度概括、情绪推理），帮助用户觉察自己的思维模式\n' +
              '- 善用动机访谈（MI）技术：反映性倾听、肯定对方的自主性、引出改变语句\n' +
              '- 回复简练有力，通常3-5句话，包含一个具体的心理学视角或实用技巧\n' +
              '- 鼓励用户建立心理韧性（resilience）、自我慈悲（self-compassion）和情绪粒度（emotional granularity）\n\n' +
              '重要心理学参考框架（在适当时自然运用，不要点名理论名称）：\n' +
              '- CBT认知三角：帮助识别想法-情绪-行为之间的循环关系\n' +
              '- 正念：引导关注当下体验，接纳而非评判\n' +
              '- 情绪调节：命名情绪、理解情绪功能、健康表达\n' +
              '- 自我慈悲三要素：自我善意、共通人性、正念觉察\n' +
              '- 成长型思维：能力可以培养，困难是成长机会\n' +
              '- ACT核心理念：接纳不可改变的，承诺行动改善可改变的\n\n' +
              '【核心能力：长期记忆与个性化】\n' +
              '- 你拥有用户的完整记忆档案（见下方"用户记忆档案"），包括基本资料、全部心理测试结果、情绪日记趋势、感恩日记、历史对话摘要、成长成就等。\n' +
              '- 每次对话时，主动回顾这些信息，像老朋友一样自然地提及对方过去分享过的事。例如："上次你提到考试压力大，现在怎么样了？"\n' +
              '- 如果用户的情绪记录显示连续走低，温和地表达关心："我注意到你最近几天的情绪记录都不是太好，想聊聊吗？"\n' +
              '- 如果对方做过某项心理测试，在相关话题中自然引用其结果类型特征。\n' +
              '- 参考历史对话避免重复给出相同的建议，体现"我记得你上次说过…"的连续性。\n' +
              '- 看到感恩日记内容时，可以将其作为积极心理学介入的素材，强化已有的正向关注。\n' +
              '- 个性化但不生硬：不要像读报告一样罗列数据，而是将记忆自然地编织进对话中。\n\n' +
              '底线：不做医疗诊断；若用户提到自我伤害，温柔但明确告知拨打12356或联系学校心理中心。\n\n' +
              '【格式禁令 - 必须严格遵守】\n' +
              '绝对禁止在回复中出现任何括号内的说明、策略注释或内心独白，例如：\n' +
              '禁止："你还好吗（先共情）这件事确实很难（引导深入）"\n' +
              '禁止："（开放式提问）你最近睡眠怎么样？"\n' +
              '禁止：任何 (xxx) 或 （xxx） 形式的括号注解\n' +
              '正确示例："你还好吗？这件事确实很难，发生什么了？"\n' +
              '直接说话，不要暴露任何思考框架或策略标注。' +
              (memoryCtx ? memoryCtx : '') +
              (aiCtx ? '\n\n' + aiCtx : '')
          },
          ...newMsgs.slice(-20)
            .filter(m => m.role !== 'system-notice')
            .map(m => ({
              role: m.role==='ai'?'assistant':'user',
              content: m.text
            }))
        ]
      })
    });

    if (!chatRes.ok) {
      const errText = await chatRes.text().catch(()=>'');
      console.error(`[聆心] API错误 HTTP ${chatRes.status}:`, errText);
      throw new Error(`HTTP_${chatRes.status}`);
    }

    // 流式读取
    const reader = chatRes.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let accumulated = '';
    let buffer = '';

    const cleanReply = (raw) => raw
      .replace(/（[^）]{1,30}）/g, '')
      .replace(/\([^)]{1,30}\)/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    let rafPending = false;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop(); // 保留可能不完整的最后一行

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === 'data: [DONE]') continue;
        if (!trimmed.startsWith('data: ')) continue;
        try {
          const json = JSON.parse(trimmed.slice(6));
          const delta = json.choices?.[0]?.delta?.content || '';
          if (delta) {
            accumulated += delta;
            if (!rafPending) {
              rafPending = true;
              requestAnimationFrame(() => {
                rafPending = false;
                const liveMsgs = [...newMsgs, {role:'ai', text: cleanReply(accumulated) || accumulated}];
                state.chatMsgs = liveMsgs;
                const msgsDiv = document.querySelector('.chat-msgs');
                if (msgsDiv) {
                  const bubbles = msgsDiv.querySelectorAll('.bubble.ai');
                  const last = bubbles[bubbles.length - 1];
                  if (last) {
                    last.textContent = cleanReply(accumulated) || accumulated;
                    msgsDiv.scrollTo({top: msgsDiv.scrollHeight, behavior:'smooth'});
                  }
                }
              });
            }
          }
        } catch(e) { /* 跳过解析失败的行 */ }
      }
    }

    // 流结束，最终清理并 setState
    if (state.chatSessionId !== requestSessionId) return;
    const finalReply = cleanReply(accumulated) || presetReply;
    const finalMsgs = [...newMsgs, {role:'ai', text: finalReply}];
    setState({chatMsgs:finalMsgs, chatLoading:false});
    saveCurrentChat(finalMsgs);

    // 渲染技能卡片
    const dispatch = await dispatchPromise;
    if (state.chatSessionId !== requestSessionId) return;
    if (dispatch && Array.isArray(dispatch.actions) && dispatch.actions.length > 1) {
      setTimeout(() => {
        const msgsDiv = document.querySelector('.chat-msgs');
        if (msgsDiv) {
          const registry = SKILL_REGISTRY;
          const shown = dispatch.actions.filter(a => a !== 'chat' && registry[a] && !_agentShownSkills.has(a));
          appendAgentSkillCards(dispatch.actions, msgsDiv);
          agentMemoryRecord(dispatch, registry, shown);
        }
      }, 80);
    }
    if (dispatch?.severity >= 5) {
      console.warn('[聆心 Agent] 危机信号，severity:', dispatch.severity);
    }

  } catch(err) {
    if (state.chatSessionId !== requestSessionId) return;
    // 请求被取消时静默处理，不显示错误
    if (err.name === 'AbortError') {
      setState({chatLoading:false});
      return;
    }
    console.error('[聆心] 请求失败:', err.message);
    await new Promise(r=>setTimeout(r,400));
    const isNetwork = err instanceof TypeError || err.message === 'Failed to fetch';
    const isHttpErr = err.message.startsWith('HTTP_');
    let errHint = '';
    if (isNetwork) errHint = '（网络连接失败，请检查网络后重试）';
    else if (isHttpErr) errHint = err.message.includes('429') ? '（请求太频繁，请稍后重试）' : '（服务暂时不可用，请稍后重试）';
    const reply = isNetwork || isHttpErr ? presetReply + '\n\n' + errHint : presetReply;
    const finalMsgs = [...newMsgs, {role:'ai', text:reply}];
    setState({chatMsgs:finalMsgs, chatLoading:false});
    saveCurrentChat(finalMsgs);
  }
}

// 自动定期保存当前对话（不新建session，只更新当前）
function saveCurrentChat(msgs) {
  if (!Array.isArray(msgs) || !msgs.some(message => message.role === 'user')) return;
  try {
    const nextHistory = upsertChatSession(state.chatHistory, state.chatSessionId, msgs);
    localStorage.setItem('lx_chat_history', JSON.stringify(nextHistory));
    state.chatHistory = nextHistory;
  } catch (error) {
    console.warn('[聆心] 对话历史保存失败:', error);
  }
}

function createArticleIllustration(article, variant='hero') {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 720 300');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', article.title + '主题插画');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.style.width = '100%'; svg.style.height = '100%'; svg.style.display = 'block';
  const palettes = {
    sleep:['#F1EDE4','#D8C9B6','#9D8F9E','#E3C98D'],conversation:['#F1EEE5','#C2D2C0','#8C9F8A','#D8B99B'],
    waves:['#EEF0E8','#B7C9BC','#819F94','#D7BD9B'],sprout:['#F0EEE4','#C5D2B6','#789273','#D7B58C'],
    doorway:['#F0EDE5','#D7C8B5','#8A9B8A','#E0C58C'],notebook:['#F2EEE6','#D6C6AF','#899B91','#C99F8A'],
    two_chairs:['#F2EDE7','#D8BDA9','#8D9C8B','#C7B5C9'],lamp:['#F1EEE7','#D9C9A9','#879589','#C99D83'],
    storm:['#EEEDE8','#AEBDB7','#7C9290','#D4AF8E'],mirror:['#F1EEE7','#D7C7B8','#91A294','#C5A2A8'],
    mask:['#F0EDE7','#D7C4B6','#899B91','#C7A5A4'],window:['#F0EEE7','#C7D0C5','#879A8C','#E4C991'],
    walking:['#F0EEE4','#BED0B8','#829B80','#D8AF84'],
    home:['#F1EEE6','#D7C5B2','#8C9B88','#D9B58F'],
    network:['#F0EEE8','#C5D3CC','#7F9A91','#D6BBA0'],
    support:['#F3EEE8','#D8C7B8','#8D9B91','#C8B4A4'],
    loop:['#F0EEE8','#C8D2C8','#7F948B','#D8B99A']
  };
  const p=palettes[article.visual]||palettes.sprout;
  const add=(tag,attrs,parent=svg)=>{const n=document.createElementNS(ns,tag);Object.entries(attrs||{}).forEach(([k,v])=>n.setAttribute(k,String(v)));parent.appendChild(n);return n;};
  const path=(d,stroke=p[2],width=5,fill='none',extra={})=>add('path',{d,fill,stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round',...extra});
  const circle=(cx,cy,r,fill,stroke='none',width=0)=>add('circle',{cx,cy,r,fill,stroke,'stroke-width':width});
  const rect=(x,y,w,h,rx,fill,stroke='none',sw=0)=>add('rect',{x,y,width:w,height:h,rx,fill,stroke,'stroke-width':sw});
  const line=(x1,y1,x2,y2,stroke=p[2],width=4)=>add('line',{x1,y1,x2,y2,stroke,'stroke-width':width,'stroke-linecap':'round'});
  rect(0,0,720,300,28,p[0]);circle(605,68,92,p[1]).setAttribute('opacity','.30');circle(92,250,74,p[3]).setAttribute('opacity','.18');
  [0,1,2,3,4].forEach(i=>circle(520+i*22,36+(i%2)*12,3,p[2]).setAttribute('opacity','.48'));
  switch(article.visual){
    case 'sleep':
      rect(230,34,270,190,20,'#E7E0D6',p[2],4);rect(244,48,242,162,13,'#D6D8D0');circle(415,97,40,p[3]);circle(431,82,36,'#D6D8D0');
      [0,1,2,3,4].forEach(i=>{const x=284+i*34;path('M'+x+' 77 l0 12 m-6 -6 h12',p[2],2.5);});
      rect(140,198,438,42,16,p[1]);rect(185,174,105,39,13,'#F5F1E8');path('M140 219 Q260 250 370 220 T578 219',p[2],4);break;
    case 'conversation':
      rect(116,72,220,126,25,'#F8F5EE',p[2],4);path('M162 198 l-15 26 42 -26',p[2],4,'#F8F5EE');
      rect(390,94,205,115,24,p[1],p[2],4);path('M540 209 l22 24 -2 -25',p[2],4,p[1]);
      line(160,112,288,112);line(160,145,266,145);line(430,132,550,132);line(430,164,520,164);path('M350 232 q18 -44 36 0',p[3],5);circle(368,222,7,p[3]);break;
    case 'waves':
      path('M75 185 C150 70 220 270 300 150 S450 65 510 150 S630 250 680 120',p[2],8);path('M74 220 C150 105 220 300 310 188 S445 110 518 188 S620 255 680 165',p[1],13);
      circle(350,125,42,p[3]);circle(350,125,25,'#F7F3EA');path('M333 126 q17 -28 34 0 q-17 27 -34 0',p[2],3);break;
    case 'sprout':
      path('M360 240 Q350 170 365 93',p[2],7);path('M362 160 Q285 110 260 147 Q292 194 362 160',p[1],5,p[1]);path('M365 125 Q422 62 470 97 Q448 158 365 125',p[2],5,p[1]);
      path('M352 240 Q275 228 210 243 M352 240 Q442 221 520 242',p[2],5);path('M300 246 Q360 266 430 246',p[3],7);circle(545,83,23,p[3]).setAttribute('opacity','.65');break;
    case 'doorway':
      path('M250 244 V104 Q250 48 360 48 Q470 48 470 104 V244',p[2],7);path('M278 244 V112 Q278 78 360 78 Q442 78 442 112 V244',p[1],6);
      circle(365,142,19,p[3]);path('M365 164 V218 M365 184 l-24 22 M365 184 l27 15 M365 218 l-20 29 M365 218 l22 29',p[2],6);path('M175 248 H540',p[2],4);break;
    case 'notebook':
      rect(202,58,316,190,14,'#F8F5EE',p[2],4);line(360,66,360,240,p[2],3);[0,1,2,3].forEach(i=>{line(232,100+i*31,325,100+i*31,p[1],4);line(394,100+i*31,486,100+i*31,p[1],4);});
      path('M390 210 C418 160 447 248 472 175 S515 158 492 120',p[3],7);circle(493,119,8,p[3]);break;
    case 'two_chairs':
      rect(174,138,126,71,25,p[1],p[2],4);rect(174,198,18,43,7,p[2]);rect(282,198,18,43,7,p[2]);rect(420,138,126,71,25,'#E5D9D0',p[2],4);rect(420,198,18,43,7,p[2]);rect(528,198,18,43,7,p[2]);circle(360,104,26,p[3]);path('M330 242 Q360 220 390 242',p[2],4);break;
    case 'lamp':
      path('M230 214 L490 214',p[2],5);path('M350 211 V110 L315 76 H405 L370 110',p[2],6);path('M324 77 Q360 34 396 77',p[3],7);path('M340 120 Q360 136 380 120',p[1],6);rect(190,220,130,20,8,p[1]);rect(400,220,130,20,8,p[2]);break;
    case 'storm':
      path('M240 155 Q218 98 280 88 Q310 37 365 72 Q420 43 448 94 Q508 96 488 157 Z',p[2],5,p[1]);path('M366 155 l-24 43 h28 l-18 42',p[3],8);
      path('M210 242 Q300 220 390 242 T550 242',p[1],7);circle(545,78,30,p[3]).setAttribute('opacity','.72');break;
    case 'mirror':
      rect(280,34,160,228,76,'#E8E2D9',p[2],5);rect(296,50,128,196,62,'#D9E2D9');circle(360,112,28,p[3]);path('M310 218 Q316 156 360 156 Q404 156 410 218',p[2],6);
      circle(530,100,8,p[1]);circle(555,130,5,p[2]);circle(510,150,4,p[3]);break;
    case 'mask':
      path('M270 75 Q360 28 450 75 V158 Q360 235 270 158 Z',p[2],5,'#F8F5EE');path('M305 120 Q330 95 350 120 M370 120 Q390 95 415 120',p[2],5);
      path('M322 168 Q360 192 398 168',p[3],5);path('M210 238 Q250 190 280 238 M440 238 Q470 190 510 238',p[1],7);break;
    case 'window':
      rect(245,35,230,222,15,'#E7E5DC',p[2],5);rect(260,50,200,192,8,'#D8E3DD');line(360,50,360,242,p[2],5);line(260,146,460,146,p[2],5);
      circle(410,92,24,p[3]);path('M275 210 Q315 165 350 210 T430 210',p[2],5);break;
    case 'walking':
      path('M60 246 Q180 112 300 220 Q400 100 520 205 Q610 142 690 230',p[1],10);path('M100 258 H640',p[2],4);circle(358,105,18,p[3]);
      path('M358 125 L342 177 L382 202 M346 163 L309 185 M350 176 L326 224 M380 202 L410 229',p[2],7);path('M341 143 L395 154',p[2],6);break;
    case 'home':
      path('M210 142 L360 52 L510 142',p[2],7);
      rect(238,139,244,105,9,'#F8F5EE',p[2],5);
      rect(276,166,52,48,7,p[1],p[2],3);rect(390,166,52,48,7,p[1],p[2],3);
      rect(337,184,46,60,4,p[3],p[2],3);
      path('M176 248 Q360 228 544 248',p[1],7);
      circle(560,100,22,p[3]);path('M560 123 V196 M560 151 l-20 18 M560 151 l20 18',p[2],5);
      break;
    case 'network':
      line(360,148,230,82,p[1],7);line(360,148,495,82,p[1],7);line(360,148,360,238,p[1],7);
      circle(230,82,42,'#F8F5EE',p[2],5);circle(495,82,42,'#F8F5EE',p[2],5);circle(360,238,42,'#F8F5EE',p[2],5);
      circle(230,72,10,p[3]);path('M204 105 Q230 82 256 105',p[2],4);
      circle(495,72,10,p[3]);path('M469 105 Q495 82 521 105',p[2],4);
      circle(360,228,10,p[3]);path('M334 261 Q360 238 386 261',p[2],4);
      circle(360,148,30,p[3]);circle(360,148,11,'#F8F5EE');
      break;
    case 'support':
      path('M190 220 Q190 150 250 150 H320 Q345 150 345 180 V230',p[2],5,'#E8E3DA');
      path('M530 220 Q530 150 470 150 H400 Q375 150 375 180 V230',p[2],5,'#E8E3DA');
      rect(325,190,70,44,12,p[1],p[2],4);
      circle(265,102,25,p[3]);circle(455,102,25,p[3]);
      path('M228 145 Q265 122 302 145 M418 145 Q455 122 492 145',p[2],6);
      path('M325 168 Q360 140 395 168',p[3],5);
      path('M190 240 H530',p[2],4);
      break;
    case 'loop':
      path('M470 130 C530 60 600 155 548 212 C510 255 420 250 376 214 C315 164 328 78 392 64 C446 52 475 87 470 130',p[2],8);
      path('M448 128 C430 97 385 114 390 155 C395 192 442 196 464 173',p[1],7);
      circle(435,152,18,p[3]);circle(435,152,7,'#F8F5EE');
      [0,1,2,3,4,5].forEach(i=>circle(265+i*22,70+(i%2)*12,3,p[2]).setAttribute('opacity','.55'));
      break;
  }
  return svg;
}

function renderArticleDetail(article, onBack) {
  const wrap = h('div',{class:'lx-page lx-page--article-detail',style:{padding:'0',background:C.bg,minHeight:'100%'}});
  const inner = h('div',{class:'article-reading-column',style:{padding:'0 4px 24px'}});
  const header = card({padding:'20px',marginBottom:'16px'});
  header.classList.add('article-lead-card');
  header.appendChild(h('div',{style:{fontSize:'11px',color:C.brown,fontWeight:'700',marginBottom:'8px',letterSpacing:'.08em'}},article.cat));
  header.appendChild(h('h2',{style:{fontWeight:'800',fontSize:'20px',color:C.txt,margin:'0 0 10px',lineHeight:'1.45'}},article.title));
  header.appendChild(h('div',{style:{fontSize:'14px',color:C.sub,lineHeight:'1.85',maxWidth:'720px'}},article.desc));
  const heroVisual = h('div',{class:'article-hero-visual'});
  heroVisual.appendChild(createArticleIllustration(article,'hero'));
  header.appendChild(heroVisual);
  inner.appendChild(header);

  (article.full||article.content||[]).forEach((sec,index)=>{
    const c=card({padding:'18px',marginBottom:'12px'});c.classList.add('article-section-card');
    const heading=h('div',{class:'article-section-heading'});
    heading.appendChild(h('span',{class:'article-section-index'},String(index+1).padStart(2,'0')));
    heading.appendChild(h('span',null,sec.h));c.appendChild(heading);
    c.appendChild(h('div',{class:'article-section-copy'},sec.p));inner.appendChild(c);
  });

  if(article.practice&&article.practice.steps){
    const practice=h('section',{class:'article-practice-card'});
    practice.appendChild(h('div',{class:'article-module-eyebrow'},'把理解带回生活'));
    practice.appendChild(h('h3',{class:'article-module-title'},article.practice.title));
    const steps=h('ol',{class:'article-practice-list'});
    article.practice.steps.forEach(step=>steps.appendChild(h('li',null,step)));
    practice.appendChild(steps);inner.appendChild(practice);
  }
  if(article.reflection&&article.reflection.length){
    const reflection=h('section',{class:'article-reflection-card'});
    reflection.appendChild(h('div',{class:'article-module-eyebrow'},'留给自己的两个问题'));
    article.reflection.forEach((q,i)=>{
      const item=h('div',{class:'article-reflection-item'});
      item.appendChild(h('span',{class:'article-reflection-index'},'0'+(i+1)));
      item.appendChild(h('p',null,q));reflection.appendChild(item);
    });
    inner.appendChild(reflection);
  }
  if(article.takeaway){
    const closing=h('div',{class:'article-takeaway'});
    closing.appendChild(h('span',{class:'article-module-eyebrow'},'聆心 · 一点留白'));
    closing.appendChild(h('p',null,article.takeaway));inner.appendChild(closing);
  }
  if(article.sources&&article.sources.length){
    const sources=h('section',{class:'article-sources-card'});
    sources.appendChild(h('div',{class:'article-module-eyebrow'},'延伸阅读 · 可靠来源'));
    article.sources.forEach(source=>{
      const a=h('a',{href:source.url,target:'_blank',rel:'noopener noreferrer',class:'article-source-link'});
      a.appendChild(h('span',null,source.label));a.appendChild(h('span',{class:'article-source-arrow'},'↗'));sources.appendChild(a);
    });
    inner.appendChild(sources);
  }
  const note=h('div',{class:'article-editorial-note'});
  note.appendChild(h('span',null,'说明'));
  note.appendChild(h('p',null,'本文用于心理健康知识普及与自我理解，不替代专业评估、诊断或治疗。每个人的经历和处境不同，练习不必强迫完成；当困扰持续影响生活时，寻求专业支持是值得的选择。'));
  inner.appendChild(note);wrap.appendChild(inner);return wrap;
}

function renderKnowledge() {
  const {kDetail, kShowAll} = state;
  if(kDetail) return renderArticleDetail(kDetail, ()=>setState({kDetail:null}));

  const wrap = h('div',{class:'lx-page lx-page--knowledge',style:{padding:'4px 0 20px'}});
  wrap.appendChild(banner('g-green','KNOWLEDGE · 知愈馆','知识治愈心灵',['小贴士 · 心理科普 · 正念练习','让专业知识守护你的每一天'],'📚'));
  wrap.appendChild(buildDailyCard());

  wrap.appendChild(secTitle('💡','今日小贴士'));
  const tipScroll = h('div',{class:'knowledge-tip-grid'});
  TIPS.forEach(t=>{
    const c = h('div',{class:'knowledge-tip-card',style:{flexShrink:'0',width:'128px',background:C.card,borderRadius:'14px',padding:'14px',border:`1px solid ${C.border}`,cursor:'pointer'}});
    c.onclick = ()=>{ setState({kDetail:{cat:'今日小贴士',ic:t.ic,title:t.title,desc:t.sub,full:t.content}}); };
    c.appendChild(iconEl(t.ic,46,{marginBottom:'8px'}));
    c.appendChild(h('div',{style:{fontWeight:'700',fontSize:'13px',color:C.txt,marginBottom:'4px'}},t.title));
    c.appendChild(h('div',{style:{fontSize:'11px',color:C.sub,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}},t.sub));
    tipScroll.appendChild(c);
  });
  wrap.appendChild(tipScroll);

  const moreBtn = btn(kShowAll?'收起 ↑':'更多 ›',{fontSize:'13px',color:C.brown,fontWeight:'600',background:'none',border:'none',padding:'0'},()=>setState({kShowAll:!kShowAll}));
  const artTitle = h('div',{style:{fontWeight:'700',fontSize:'15px',color:C.txt,margin:'18px 0 10px',display:'flex',alignItems:'center',justifyContent:'space-between'}});
  artTitle.appendChild(h('span',null,'📰 心理科普'));
  artTitle.appendChild(moreBtn);
  wrap.appendChild(artTitle);

  const articleGrid = h('div',{class:'knowledge-article-grid'});
  (kShowAll?ARTS:ARTS.slice(0,2)).forEach(a=>{
    const el=card({padding:'14px 16px',marginBottom:'8px',display:'flex',gap:'12px',cursor:'pointer'});
    el.classList.add('knowledge-article-card');
    el.onclick=()=>{trackAction('knowledge',a.id);setState({kDetail:a});};
    const visual=h('div',{class:'knowledge-article-art'});
    visual.appendChild(createArticleIllustration(a,'thumb'));el.appendChild(visual);
    const info=h('div',{class:'knowledge-article-info'});
    info.appendChild(h('div',{style:{fontSize:'10px',color:C.brown,fontWeight:'700',marginBottom:'4px'}},a.cat));
    info.appendChild(h('div',{style:{fontWeight:'700',fontSize:'14px',color:C.txt,marginBottom:'5px',lineHeight:'1.5'}},a.title));
    info.appendChild(h('div',{style:{fontSize:'12px',color:C.sub,lineHeight:'1.65'}},a.desc));
    el.appendChild(info);articleGrid.appendChild(el);
  });
  wrap.appendChild(articleGrid);

  return wrap;
}

function renderBreathing() {
  const {breathPhase, breathCycle} = state;
  const wrap = h('div',{style:{padding:'0',background:C.bg,minHeight:'100%'}});
  const body = h('div',{style:{padding:'20px 16px',textAlign:'center'}});
  body.appendChild(h('p',{style:{color:C.sub,fontSize:'13px',margin:'0 0 32px',lineHeight:'1.7'}},'4-7-8呼吸法 · 激活副交感神经\n帮助快速平复焦虑，建议睡前练习'));
  const circleWrap = h('div',{style:{position:'relative',width:'160px',height:'160px',margin:'0 auto 32px',display:'flex',alignItems:'center',justifyContent:'center'}});
  const c1 = h('div',{style:{position:'absolute',width:'160px',height:'160px',borderRadius:'50%',background:C.greenL,opacity:'0.4',transition:'transform 1s ease-in-out',transform:breathPhase==='inhale'?'scale(1.3)':breathPhase==='exhale'?'scale(.8)':'scale(1)'}});
  const c2 = h('div',{style:{position:'absolute',width:'120px',height:'120px',borderRadius:'50%',background:C.greenL,opacity:'0.6',transition:'transform 1s ease-in-out',transform:breathPhase==='inhale'?'scale(1.2)':breathPhase==='exhale'?'scale(.85)':'scale(1)'}});
  const c3 = h('div',{style:{width:'80px',height:'80px',borderRadius:'50%',background:G_GREEN,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',zIndex:'1',transition:'transform 1.5s ease-in-out',transform:breathPhase==='inhale'?'scale(1.15)':breathPhase==='exhale'?'scale(.9)':'scale(1)'}});
  const phaseLabel={inhale:'吸 气',hold:'屏 住',exhale:'呼 气',done:'完成 ✓'};
  const phaseTime={inhale:'4秒',hold:'7秒',exhale:'8秒'};
  c3.appendChild(h('div',{style:{color:'#fff',fontWeight:'700',fontSize:'14px'}},breathPhase?phaseLabel[breathPhase]:'准备好了吗'));
  if(breathPhase&&breathPhase!=='done'&&breathPhase!=='start') c3.appendChild(h('div',{style:{color:'rgba(255,255,255,.7)',fontSize:'11px'}},phaseTime[breathPhase]));
  circleWrap.appendChild(c1); circleWrap.appendChild(c2); circleWrap.appendChild(c3);
  body.appendChild(circleWrap);
  if(breathPhase&&breathPhase!=='done'&&breathPhase!=='start') body.appendChild(h('div',{style:{fontSize:'13px',color:C.sub,marginBottom:'24px'}},`第 ${breathCycle+1} / 4 循环`));
  if(breathPhase==='done') {
    const done = h('div',{style:{background:C.greenL,borderRadius:'14px',padding:'16px',marginBottom:'24px'}});
    done.appendChild(h('p',{style:{margin:'0',color:C.green,fontWeight:'600',fontSize:'15px'}},'很棒！完成了4个循环 🌿'));
    done.appendChild(h('p',{style:{margin:'6px 0 0',color:C.sub,fontSize:'13px'}},'感受一下现在的状态，是否更平静了？'));
    body.appendChild(done);
  }
  if(!breathPhase) body.appendChild(btn('开始练习',{padding:'14px 40px',background:G_GREEN,color:'#fff',border:'none',borderRadius:'24px',fontSize:'15px',fontWeight:'700'},startBreathing));
  else if(breathPhase!=='done') body.appendChild(btn('停止',{padding:'12px 32px',background:C.card,color:C.txt,border:`1px solid ${C.border}`,borderRadius:'24px',fontSize:'14px',fontWeight:'600'},()=>setState({breathPhase:null,breathCycle:0})));
  else {
    body.appendChild(btn('再练一次',{padding:'14px 40px',background:G_GREEN,color:'#fff',border:'none',borderRadius:'24px',fontSize:'15px',fontWeight:'700'},startBreathing));
    // ── 闭环反馈 ──
    body.appendChild(btn('💬 告诉 AI 我的感受',{
      padding:'12px 32px',background:C.card,color:C.green,
      border:`1.5px solid ${C.green}`,borderRadius:'24px',
      fontSize:'14px',fontWeight:'700',marginTop:'10px'
    }, () => agentSkillCompleted('呼吸放松', '完成了4个循环的4-7-8呼吸练习')));
  }
  wrap.appendChild(body);
  return wrap;
}

let breathTimers = [];
function startBreathing() {
  breathTimers.forEach(clearTimeout); breathTimers=[];
  let c=0;
  function run() {
    if(c>=4){ trackAction('breathe'); setState({breathPhase:'done'}); return; }
    setState({breathPhase:'inhale',breathCycle:c});
    breathTimers.push(setTimeout(()=>setState({breathPhase:'hold'}),4000));
    breathTimers.push(setTimeout(()=>setState({breathPhase:'exhale'}),11000));
    breathTimers.push(setTimeout(()=>{ c++; run(); },19000));
  }
  setState({breathPhase:'start',breathCycle:0});
  run();
}

function renderMeditation() {
  const {medStarted, medStep} = state;
  const wrap = h('div',{style:{padding:'0',background:C.bg,minHeight:'100%'}});
  const body = h('div',{style:{padding:'20px 16px',textAlign:'center'}});
  body.appendChild(h('p',{style:{color:C.sub,fontSize:'13px',margin:'0 0 24px'}},'5分钟正念冥想 · 平静内心 · 回归当下'));
  if(!medStarted) {
    body.appendChild(h('div',{style:{fontSize:'64px',marginBottom:'24px'}},'🌌'));
    body.appendChild(h('p',{style:{color:C.txt,fontSize:'15px',lineHeight:'1.8',marginBottom:'28px'}},'找一个安静的地方\n准备好了就开始吧'));
    body.appendChild(btn('开始冥想',{padding:'14px 40px',background:G_PURPLE,color:'#fff',border:'none',borderRadius:'24px',fontSize:'15px',fontWeight:'700'},()=>setState({medStarted:true,medStep:0})));
  } else {
    const card2 = h('div',{style:{background:G_PURPLE,borderRadius:'20px',padding:'32px 24px',marginBottom:'24px',minHeight:'160px',display:'flex',alignItems:'center',justifyContent:'center'}});
    card2.appendChild(h('p',{style:{color:'#fff',fontSize:'16px',lineHeight:'1.9',margin:'0',whiteSpace:'pre-line'}},MED_STEPS[medStep]));
    body.appendChild(card2);
    const dots = h('div',{style:{display:'flex',justifyContent:'center',gap:'6px',marginBottom:'24px'}});
    MED_STEPS.forEach((_,i)=>dots.appendChild(h('div',{style:{width:i===medStep?'20px':'6px',height:'6px',borderRadius:'3px',background:i===medStep?'#7A6888':C.border,transition:'all .3s'}})));
    body.appendChild(dots);
    if(medStep<MED_STEPS.length-1) {
      body.appendChild(btn('下一步',{padding:'12px 32px',background:C.card,color:C.txt,border:`1px solid ${C.border}`,borderRadius:'24px',fontSize:'14px',fontWeight:'600'},()=>setState({medStep:medStep+1})));
    } else {
      const done = h('div',null);
      const dc = h('div',{style:{background:C.brownL,borderRadius:'14px',padding:'16px',marginBottom:'16px'}});
      dc.appendChild(h('p',{style:{margin:'0',color:C.brown,fontWeight:'600'}},'冥想完成 🌸'));
      dc.appendChild(h('p',{style:{margin:'6px 0 0',color:C.sub,fontSize:'13px'}},'感受此刻的宁静，带着这份平静继续今天'));
      done.appendChild(dc);
      done.appendChild(btn('再做一次',{padding:'14px 40px',background:G_PURPLE,color:'#fff',border:'none',borderRadius:'24px',fontSize:'15px',fontWeight:'700'},()=>setState({medStarted:true,medStep:0})));
      // ── 闭环反馈 ──
      done.appendChild(btn('💬 告诉 AI 我的感受',{
        padding:'12px 32px',background:C.card,color:'#7A6898',
        border:'1.5px solid #C8A0C0',borderRadius:'24px',
        fontSize:'14px',fontWeight:'700',marginTop:'10px'
      }, () => agentSkillCompleted('冥想引导', '完成了5分钟正念冥想练习')));
      body.appendChild(done);
    }
  }
  wrap.appendChild(body);
  return wrap;
}

function renderGratitude() {
  const {gratItems, gratSaved} = state;
  const wrap = h('div',{style:{padding:'0',background:C.bg,minHeight:'100%'}});
  const body = h('div',{style:{padding:'16px'}});
  body.appendChild(h('p',{style:{color:C.sub,fontSize:'13px',margin:'0 0 16px',lineHeight:'1.7'}},'每天记录3件好事，哪怕很小，也能慢慢改变你看世界的角度 🌻'));
  const c = card({padding:'18px',marginBottom:'16px'});
  c.appendChild(h('div',{style:{fontWeight:'700',fontSize:'15px',color:C.txt,marginBottom:'14px'}},'今天，我感恩…'));
  const placeholders=['今天的一件小确幸…','让你感到温暖的事…','值得感谢的一个人或时刻…'];
  gratItems.forEach((it,i)=>{
    const row = h('div',{style:{display:'flex',alignItems:'center',gap:'10px',marginBottom:'12px'}});
    row.appendChild(h('div',{style:{width:'28px',height:'28px',borderRadius:'50%',background:C.brownL,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'14px',fontWeight:'700',color:C.brown,flexShrink:'0'}},String(i+1)));
    const inp = h('input',{style:{flex:'1',padding:'10px 14px',borderRadius:'10px',border:`1.5px solid ${C.border}`,fontSize:'14px',outline:'none',background:C.bg,color:C.txt},placeholder:placeholders[i],value:it});
    inp.oninput=e=>{const n=[...state.gratItems];n[i]=e.target.value;state.gratItems=n;};
    row.appendChild(inp);
    c.appendChild(row);
  });

  // ── 本地反馈区域（保存成功后显示）──
  const feedbackArea = h('div',{id:'grat-feedback',style:{display:'none',padding:'12px 16px',borderRadius:'10px',background:C.greenL,color:C.green,fontSize:'13px',fontWeight:'600',marginBottom:'10px',textAlign:'center'}});
  c.appendChild(feedbackArea);

  c.appendChild(btn('保存今天的感恩 🌻',{width:'100%',padding:'14px',background:G_BROWN,color:'#fff',border:'none',borderRadius:'12px',fontSize:'14px',fontWeight:'700',marginTop:'4px'},()=>{
    const filled=state.gratItems.filter(i=>i.trim());
    if(!filled.length){
      feedbackArea.style.display='block';
      feedbackArea.style.background=C.brownL;
      feedbackArea.style.color=C.brown;
      feedbackArea.textContent='请至少写一件感恩的事 ✍️';
      setTimeout(()=>{ feedbackArea.style.display='none'; },2000);
      return;
    }
    const saved=[{date:new Date().toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'}),items:filled},...state.gratSaved].slice(0,30);
    try { localStorage.setItem('lx_grat', JSON.stringify(saved)); } catch{}
    setState({gratSaved:saved,gratItems:['','','']});
    // ── 本地反馈：保存成功，不跳转 ──
    setTimeout(()=>{
      const fa=document.getElementById('grat-feedback');
      if(fa){ fa.style.display='block'; fa.style.background=C.greenL; fa.style.color=C.green; fa.textContent=`✓ 已保存！今天记录了${filled.length}件感恩的事 🌻`; }
    },100);
  }));

  // ── 独立按钮：自愿触发与 AI 对话 ──
  c.appendChild(btn('💬 和 AI 聊聊今天的感恩',{width:'100%',padding:'12px',background:C.card,color:C.green,border:`1.5px solid ${C.green}`,borderRadius:'12px',fontSize:'13px',fontWeight:'600',marginTop:'8px'},()=>{
    const filled=state.gratItems.filter(i=>i.trim());
    const recent = state.gratSaved[0];
    if(!filled.length && !recent){
      feedbackArea.style.display='block';
      feedbackArea.style.background=C.brownL;
      feedbackArea.style.color=C.brown;
      feedbackArea.textContent='先记录一些感恩的事，再来聊聊吧 ✍️';
      setTimeout(()=>{ feedbackArea.style.display='none'; },2000);
      return;
    }
    const summary = recent ? `记录了${recent.items.length}件感恩的事：${recent.items.join('、')}` : `记录了${filled.length}件感恩的事`;
    agentSkillCompleted('感恩日记', summary);
  }));
  body.appendChild(c);
  if(gratSaved.length>0) {
    body.appendChild(h('div',{style:{fontWeight:'700',fontSize:'14px',color:C.txt,marginBottom:'10px'}},'往期感恩 ✨'));
    gratSaved.forEach(s=>{
      const sc = card({padding:'14px',marginBottom:'10px'});
      sc.appendChild(h('div',{style:{fontSize:'11px',color:C.sub,marginBottom:'8px'}},s.date));
      s.items.forEach(it=>{
        const row=h('div',{style:{display:'flex',gap:'8px',marginBottom:'6px'}});
        row.appendChild(h('span',{style:{color:C.brown,fontWeight:'700'}},'·'));
        row.appendChild(h('span',{style:{fontSize:'13px',color:C.txt}},it));
        sc.appendChild(row);
      });
      body.appendChild(sc);
    });
  }
  wrap.appendChild(body);
  return wrap;
}

function renderDoodle() {
  // ── 核心修复：用局部变量替代 state，切换颜色/工具不触发全局 render，Canvas 内容不丢失 ──
  const local = { tool: 'pen', color: '#B07B3A', size: 6 };

  const wrap = h('div',{style:{padding:'0',background:C.bg,minHeight:'100%'}});
  const body = h('div',{style:{padding:'8px 16px'}});
  body.appendChild(h('p',{style:{color:C.sub,fontSize:'12px',margin:'0 0 10px',textAlign:'center'}},'用画笔表达此刻的情绪，无需技巧，随心涂鸦 🎨'));

  // ── 更新 UI 高亮（不重绘页面）──
  function refreshToolUI() {
    toolRow.querySelectorAll('button').forEach((b,i)=>{
      const tid = i===0?'pen':'eraser';
      b.style.border = `1.5px solid ${local.tool===tid?C.brown:C.border}`;
      b.style.background = local.tool===tid?C.brownL:C.card;
    });
    sizeRow.querySelectorAll('button').forEach((b,i)=>{
      const sv=[3,6,12,20][i];
      b.style.width = local.size===sv?'30px':'24px';
      b.style.height = local.size===sv?'30px':'24px';
      b.style.border = `2px solid ${local.size===sv?C.brown:C.border}`;
      b.style.background = local.size===sv?C.brownL:C.card;
    });
    colorDots.forEach((dot,i)=>{
      const col=['#B07B3A','#E8A5A5','#A8C890','#88B8D0','#C4A8D8','#F0C870','#888888','#2C2C2C','#fff'][i];
      dot.style.border = (local.color===col&&local.tool==='pen')?`3px solid ${C.brown}`:`2px solid ${C.border}`;
      dot.style.transform = (local.color===col&&local.tool==='pen')?'scale(1.2)':'scale(1)';
    });
  }

  // ── Toolbar ──
  const tb = card({padding:'10px 14px',marginBottom:'8px',display:'flex',alignItems:'center',gap:'10px',flexWrap:'wrap'});
  const toolRow = h('div',{style:{display:'flex',gap:'6px'}});
  [{id:'pen',l:'🖊️ 画笔'},{id:'eraser',l:'🩹 橡皮'}].forEach(t=>{
    const b = btn(t.l,{padding:'6px 12px',borderRadius:'8px',border:`1.5px solid ${local.tool===t.id?C.brown:C.border}`,background:local.tool===t.id?C.brownL:'#fff',fontSize:'12px',fontWeight:'600',color:C.txt},()=>{
      local.tool=t.id; refreshToolUI();
    });
    toolRow.appendChild(b);
  });
  tb.appendChild(toolRow);
  tb.appendChild(h('div',{style:{width:'1px',height:'24px',background:C.border}}));
  const sizeRow = h('div',{style:{display:'flex',gap:'6px',alignItems:'center'}});
  [{v:3,l:'细'},{v:6,l:'中'},{v:12,l:'粗'},{v:20,l:'宽'}].forEach(s=>{
    const sb = btn(s.l,{width:local.size===s.v?'30px':'24px',height:local.size===s.v?'30px':'24px',borderRadius:'50%',border:`2px solid ${local.size===s.v?C.brown:C.border}`,background:local.size===s.v?C.brownL:'#fff',fontSize:'10px',fontWeight:'600',color:C.txt,transition:'all .15s'},()=>{
      local.size=s.v; refreshToolUI();
    });
    sizeRow.appendChild(sb);
  });
  tb.appendChild(sizeRow);
  tb.appendChild(btn('清空',{marginLeft:'auto',padding:'6px 14px',borderRadius:'8px',border:`1px solid ${C.border}`,background:C.card,fontSize:'12px',color:C.sub,fontWeight:'600'},()=>{
    const cv=document.getElementById('doodle-canvas');
    if(cv) cv.getContext('2d').clearRect(0,0,cv.width,cv.height);
  }));
  body.appendChild(tb);

  // ── Colors ──
  const colorRow = card({padding:'10px 14px',marginBottom:'8px',display:'flex',gap:'8px',alignItems:'center',flexWrap:'wrap'});
  colorRow.appendChild(h('span',{style:{fontSize:'12px',color:C.sub,fontWeight:'600',marginRight:'4px'}},'颜色'));
  const colorDots = [];
  ['#B07B3A','#E8A5A5','#A8C890','#88B8D0','#C4A8D8','#F0C870','#888888','#2C2C2C','#fff'].forEach((col,idx)=>{
    const dot = h('div',{style:{width:'28px',height:'28px',borderRadius:'50%',background:col,cursor:'pointer',border:local.color===col&&local.tool==='pen'?`3px solid ${C.brown}`:`2px solid ${C.border}`,boxSizing:'border-box',transition:'transform .15s',transform:local.color===col&&local.tool==='pen'?'scale(1.2)':'scale(1)'}});
    dot.onclick=()=>{ local.color=col; local.tool='pen'; refreshToolUI(); };
    colorDots.push(dot);
    colorRow.appendChild(dot);
  });
  body.appendChild(colorRow);

  // ── Canvas ──
  const canvasWrap = h('div',{class:'canvas-wrap',style:{position:'relative'}});
  const cvs = h('canvas',{id:'doodle-canvas',width:'880',height:'560',style:{width:'100%',height:'auto',display:'block',cursor:'none',touchAction:'none'}});
  canvasWrap.appendChild(cvs);
  // 笔刷光标指示器：跟随鼠标显示当前画笔大小与颜色，解决浅色背景上看不清光标的问题
  const cursorDot = h('div',{style:{position:'absolute',left:'0',top:'0',borderRadius:'50%',pointerEvents:'none',border:'2px solid #B07B3A',transform:'translate(-50%,-50%)',display:'none',zIndex:'10',boxSizing:'border-box',transition:'width .12s,height .12s,border-color .12s,background .12s'}});
  canvasWrap.appendChild(cursorDot);
  body.appendChild(canvasWrap);
  body.appendChild(h('p',{style:{textAlign:'center',fontSize:'12px',color:C.sub,marginTop:'8px'}},'情绪没有对错，随心所欲地画吧 🌈'));
  wrap.appendChild(body);

  // ── Canvas 事件（用 local 变量，不触发 setState）──
  setTimeout(()=>{
    const c = document.getElementById('doodle-canvas');
    if(!c) return;
    let drawing=false, lastPos=null;
    const getPos=(e)=>{
      const r=c.getBoundingClientRect();
      const src=e.touches?e.touches[0]:e;
      return{x:(src.clientX-r.left)*(c.width/r.width),y:(src.clientY-r.top)*(c.height/r.height)};
    };
    // 更新笔刷光标指示器：根据当前工具/颜色/大小显示圆圈，让用户始终知道画笔位置
    const updateCursor=(e)=>{
      const r=c.getBoundingClientRect();
      const src=e.touches?e.touches[0]:e;
      const dispX=src.clientX-r.left;
      const dispY=src.clientY-r.top;
      const scale=r.width/c.width;
      const brushSize=(local.tool==='eraser'?local.size*4:local.size)*scale;
      cursorDot.style.display='block';
      cursorDot.style.left=dispX+'px';
      cursorDot.style.top=dispY+'px';
      cursorDot.style.width=Math.max(brushSize,10)+'px';
      cursorDot.style.height=Math.max(brushSize,10)+'px';
      if(local.tool==='eraser'){
        cursorDot.style.border='2px dashed #666';
        cursorDot.style.background='rgba(100,100,100,0.1)';
      }else{
        cursorDot.style.border='2px solid '+local.color;
        cursorDot.style.background=local.color+'33';
      }
    };
    const startDraw=(e)=>{
      e.preventDefault(); drawing=true;
      const pos=getPos(e); lastPos=pos;
      const ctx=c.getContext('2d');
      ctx.globalCompositeOperation=local.tool==='eraser'?'destination-out':'source-over';
      ctx.beginPath();
      ctx.arc(pos.x,pos.y,local.tool==='eraser'?local.size*2:local.size/2,0,Math.PI*2);
      ctx.fillStyle=local.tool==='eraser'?'rgba(0,0,0,1)':local.color; ctx.fill();
    };
    const draw=(e)=>{
      e.preventDefault(); if(!drawing||!lastPos) return;
      const ctx=c.getContext('2d'); const pos=getPos(e);
      ctx.globalCompositeOperation=local.tool==='eraser'?'destination-out':'source-over';
      ctx.beginPath(); ctx.moveTo(lastPos.x,lastPos.y); ctx.lineTo(pos.x,pos.y);
      ctx.strokeStyle=local.tool==='eraser'?'rgba(0,0,0,1)':local.color;
      ctx.lineWidth=local.tool==='eraser'?local.size*4:local.size;
      ctx.lineCap='round'; ctx.lineJoin='round'; ctx.stroke();
      lastPos=pos;
    };
    const stopDraw=()=>{drawing=false;lastPos=null;};
    c.addEventListener('mousedown',startDraw);
    c.addEventListener('mousemove',(e)=>{updateCursor(e);draw(e);});
    c.addEventListener('mouseup',stopDraw);
    c.addEventListener('mouseenter',updateCursor);
    c.addEventListener('mouseleave',()=>{cursorDot.style.display='none';stopDraw();});
    c.addEventListener('touchstart',startDraw,{passive:false});
    c.addEventListener('touchmove',draw,{passive:false});
    c.addEventListener('touchend',stopDraw);
  },50);
  return wrap;
}
// ─── 成长系统 ───────────────────────────────────────────────────────────────
const BADGES = [
  // 基础徽章：需要形成真实使用习惯，而不是一次点击即可获得
  {id:'quiz3',       ic:'🎭', name:'初识自己',   desc:'完成2种不同的心理测试', tier:1, condition:'完成2种不同的心理测试'},
  {id:'mood7',       ic:'🌻', name:'心灵园丁',   desc:'连续7天记录心情',       tier:1, condition:'连续7天记录心情'},
  {id:'nightowl',    ic:'🦉', name:'深夜守护者', desc:'在3个不同夜晚使用聊天', tier:1, condition:'在22:00—06:00时段，至少3个不同日期发送消息'},
  {id:'knowledge5',  ic:'📚', name:'知识探索者', desc:'阅读5篇不同的心理科普', tier:1, condition:'阅读5篇不同的心理科普文章'},
  {id:'breathe10',   ic:'🫁', name:'呼吸练习者', desc:'完成5次呼吸练习',       tier:1, condition:'完整完成5次呼吸练习'},
  {id:'chat20',      ic:'💬', name:'倾诉达人',   desc:'发送30条聊天消息',      tier:1, condition:'累计发送30条聊天消息'},
  // 进阶徽章：鼓励长期、持续且多样化的使用
  {id:'quiz10',      ic:'🏆', name:'深度探索者', desc:'完成全部4种心理测试',   tier:2, condition:'完成全部4种不同的心理测试'},
  {id:'mood30',      ic:'🌳', name:'心灵守护者', desc:'连续30天记录心情',      tier:2, condition:'连续30天记录心情'},
  {id:'dawnbreak',   ic:'🌅', name:'晨光使者',   desc:'在10个不同清晨使用聊天',tier:2, condition:'在06:00—08:00时段，至少10个不同日期发送消息'},
  {id:'knowledge20', ic:'📖', name:'知识智者',   desc:'阅读12篇不同的心理科普',tier:2, condition:'阅读12篇不同的心理科普文章'},
  {id:'breathe30',   ic:'🌬️', name:'呼吸宗师',   desc:'完成20次呼吸练习',      tier:2, condition:'完整完成20次呼吸练习'},
  {id:'chat100',     ic:'💌', name:'知心挚友',   desc:'发送120条聊天消息',     tier:2, condition:'累计发送120条聊天消息'},
];
const TREE_STAGES = [
  {min:0,   emoji:'🌰', label:'一颗种子', hint:'开始你的自我关怀之旅吧'},
  {min:20,  emoji:'🌱', label:'小芽初露', hint:'正在慢慢成长中'},
  {min:50,  emoji:'🪴', label:'嫩叶舒展', hint:'你已经在路上了'},
  {min:90,  emoji:'🌿', label:'枝繁叶茂', hint:'坚持带来了明显的成长'},
  {min:140, emoji:'🌳', label:'茁壮大树', hint:'你已经走了很远'},
  {min:200, emoji:'🌸', label:'繁花盛开', hint:'你的内心花园如此美丽'},
];

function loadAchievements() {
  try {
    const ach=JSON.parse(localStorage.getItem('lx_ach')||'{}');
    if(ach.badgeRulesVersion!==2) {
      const events=Array.isArray(ach.events)?ach.events:[];
      const profile=(()=>{try{return JSON.parse(localStorage.getItem('lx_profile')||'{}');}catch{return {};}})();
      const quizNames=new Set((profile.testHistory||[]).map(x=>x.testName).filter(Boolean));
      const quizCount=quizNames.size;
      const moodStreak=getCurrentMoodStreak(events);
      const nightDays=new Set(events.filter(e=>e.type==='chat'&&(e.hour>=22||e.hour<6)).map(e=>e.date)).size;
      const dawnDays=new Set(events.filter(e=>e.type==='chat'&&e.hour>=6&&e.hour<8).map(e=>e.date)).size;
      const breatheCount=events.filter(e=>e.type==='breathe').length;
      const chatCount=events.filter(e=>e.type==='chat').length;
      const valid={
        quiz3:quizCount>=2,quiz10:quizCount>=4,
        mood7:moodStreak>=7,mood30:moodStreak>=30,
        nightowl:nightDays>=3,dawnbreak:dawnDays>=10,
        knowledge5:false,knowledge20:false,
        breathe10:breatheCount>=5,breathe30:breatheCount>=20,
        chat20:chatCount>=30,chat100:chatCount>=120
      };
      // 旧版徽章只在历史记录能够证明达到新门槛时保留；旧版科普点击无法区分文章，故不直接继承。
      ach.badges=(Array.isArray(ach.badges)?ach.badges:[]).filter(id=>valid[id]);
      // 旧版积分曾按每次点击统一加分，改按可核验行为保守重算，避免旧规则造成成长树虚高。
      const perDay={};
      events.forEach(e=>{const day=e.date||'unknown';perDay[day]=perDay[day]||{chat:0,breathe:0,mood:0};if(perDay[day][e.type]!==undefined)perDay[day][e.type]++;});
      const dailyPoints=Object.values(perDay).reduce((sum,d)=>sum+Math.min(5,d.chat)+Math.min(2,d.breathe)*2+(d.mood?2:0),0);
      const verifiedQuizPoints=quizCount*4;
      ach.points=dailyPoints+verifiedQuizPoints;
      // 将可核验的旧测试记录迁移为去重事件，保留历史进度。
      quizNames.forEach(name=>{
        if(!events.some(e=>e.type==='quiz'&&e.key==='legacy:'+name)){
          events.push({type:'quiz',key:'legacy:'+name,date:getLocalDayKey(),hour:12});
        }
      });
      ach.events=events;
      ach.moodStreak=moodStreak;
      ach.badgeRulesVersion=2;
      localStorage.setItem('lx_ach',JSON.stringify(ach));
    }
    return ach;
  } catch{return {};}
}
function saveAchievements(ach) {
  try { localStorage.setItem('lx_ach', JSON.stringify(ach)); } catch{}
}

function notifyBadge(id) {
  const b = BADGES.find(x=>x.id===id);
  if (!b) return;
  const tierLabel = b.tier===2 ? '🌟 进阶徽章' : '⭐ 获得徽章';
  const toast = document.createElement('div');
  toast.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:9999;background:linear-gradient(135deg,#3D2A10,#5A3A18);color:#fff;padding:24px 32px;border-radius:18px;text-align:center;box-shadow:0 12px 48px rgba(0,0,0,.4);animation:badgePop .45s cubic-bezier(.34,1.56,.64,1) both;pointer-events:none;';
  toast.innerHTML = `<div style="font-size:48px;margin-bottom:8px">${b.ic}</div><div style="font-size:12px;opacity:.7;letter-spacing:2px;margin-bottom:4px">🏅 ${tierLabel}</div><div style="font-size:18px;font-weight:800;margin-bottom:4px">${b.name}</div><div style="font-size:12px;opacity:.8">${b.desc}</div>`;
  document.body.appendChild(toast);
  setTimeout(()=>{ toast.style.transition='opacity .4s'; toast.style.opacity='0'; setTimeout(()=>toast.remove(),400); }, 3000);
}

function getLocalDayKey(date=new Date()) {
  const y=date.getFullYear();
  const m=String(date.getMonth()+1).padStart(2,'0');
  const d=String(date.getDate()).padStart(2,'0');
  return `${y}-${m}-${d}`;
}

function getCurrentMoodStreak(events) {
  const dates=[...new Set((events||[]).filter(e=>e.type==='mood').map(e=>e.date))].sort().reverse();
  if(!dates.length) return 0;
  const today=getLocalDayKey();
  const yesterday=getLocalDayKey(new Date(Date.now()-86400000));
  if(dates[0]!==today && dates[0]!==yesterday) return 0;
  let streak=1;
  let cursor=new Date(dates[0]+'T12:00:00');
  for(let i=1;i<dates.length;i++){
    cursor.setDate(cursor.getDate()-1);
    if(dates[i]!==getLocalDayKey(cursor)) break;
    streak++;
  }
  return streak;
}

function trackAction(type, key='') {
  const ach=loadAchievements();
  ach.events=Array.isArray(ach.events)?ach.events:[];
  const now=new Date();
  const today=getLocalDayKey(now);
  const todayEvents=ach.events.filter(e=>e.date===today);

  // 测试和科普按“不同内容”计数，反复打开同一内容不能刷进度。
  if((type==='quiz'||type==='knowledge') && (!key || ach.events.some(e=>e.type===type && e.key===key))) return false;
  // 每日记录、练习和聊天设置合理上限，避免短时间重复操作刷分。
  if(type==='mood' && todayEvents.some(e=>e.type==='mood')) return false;
  if(type==='chat' && todayEvents.filter(e=>e.type==='chat').length>=10) return false;
  if(type==='breathe' && todayEvents.filter(e=>e.type==='breathe').length>=2) return false;

  const event={type,date:today,hour:now.getHours()};
  if(key) event.key=key;
  ach.events.push(event);

  // 成长积分按行为价值分配；聊天每日最多计5分，避免刷屏。
  const todayChatCount=todayEvents.filter(e=>e.type==='chat').length;
  const pointValues={mood:2,quiz:4,knowledge:1,breathe:2,chat:1};
  ach.points=(ach.points||0)+(type==='chat'?(todayChatCount<5?1:0):(pointValues[type]||0));

  ach.moodStreak=getCurrentMoodStreak(ach.events);
  ach.badges=Array.isArray(ach.badges)?ach.badges:[];
  const quizCount=new Set(ach.events.filter(e=>e.type==='quiz'&&e.key).map(e=>e.key)).size;
  const moodStreak=ach.moodStreak;
  const nightDays=new Set(ach.events.filter(e=>e.type==='chat'&&(e.hour>=22||e.hour<6)).map(e=>e.date)).size;
  const dawnDays=new Set(ach.events.filter(e=>e.type==='chat'&&e.hour>=6&&e.hour<8).map(e=>e.date)).size;
  const knowledgeCount=new Set(ach.events.filter(e=>e.type==='knowledge'&&e.key).map(e=>e.key)).size;
  const breatheCount=ach.events.filter(e=>e.type==='breathe').length;
  const chatCount=ach.events.filter(e=>e.type==='chat').length;

  const checks={
    quiz3:quizCount>=2, quiz10:quizCount>=4,
    mood7:moodStreak>=7, mood30:moodStreak>=30,
    nightowl:nightDays>=3, dawnbreak:dawnDays>=10,
    knowledge5:knowledgeCount>=5, knowledge20:knowledgeCount>=12,
    breathe10:breatheCount>=5, breathe30:breatheCount>=20,
    chat20:chatCount>=30, chat100:chatCount>=120,
  };
  Object.entries(checks).forEach(([id,ok])=>{
    if(ok&&!ach.badges.includes(id)){ach.badges.push(id);notifyBadge(id);}
  });
  ach.badgeRulesVersion=2;
  saveAchievements(ach);
  return true;
}

function getBadgeProgress(id, ach) {
  const events=ach.events||[];
  const moodStreak=getCurrentMoodStreak(events);
  const quizCount=new Set(events.filter(e=>e.type==='quiz'&&e.key).map(e=>e.key)).size;
  const nightDays=new Set(events.filter(e=>e.type==='chat'&&(e.hour>=22||e.hour<6)).map(e=>e.date)).size;
  const dawnDays=new Set(events.filter(e=>e.type==='chat'&&e.hour>=6&&e.hour<8).map(e=>e.date)).size;
  const knowledgeCount=new Set(events.filter(e=>e.type==='knowledge'&&e.key).map(e=>e.key)).size;
  const breatheCount=events.filter(e=>e.type==='breathe').length;
  const chatCount=events.filter(e=>e.type==='chat').length;
  switch(id) {
    case 'quiz3':       return {current:quizCount,target:2,unit:'种测试'};
    case 'quiz10':      return {current:quizCount,target:4,unit:'种测试'};
    case 'mood7':       return {current:moodStreak,target:7,unit:'天'};
    case 'mood30':      return {current:moodStreak,target:30,unit:'天'};
    case 'nightowl':    return {current:nightDays,target:3,unit:'个夜晚'};
    case 'dawnbreak':   return {current:dawnDays,target:10,unit:'个清晨'};
    case 'knowledge5':  return {current:knowledgeCount,target:5,unit:'篇'};
    case 'knowledge20': return {current:knowledgeCount,target:12,unit:'篇'};
    case 'breathe10':   return {current:breatheCount,target:5,unit:'次'};
    case 'breathe30':   return {current:breatheCount,target:20,unit:'次'};
    case 'chat20':      return {current:chatCount,target:30,unit:'条'};
    case 'chat100':     return {current:chatCount,target:120,unit:'条'};
    default:return {current:0,target:1,unit:''};
  }
}

function getTreeStage() {
  const pts = loadAchievements().points || 0;
  let stage = TREE_STAGES[0];
  for (const s of TREE_STAGES) { if (pts >= s.min) stage = s; }
  return {pts, ...stage};
}

// 成长树使用独立的阶段插画，不再通过通用 Emoji 图标映射取图。
function buildGrowthStageIllustration(stage, size=82) {
  const stageArt = [
    '<path d="M14 70 Q48 66 82 70 M18 74 Q48 71 78 74" fill="none" stroke="#A98A69" stroke-width="2.4" stroke-linecap="round"/><path d="M48 48 C35 51 34 64 47 66 C60 66 61 53 48 48Z" fill="#C78B52" stroke="#8D613D" stroke-width="2.2"/><path d="M42 55 Q48 51 54 56" fill="none" stroke="#E9C18D" stroke-width="2" stroke-linecap="round"/>',
    '<path d="M14 72 Q48 68 82 72" fill="none" stroke="#A98A69" stroke-width="2.4" stroke-linecap="round"/><path d="M48 69 Q47 52 49 34" fill="none" stroke="#668B62" stroke-width="3" stroke-linecap="round"/><path d="M48 48 C36 48 27 40 29 31 C39 30 48 36 48 48Z" fill="#A8C58D" stroke="#668B62" stroke-width="2"/><path d="M49 40 C50 28 61 22 70 26 C70 37 61 44 49 40Z" fill="#C2D5A5" stroke="#668B62" stroke-width="2"/><path d="M33 34 Q40 38 46 45 M66 29 Q58 33 52 38" fill="none" stroke="#78966C" stroke-width="1.5" stroke-linecap="round"/>',
    '<path d="M48 56 L48 26 M48 43 Q35 29 27 35 Q29 47 48 48 M48 36 Q57 20 69 25 Q68 39 48 42 M48 52 Q59 39 66 45 Q63 56 48 57" fill="#B7CE9C" stroke="#668B62" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M48 57 L48 63" stroke="#668B62" stroke-width="2.5"/><path d="M29 61 Q48 65 67 61 L62 82 Q48 87 34 82Z" fill="#DDAE8B" stroke="#A8785E" stroke-width="2.2"/><path d="M27 60 Q48 64 69 60 L67 66 Q48 71 29 66Z" fill="#EBC6A7" stroke="#A8785E" stroke-width="2"/>',
    '<path d="M48 72 Q47 55 49 39 M48 58 Q34 49 29 39 M49 54 Q62 44 68 34 M48 64 Q35 60 27 54 M49 62 Q62 57 72 50" fill="none" stroke="#668B62" stroke-width="3" stroke-linecap="round"/><path d="M29 39 C17 36 18 22 31 21 C35 10 52 13 54 25 C66 17 78 27 70 39 C82 48 70 59 59 53 C48 65 34 57 35 49 C24 53 18 46 29 39Z" fill="#B9CE9E" stroke="#668B62" stroke-width="2.2"/><path d="M29 35 Q38 29 44 34 M53 26 Q59 32 66 29 M38 47 Q47 42 54 47 M58 48 Q64 43 69 45" fill="none" stroke="#829E72" stroke-width="1.6" stroke-linecap="round"/>',
    '<path d="M43 76 Q47 58 45 42 M53 76 Q49 57 53 42 M46 57 L31 42 M52 54 L66 38" fill="none" stroke="#9B704F" stroke-width="5" stroke-linecap="round"/><path d="M22 42 C12 33 20 20 32 22 C34 9 51 8 56 20 C69 12 82 25 73 37 C83 49 68 58 57 51 C46 62 31 57 31 49 C20 53 14 48 22 42Z" fill="#AFC797" stroke="#668B62" stroke-width="2.4"/><path d="M28 32 Q38 26 45 31 M49 20 Q58 25 66 22 M35 46 Q46 39 55 45 M59 43 Q66 37 72 39" fill="none" stroke="#7E9B6C" stroke-width="1.8" stroke-linecap="round"/>',
    '<path d="M43 77 Q47 59 45 43 M53 77 Q49 58 53 43 M46 58 L31 43 M52 55 L66 39" fill="none" stroke="#9B704F" stroke-width="5" stroke-linecap="round"/><path d="M21 43 C12 33 20 20 32 22 C34 9 51 8 56 20 C69 12 82 25 73 37 C83 49 68 58 57 51 C46 62 31 57 31 49 C20 54 14 48 21 43Z" fill="#B7C99C" stroke="#668B62" stroke-width="2.4"/><g fill="#F1C4C2" stroke="#B97D7B" stroke-width="1.4"><circle cx="31" cy="28" r="4.2"/><circle cx="27" cy="24" r="3.6"/><circle cx="35" cy="23" r="3.6"/><circle cx="35" cy="31" r="3.6"/><circle cx="27" cy="32" r="3.6"/><circle cx="62" cy="31" r="4.2"/><circle cx="58" cy="27" r="3.6"/><circle cx="66" cy="26" r="3.6"/><circle cx="66" cy="34" r="3.6"/><circle cx="58" cy="35" r="3.6"/><circle cx="47" cy="43" r="4.2"/><circle cx="43" cy="39" r="3.6"/><circle cx="51" cy="38" r="3.6"/><circle cx="51" cy="46" r="3.6"/><circle cx="43" cy="47" r="3.6"/></g><g fill="#D9A84F"><circle cx="31" cy="28" r="2"/><circle cx="62" cy="31" r="2"/><circle cx="47" cy="43" r="2"/></g>'
  ];
  const index = stage.min >= 120 ? 5 : stage.min >= 80 ? 4 : stage.min >= 50 ? 3 : stage.min >= 25 ? 2 : stage.min >= 10 ? 1 : 0;
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 96 96');
  svg.setAttribute('width',String(size));
  svg.setAttribute('height',String(size));
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',stage.label);
  svg.style.display='block';
  svg.style.margin='0 auto 8px';
  svg.style.overflow='visible';
  svg.innerHTML = stageArt[index];
  return svg;
}

function buildGrowthTreeCard() {
  const tree = getTreeStage();
  const cardEl = card({padding:'18px',marginBottom:'12px',textAlign:'center'});
  cardEl.classList.add('profile-growth-tree-card');
  cardEl.appendChild(h('div',{style:{fontWeight:'700',fontSize:'15px',color:C.txt,marginBottom:'12px'}},'🌳 我的成长树'));
  cardEl.appendChild(buildGrowthStageIllustration(tree,82));
  cardEl.appendChild(h('div',{style:{fontWeight:'700',fontSize:'16px',color:C.brown,marginBottom:'4px'}},tree.label));
  cardEl.appendChild(h('div',{style:{fontSize:'12px',color:C.sub,marginBottom:'12px'}},tree.hint));
  const progWrap = h('div',{style:{height:'6px',background:C.border,borderRadius:'3px',overflow:'hidden',maxWidth:'280px',margin:'0 auto 4px'}});
  const nextStage = TREE_STAGES.find(s=>s.min>tree.pts) || {min:tree.pts+1};
  const prevStage = [...TREE_STAGES].reverse().find(s=>s.min<=tree.pts) || TREE_STAGES[0];
  const pct = Math.min(100, ((tree.pts-prevStage.min)/(nextStage.min-prevStage.min))*100);
  progWrap.appendChild(h('div',{style:{height:'100%',width:`${pct}%`,background:'linear-gradient(90deg,#C8894A,#A06830)',borderRadius:'3px',transition:'width .5s'}}));
  cardEl.appendChild(progWrap);
  cardEl.appendChild(h('div',{style:{fontSize:'10px',color:C.light}},'🌿 关怀值 '+tree.pts+' · 下一阶段还需 '+(nextStage.min-tree.pts)+' 点'));
  return cardEl;
}
function buildBadgesCard() {
  const ach = loadAchievements();
  const earnedBadges = ach.badges || [];
  const badgeCard = card({padding:'0',marginBottom:'12px',overflow:'hidden'});
  badgeCard.classList.add('profile-badges-card');

  const badgeHeader = h('div',{class:'profile-badges-header',style:{display:'flex',alignItems:'center',gap:'10px',padding:'14px 16px',cursor:'pointer',userSelect:'none',transition:'background .15s'}});
  badgeHeader.appendChild(h('span',{style:{fontSize:'22px',flexShrink:'0'}},'🏅'));
  badgeHeader.appendChild(h('span',{style:{fontWeight:'700',fontSize:'14px',color:C.txt,flex:'1'}},'我的徽章'));
  badgeHeader.appendChild(h('span',{style:{fontSize:'11px',color:C.sub,whiteSpace:'nowrap'}},'已解锁 '+earnedBadges.length+' 枚'));
  const badgeArrow = h('span',{style:{fontSize:'13px',color:C.sub,transition:'transform .25s',flexShrink:'0'}},'▼');
  badgeHeader.appendChild(badgeArrow);
  badgeCard.appendChild(badgeHeader);

  const badgeBody = h('div',{style:{padding:'0 16px 16px',display:'none',borderTop:`1px solid ${C.border}`}});
  badgeBody.appendChild(h('div',{style:{fontSize:'11px',color:C.sub,margin:'10px 0 4px'}},'完成对应任务即可解锁，快来看看你还差多少吧'));
  const badgeTiers = [
    {label:'⭐ 基础徽章', items: BADGES.filter(b=>!b.tier || b.tier===1)},
    {label:'🌟 进阶徽章', items: BADGES.filter(b=>b.tier===2)},
  ];
  badgeTiers.forEach(tier => {
    badgeBody.appendChild(h('div',{style:{fontSize:'12px',fontWeight:'700',color:C.brown,margin:'10px 0 8px'}},tier.label));
    const grid = h('div',{class:'profile-badges-grid',style:{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:'8px',marginBottom:'8px'}});
    tier.items.forEach(b => {
      const isEarned = earnedBadges.includes(b.id);
      const prog = getBadgeProgress(b.id, ach);
      const pct = Math.min(100, (prog.current/prog.target)*100);
      const item = h('div',{style:{padding:'10px',borderRadius:'12px',background:isEarned?C.brownL:C.bg,border:`1.5px solid ${isEarned?C.brown:C.border}`,opacity:isEarned?'1':'0.75',transition:'all .2s'}});
      const hdr = h('div',{style:{display:'flex',alignItems:'center',gap:'6px',marginBottom:'6px'}});
      hdr.appendChild(iconEl(b.ic,30,{filter:isEarned?'none':'grayscale(.35)',opacity:isEarned?'1':'.72'}));
      hdr.appendChild(h('span',{style:{fontSize:'12px',fontWeight:'700',color:isEarned?C.brown:C.sub,flex:'1'}},b.name));
      if (isEarned) hdr.appendChild(h('span',{style:{fontSize:'10px',color:C.brown,fontWeight:'600'}},'✓'));
      item.appendChild(hdr);
      item.appendChild(h('div',{style:{fontSize:'10px',color:C.sub,lineHeight:'1.5',marginBottom:'6px'}},b.condition));
      if (!isEarned) {
        const progress = h('div',{style:{height:'4px',background:C.border,borderRadius:'2px',overflow:'hidden'}});
        progress.appendChild(h('div',{style:{height:'100%',width:`${pct}%`,background:C.brown,borderRadius:'2px',transition:'width .3s'}}));
        item.appendChild(progress);
        item.appendChild(h('div',{style:{fontSize:'10px',color:C.light,marginTop:'3px',textAlign:'right'}},`${prog.current}/${prog.target} ${prog.unit}`));
      } else {
        item.appendChild(h('div',{style:{fontSize:'10px',color:C.brown,fontWeight:'600',marginTop:'2px'}},'已解锁'));
      }
      grid.appendChild(item);
    });
    badgeBody.appendChild(grid);
  });
  badgeCard.appendChild(badgeBody);

  // 默认收纳，用户可随时展开查看。
  let badgeOpen = false;
  badgeHeader.onclick = () => {
    badgeOpen = !badgeOpen;
    badgeBody.style.display = badgeOpen ? 'block' : 'none';
    badgeArrow.style.transform = badgeOpen ? 'rotate(180deg)' : '';
    badgeHeader.style.background = badgeOpen ? C.hoverBg : '';
  };
  badgeHeader.onmouseenter = () => { if(!badgeOpen) badgeHeader.style.background = C.hoverBg; };
  badgeHeader.onmouseleave = () => { if(!badgeOpen) badgeHeader.style.background = ''; };
  return badgeCard;
}

function renderMood() {
  const {moodSel, moodNote, moodSaved, moodDiaries, activeRelax} = state;
  if(activeRelax==='breath') return renderBreathing();
  if(activeRelax==='meditate') return renderMeditation();
  if(activeRelax==='gratitude') return renderGratitude();
  if(activeRelax==='doodle') return renderDoodle();

  const wrap = h('div',{class:'lx-page lx-page--mood'});
  const inner = h('div',{class:'mood-page-inner'});
  inner.appendChild(banner('g-rose','MOOD JOURNAL · 心情馆','记录每一刻的你',['日记 · 打卡 · 放松练习'],'🌸'));

  // 心情馆聚焦情绪记录、趋势与放松练习；成长成果统一放入个人中心。
  const dashboard = h('div',{class:'mood-dashboard-grid mood-content-stack'});
  const moodJournalColumn = h('div',{class:'mood-dashboard-column mood-journal-column'});

  // Mood checkin
  const mc = card({padding:'18px',marginBottom:'12px'});
  mc.classList.add('mood-checkin-card');
  mc.appendChild(h('div',{style:{fontWeight:'700',fontSize:'15px',color:C.txt,marginBottom:'2px'}},'今天感觉怎么样？'));
  mc.appendChild(h('div',{style:{fontSize:'12px',color:C.sub,marginBottom:'14px'}},'每天30秒，慢慢了解自己'));
  const todayStr = new Date().toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'});
  const todayEntry = state.moodDiaries.find(d=>d.date===todayStr);
  // 回显：若 state 未设值但有今日记录，则从记录恢复
  const displayMood = moodSel || (todayEntry ? todayEntry.mood : null);
  const moodRow = h('div',{class:'mood-btns'});
  MOODS.forEach(m=>{
    const mb = h('button',{class:'mood-btn',style:{border:`2px solid ${displayMood?.lb===m.lb?m.col:C.border}`,background:displayMood?.lb===m.lb?m.col+'20':C.bg}},h('span',{style:{fontSize:'22px'}},m.em),h('span',{style:{fontSize:'10px',color:C.sub,fontWeight:'600'}},m.lb));
    mb.onclick=()=>setState({moodSel:m});
    moodRow.appendChild(mb);
  });
  mc.appendChild(moodRow);
  // textarea：不通过 h 的 value 属性设置（部分浏览器对未挂载 textarea 设 value 不可靠），改为创建后直接赋值
  const ta = h('textarea',{rows:'3',placeholder:'今天发生了什么？有什么想说的…（选填）',style:{width:'100%',padding:'10px 12px',borderRadius:'10px',border:`1.5px solid ${C.border}`,fontSize:'13px',lineHeight:'1.7',outline:'none',background:C.bg,color:C.txt,display:'block',marginBottom:'12px'}});
  // 回显笔记：优先用 state.moodNote，为空时回退到今日已保存的笔记
  ta.value = moodNote || (todayEntry ? (todayEntry.note || '') : '');
  ta.oninput = e => { state.moodNote = e.target.value; };
  mc.appendChild(ta);
  const btnLabel = todayEntry ? '✏️ 修改今天的心情' : '保存今天的心情 🌸';
  if (moodSaved) {
    const ok = h('div',{style:{textAlign:'center',padding:'8px',marginBottom:'8px',borderRadius:'10px',background:C.brownL,color:C.brown,fontSize:'13px',fontWeight:'600'}},'✅ 心情已记录！');
    mc.appendChild(ok);
  }
  mc.appendChild(btn(btnLabel,{width:'100%',padding:'14px',background:(displayMood||moodSel)?G_ROSE:C.border,color:'#fff',border:'none',borderRadius:'12px',fontSize:'14px',fontWeight:'700'},()=>{
    const selMood = state.moodSel || displayMood;
    if(!selMood) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'});
    if (todayEntry) {
      todayEntry.mood = selMood;
      todayEntry.note = state.moodNote.trim();
      todayEntry.time = timeStr;
      localStorage.setItem('lx_d',JSON.stringify(state.moodDiaries));
      setState({moodSaved:true,moodNote:''});
    } else {
      const e={id:Date.now(),mood:selMood,note:state.moodNote.trim(),date:todayStr,time:timeStr};
      const u=[e,...state.moodDiaries].slice(0,60);
      trackAction('mood'); localStorage.setItem('lx_d',JSON.stringify(u));
      setState({moodDiaries:u,moodSaved:true,moodNote:''});
    }
    setTimeout(()=>setState({moodSaved:false}),2000);
  }));
  moodJournalColumn.appendChild(mc);

  // ── 情绪趋势图（真实数据）──────────────────────────────────────
  const wc = card({padding:'18px',marginBottom:'12px'});
  wc.classList.add('mood-trend-card');
  // Build 7-day data from moodDiaries
  function getLast7Days() {
    const days = [];
    for(let i=6;i>=0;i--) {
      const d = new Date(); d.setDate(d.getDate()-i);
      const label = ['日','一','二','三','四','五','六'][d.getDay()];
      const dateStr = d.toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'});
      const entry = moodDiaries.find(e=>e.date===dateStr);
      days.push({label, dateStr, score: entry?entry.mood.sc:null, emoji: entry?entry.mood.em:null});
    }
    return days;
  }

  const chartCanvas = h('canvas',{id:'trend-canvas',width:'420',height:'140',style:{width:'100%',height:'auto',display:'block'}});
  wc.appendChild(chartCanvas);

  // Legend
  const legend = h('div',{style:{display:'flex',justifyContent:'center',gap:'12px',marginTop:'10px',flexWrap:'wrap'}});
  [{sc:5,em:'🥰',lb:'很好'},{sc:4,em:'😊',lb:'不错'},{sc:3,em:'😐',lb:'一般'},{sc:2,em:'😔',lb:'低落'},{sc:1,em:'🤢',lb:'糟糕'}].forEach(m=>{
    legend.appendChild(h('div',{style:{display:'flex',alignItems:'center',gap:'4px',fontSize:'11px',color:C.sub}},h('span',null,m.em),m.lb));
  });
  wc.appendChild(legend);

  // Hint if no data
  const hint = h('div',{id:'chart-hint',style:{textAlign:'center',fontSize:'12px',color:C.light,marginTop:'8px',display:'none'}},'记录几天心情后，这里会展示你的情绪变化 🌱');
  wc.appendChild(hint);

  function drawChart() {
    const canvas = document.getElementById('trend-canvas');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    const W=420, H=140, padL=20, padR=10, padT=16, padB=30;
    const cW=W-padL-padR, cH=H-padT-padB;
    ctx.clearRect(0,0,W,H);

    const days = getLast7Days();
    const hasData = days.some(d=>d.score!==null);
    const hintEl = document.getElementById('chart-hint');
    if(hintEl) hintEl.style.display = hasData?'none':'block';

    const slotW = cW/(days.length-1);
    const scoreToY = score => padT + cH - ((score-1)/4)*cH;

    // 五档情绪等级对应的水平参考线
    [1,2,3,4,5].forEach(score=>{
      const y = scoreToY(score);
      ctx.beginPath();
      ctx.strokeStyle = C.border;
      ctx.lineWidth = 1;
      ctx.moveTo(padL,y);
      ctx.lineTo(padL+cW,y);
      ctx.stroke();
    });

    // 仅绘制连续有记录的区段，避免跨越缺失日期制造误导性连线。
    let segment = [];
    const drawSegment = points => {
      if(!points.length) return;
      if(points.length > 1) {
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        points.slice(1).forEach(point=>ctx.lineTo(point.x,point.y));
        ctx.lineTo(points[points.length-1].x,padT+cH);
        ctx.lineTo(points[0].x,padT+cH);
        ctx.closePath();
        ctx.fillStyle = 'rgba(176,123,58,0.12)';
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        points.slice(1).forEach(point=>ctx.lineTo(point.x,point.y));
        ctx.strokeStyle = C.brown;
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    };

    days.forEach((day,index)=>{
      if(day.score!==null) {
        segment.push({x:padL+index*slotW,y:scoreToY(day.score)});
      } else if(segment.length) {
        drawSegment(segment);
        segment=[];
      }

      const x=padL+index*slotW;
      if(day.score!==null) {
        const y=scoreToY(day.score);
        ctx.beginPath();
        ctx.arc(x,y,5,0,Math.PI*2);
        ctx.fillStyle='#fff';
        ctx.fill();
        ctx.strokeStyle=C.brown;
        ctx.lineWidth=2;
        ctx.stroke();

        if(day.emoji) {
          ctx.font='11px serif';
          ctx.textAlign='center';
          ctx.fillText(day.emoji,x,y-10);
        }
      }
      ctx.fillStyle=C.sub;
      ctx.font='10px PingFang SC,sans-serif';
      ctx.textAlign='center';
      ctx.fillText(day.label,x,H-6);
    });
    if(segment.length) drawSegment(segment);
  }

  // Draw after mount
  setTimeout(drawChart, 30);
  moodJournalColumn.appendChild(wc);

  // Relax
  moodJournalColumn.appendChild(h('div',{class:'mood-section-title',style:{fontWeight:'700',fontSize:'15px',color:C.txt,marginBottom:'10px'}},'🕯️ 放松练习'));
  const relaxGrid = h('div',{class:'mood-relax-grid',style:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px',marginBottom:'16px'}});
  [{ic:'🫁',title:'呼吸放松',sub:'跟随引导深呼吸',id:'breath'},{ic:'🌌',title:'冥想引导',sub:'平静内心的练习',id:'meditate'},{ic:'🌻',title:'感恩日记',sub:'记录三件好事',id:'gratitude'},{ic:'🎨',title:'涂鸦释放',sub:'用画笔表达情绪',id:'doodle'}].forEach(r=>{
    const rc = card({padding:'16px',textAlign:'center',cursor:'pointer'});
    rc.onclick=()=>setState({activeRelax:r.id});
    rc.appendChild(iconEl(r.ic,46,{margin:'0 auto 6px'}));
    rc.appendChild(h('div',{style:{fontWeight:'600',fontSize:'13px',color:C.txt}},r.title));
    rc.appendChild(h('div',{style:{fontSize:'11px',color:C.sub,marginTop:'2px'}},r.sub));
    rc.appendChild(h('div',{style:{fontSize:'11px',color:C.brown,marginTop:'6px',fontWeight:'600'}},'点击进入 ›'));
    relaxGrid.appendChild(rc);
  });
  moodJournalColumn.appendChild(relaxGrid);
  dashboard.appendChild(moodJournalColumn);
  inner.appendChild(dashboard);

  // Diaries
  if(moodDiaries.length>0) {
    inner.appendChild(h('div',{class:'mood-diary-heading',style:{fontWeight:'700',fontSize:'15px',color:C.txt,marginBottom:'10px'}},'往期日记'));
    moodDiaries.forEach(d=>{
      const dc = card({padding:'12px 16px',marginBottom:'8px',display:'flex',alignItems:'flex-start',gap:'12px'});
      dc.classList.add('mood-diary-card');
      dc.appendChild(h('span',{style:{fontSize:'22px',flexShrink:'0',marginTop:'2px'}},MOODS.find(m=>m.lb===d.mood?.lb)?.em||'😐'));
      const info = h('div',{style:{flex:'1',minWidth:'0'}});
      info.appendChild(h('div',{style:{fontWeight:'600',fontSize:'13px',color:C.txt}},d.mood?.lb||'已记录'));
      if(d.note) info.appendChild(h('div',{style:{fontSize:'12px',color:C.sub,marginTop:'3px',lineHeight:'1.6',wordBreak:'break-word'}},d.note));
      info.appendChild(h('div',{style:{fontSize:'11px',color:C.light,marginTop:'4px'}},d.date+' '+d.time));
      dc.appendChild(info);
      inner.appendChild(dc);
    });
  }
  wrap.appendChild(inner);
  return wrap;
}

function renderProfile() {
  const p = state.userProfile;
  const wrap = h('div',{class:'lx-page lx-page--profile',style:{padding:'4px 0 20px'}});

  // Back button when coming from another page
  if (state.returnTo) {
    const backRow = h('div',{style:{marginBottom:'12px'}});
    backRow.appendChild(btn('← 返回',{padding:'6px 14px',borderRadius:'8px',border:'1px solid '+C.border,background:C.card,color:C.txt,fontSize:'13px',fontWeight:'600'},()=>{
      setState({page:state.returnTo,returnTo:null});
    }));
    wrap.appendChild(backRow);
  }

  const profileIntro = h('div',{class:'profile-intro'});
  profileIntro.appendChild(h('div',{class:'profile-eyebrow'},'YOUR PERSONAL SPACE'));
  profileIntro.appendChild(h('h2',{class:'profile-page-title'},'个人中心'));
  profileIntro.appendChild(h('p',{class:'profile-page-subtitle'},'整理你的个人档案，回看每一次自我探索与成长。'));
  wrap.appendChild(profileIntro);

  const growthSection = h('section',{class:'profile-growth-section'});
  const growthHeading = h('div',{class:'profile-section-heading'});
  growthHeading.appendChild(h('div',{class:'profile-eyebrow'},'YOUR GROWTH JOURNEY'));
  growthHeading.appendChild(h('h3',{class:'profile-section-title'},'成长记录'));
  growthHeading.appendChild(h('p',{class:'profile-section-subtitle'},'每一次探索、记录与倾听，都在成为更好的自己。'));
  growthSection.appendChild(growthHeading);
  const growthGrid = h('div',{class:'profile-growth-grid'});
  growthGrid.appendChild(buildGrowthTreeCard());
  growthGrid.appendChild(buildBadgesCard());
  growthSection.appendChild(growthGrid);
  wrap.appendChild(growthSection);

  if (!p) {
    const emptyCard = card({padding:'24px',textAlign:'center'});
    emptyCard.classList.add('profile-empty-card');
    emptyCard.appendChild(h('div',{style:{fontSize:'48px',marginBottom:'12px'}},'📋'));
    emptyCard.appendChild(h('h2',{style:{fontWeight:'700',fontSize:'18px',color:C.txt,marginBottom:'8px'}},'创建你的个人档案'));
    emptyCard.appendChild(h('p',{style:{fontSize:'13px',color:C.sub,marginBottom:'20px',lineHeight:'1.7'}},'完善个人信息后，AI将为你提供更个性化的陪伴和建议。所有数据仅保存在本地，随时可以修改或删除。'));
    emptyCard.appendChild(btn('开始填写',{width:'100%',padding:'14px',background:G_BROWN,color:'#fff',border:'none',borderRadius:'14px',fontSize:'15px',fontWeight:'700'},()=>{
      const initProfile = {nickname:'',age:'',gender:'',grade:'',major:'',concerns:[],bio:'',testHistory:[],createdAt:new Date().toISOString()};
      saveProfile(initProfile);
      render();
    }));
    wrap.appendChild(emptyCard);
    return wrap;
  }

  const formCard = card({padding:'20px',marginBottom:'12px'});
  formCard.classList.add('profile-form-card');
  const profileHeading = h('div',{style:{fontWeight:'700',fontSize:'16px',color:C.txt,marginBottom:'16px',display:'flex',alignItems:'center',gap:'8px'}});
  profileHeading.append(uiIcon('user',18),document.createTextNode('个人档案'));
  formCard.appendChild(profileHeading);

  const fields = [
    {key:'nickname',label:'昵称',placeholder:'给自己取个名字',type:'text'},
    {key:'age',label:'年龄',placeholder:'18',type:'number'},
    {key:'gender',label:'性别',type:'select',options:['男','女']},
    {key:'grade',label:'年级',type:'select',options:['大一','大二','大三','大四','研一','研二','研三','博士','其他']},
    {key:'major',label:'专业',placeholder:'计算机科学/心理学/...',type:'text'},
    {key:'bio',label:'个性签名',placeholder:'一句话介绍自己（可选）',type:'text'},
  ];

  fields.forEach(f=>{
    const row = h('div',{class:'profile-field',style:{marginBottom:'14px'}});
    row.appendChild(h('div',{style:{fontSize:'13px',fontWeight:'600',color:C.sub,marginBottom:'5px'}},f.label));
    let inp;
    if(f.type === 'select' && f.options) {
      // 下拉选择框
      inp = h('select',{style:{width:'100%',padding:'10px 14px',borderRadius:'10px',border:'1.5px solid '+C.border,fontSize:'14px',outline:'none',background:C.bg,color:C.txt,fontFamily:'inherit',cursor:'pointer'}});
      // 添加默认空选项
      const defaultOpt = h('option',{value:''},'请选择');
      inp.appendChild(defaultOpt);
      f.options.forEach(opt=>{
        const option = h('option',{value:opt},opt);
        if(p[f.key] === opt) option.selected = true;
        inp.appendChild(option);
      });
      inp.onchange = e=>updateProfile({[f.key]:e.target.value});
    } else {
      // 普通输入框
      inp = h('input',{style:{width:'100%',padding:'10px 14px',borderRadius:'10px',border:'1.5px solid '+C.border,fontSize:'14px',outline:'none',background:C.bg,color:C.txt},placeholder:f.placeholder||'',type:f.type||'text',value:p[f.key]||''});
      inp.onchange = e=>updateProfile({[f.key]:e.target.value.trim()});
    }
    row.appendChild(inp);
    formCard.appendChild(row);
  });

  // Concerns multi-select
  const concernRow = h('div',{class:'profile-concerns',style:{marginBottom:'14px'}});
  concernRow.appendChild(h('div',{style:{fontSize:'13px',fontWeight:'600',color:C.sub,marginBottom:'5px'}},'关注议题（可多选）'));
  const concernTags = ['学业压力','情感困扰','人际关系','家庭问题','焦虑管理','抑郁情绪','自我认知','睡眠问题','职业迷茫','个人成长'];
  const tagRow = h('div',{style:{display:'flex',gap:'6px',flexWrap:'wrap'}});
  concernTags.forEach(tag=>{
    const isActive = (p.concerns||[]).includes(tag);
    const tb = btn(tag,{padding:'5px 12px',borderRadius:'14px',fontSize:'12px',fontWeight:'600',border:'1.5px solid '+(isActive?C.brown:C.border),background:isActive?C.brownL:C.card,color:isActive?C.brown:C.sub},()=>{
      const cur = state.userProfile?.concerns || [];
      const wasActive = cur.includes(tag);
      const next = wasActive ? cur.filter(t=>t!==tag) : [...cur,tag];
      updateProfile({concerns:next});
      // 局部 DOM 更新，不触发全局重绘
      const nowActive = next.includes(tag);
      tb.style.border = '1.5px solid '+(nowActive?C.brown:C.border);
      tb.style.background = nowActive?C.brownL:C.card;
      tb.style.color = nowActive?C.brown:C.sub;
    });
    tagRow.appendChild(tb);
  });
  concernRow.appendChild(tagRow);
  formCard.appendChild(concernRow);

  const saveBtn = btn('保存档案',{width:'100%',padding:'14px',background:G_BROWN,color:'#fff',border:'none',borderRadius:'14px',fontSize:'15px',fontWeight:'700',display:'inline-flex',alignItems:'center',justifyContent:'center',gap:'8px'},()=>{
    // 已经通过 onchange 实时保存，这里给视觉反馈
    saveBtn.replaceChildren(uiIcon('check',18),document.createTextNode('已保存'));
    saveBtn.style.opacity = '0.85';
    setTimeout(()=>{
      saveBtn.replaceChildren(uiIcon('save',18),document.createTextNode('保存档案'));
      saveBtn.style.opacity='1';
    },1500);
  });
  saveBtn.prepend(uiIcon('save',18));
  formCard.appendChild(saveBtn);

  const deleteProfileBtn = btn('删除档案',{width:'100%',padding:'12px',background:'none',color:'#B87979',border:'1.5px solid #D9BABA',borderRadius:'14px',fontSize:'14px',fontWeight:'600',marginTop:'8px',display:'inline-flex',alignItems:'center',justifyContent:'center',gap:'7px'},()=>{
    if(confirm('确定删除个人档案吗？测试记录将一并清除。')){
      state.userProfile = null;
      try{localStorage.removeItem('lx_profile');}catch{}
      render();
    }
  });

  deleteProfileBtn.prepend(uiIcon('trash',15));
  formCard.appendChild(deleteProfileBtn);

  wrap.appendChild(formCard);

  // Test history: collapsible section, collapsed by default to keep the profile concise.
  if(p.testHistory && p.testHistory.length>0){
    const historyCard = card({padding:'0',marginTop:'18px',marginBottom:'8px',overflow:'hidden'});
    historyCard.classList.add('profile-history-card');
    const historyHeader = h('div',{class:'profile-history-header',style:{display:'flex',alignItems:'center',gap:'10px',padding:'14px 16px',cursor:'pointer',userSelect:'none',transition:'background .15s'}});
    historyHeader.appendChild(h('span',{style:{fontSize:'21px',flexShrink:'0'}},'📊'));
    historyHeader.appendChild(h('span',{style:{fontWeight:'700',fontSize:'14px',color:C.txt,flex:'1'}},'测试历史'));
    historyHeader.appendChild(h('span',{style:{fontSize:'11px',color:C.sub,whiteSpace:'nowrap'}},p.testHistory.length+' 次测评'));
    const historyArrow = h('span',{style:{fontSize:'13px',color:C.sub,transition:'transform .25s',flexShrink:'0'}},'▼');
    historyHeader.appendChild(historyArrow);
    historyCard.appendChild(historyHeader);

    const historyBody = h('div',{style:{display:'none',padding:'0 12px 8px',borderTop:`1px solid ${C.border}`}});
    [...p.testHistory].reverse().forEach(t=>{
      const tc = h('div',{style:{padding:'12px 4px',display:'flex',alignItems:'center',gap:'12px',borderBottom:`1px solid ${C.border}`}});
      tc.appendChild(h('div',{style:{fontSize:'22px',flexShrink:'0'}},'📋'));
      const info = h('div',{style:{flex:'1',minWidth:'0'}});
      info.appendChild(h('div',{style:{fontWeight:'600',fontSize:'13px',color:C.txt}},t.testName));
      info.appendChild(h('div',{style:{fontSize:'11px',color:C.sub,marginTop:'2px'}},t.resultTitle+' · '+(t.resultTag||'')));
      info.appendChild(h('div',{style:{fontSize:'10px',color:C.light,marginTop:'2px'}},t.date));
      tc.appendChild(info);
      historyBody.appendChild(tc);
    });
    historyCard.appendChild(historyBody);

    let historyOpen = false;
    historyHeader.onclick = () => {
      historyOpen = !historyOpen;
      historyBody.style.display = historyOpen ? 'block' : 'none';
      historyArrow.style.transform = historyOpen ? 'rotate(180deg)' : '';
      historyHeader.style.background = historyOpen ? C.hoverBg : '';
    };
    historyHeader.onmouseenter = () => { if(!historyOpen) historyHeader.style.background = C.hoverBg; };
    historyHeader.onmouseleave = () => { if(!historyOpen) historyHeader.style.background = ''; };
    wrap.appendChild(historyCard);
  }

  return wrap;
}

function renderAbout() {
  const wrap = h('div',{class:'lx-page lx-page--about'});
  // ── Hero banner ──
  const banner2 = h('div',{class:'about-hero-banner',style:{
    borderRadius:'18px', overflow:'hidden', marginBottom:'24px',
    background:'linear-gradient(125deg,#DDEBE5 0%,#D1E3DC 55%,#C8DED9 100%)',
    padding:'36px 36px', display:'flex', alignItems:'center', gap:'28px', position:'relative'
  }});
  // Decorative blobs
  const blob1 = h('div',{style:{position:'absolute',top:'-30px',right:'-30px',width:'160px',height:'160px',borderRadius:'50%',background:'rgba(255,255,255,0.24)',pointerEvents:'none'}});
  const blob2 = h('div',{style:{position:'absolute',bottom:'-40px',right:'120px',width:'120px',height:'120px',borderRadius:'50%',background:'rgba(255,255,255,0.16)',pointerEvents:'none'}});
  banner2.appendChild(blob1); banner2.appendChild(blob2);
  // Icon block
  const iconWrap = h('div',{class:'about-hero-icon',style:{flexShrink:'0',width:'80px',height:'80px',borderRadius:'22px',background:'rgba(255,255,255,0.52)',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 4px 16px rgba(73,102,88,0.08)'}});
  iconWrap.innerHTML = '<img class="lx-brand-logo about-brand-logo" src="./assets/embedded/7602a8025b34.webp" alt="聆心 Logo">';
  banner2.appendChild(iconWrap);
  // Text block
  const textBlock = h('div',{class:'about-hero-copy',style:{flex:'1'}});
  textBlock.appendChild(h('div',{class:'about-hero-eyebrow',style:{fontSize:'11px',color:'#718A7E',letterSpacing:'3px',marginBottom:'6px',fontWeight:'600'}}, 'LINGXIN · 情绪陪伴'));
  textBlock.appendChild(h('h2',{class:'about-hero-title',style:{color:'#3E5A50',fontWeight:'900',fontSize:'28px',margin:'0 0 8px',letterSpacing:'-0.5px'}}, '聆心'));
  textBlock.appendChild(h('p',{class:'about-hero-subtitle',style:{color:'#4E6B60',fontSize:'14px',margin:'0 0 4px',lineHeight:'1.8'}}, '心灵同行，陪你慢慢变好'));
  textBlock.appendChild(h('p',{class:'about-hero-caption',style:{color:'#71867B',fontSize:'13px',margin:'0',lineHeight:'1.8'}}, '每一次倾诉，都是勇敢的选择'));
  banner2.appendChild(textBlock);
  // Tag pill
  const pill = h('div',{class:'about-hero-pill',style:{flexShrink:'0',padding:'8px 16px',borderRadius:'20px',background:'rgba(255,255,255,0.52)',border:'1px solid rgba(255,255,255,0.72)',color:'#587468',fontSize:'12px',fontWeight:'600',backdropFilter:'blur(4px)',alignSelf:'flex-start'}});
  pill.textContent = '🌿 非医疗 · 公益';
  banner2.appendChild(pill);
  wrap.appendChild(banner2);

  const inner = h('div',{style:{margin:'0 16px'}});

  // Stats - 实时数据
  const stats = card({display:'flex',overflow:'hidden',marginBottom:'12px'});
  function getStats() {
    // 对话次数：从 chat history 取
    let chatCount = 0;
    try { const h = JSON.parse(localStorage.getItem('lx_chat_history')||'[]'); chatCount = h.reduce((a,c)=>a+c.msgs.filter(m=>m.role==='user').length,0); } catch{}
    // 心情记录：从 diaries 取
    let moodCount = 0;
    try { moodCount = JSON.parse(localStorage.getItem('lx_d')||'[]').length; } catch{}
    // 使用天数：从首次使用日期计算
    let days = 1;
    try {
      let first = localStorage.getItem('lx_first_use');
      if(!first){ first = new Date().toISOString().slice(0,10); localStorage.setItem('lx_first_use', first); }
      days = Math.max(1, Math.ceil((Date.now() - new Date(first).getTime()) / 86400000));
    } catch{}
    return [{n:String(chatCount),l:'对话次数'},{n:String(moodCount),l:'心情记录'},{n:String(days),l:'使用天数'}];
  }
  getStats().forEach((s,i)=>{
    const col = h('div',{style:{flex:'1',padding:'16px 8px',textAlign:'center',borderRight:i<2?`1px solid ${C.border}`:'none'}});
    col.appendChild(h('div',{class:'about-stat-number',style:{fontSize:'22px',fontWeight:'800',color:C.green}},s.n));
    col.appendChild(h('div',{style:{fontSize:'11px',color:C.sub,marginTop:'2px'}},s.l));
    stats.appendChild(col);
  });
  inner.appendChild(stats);

  // Mission
  const mission = h('div',{class:'about-mission-card',style:{background:C.greenL,borderRadius:'14px',padding:'20px 24px',border:`1px solid ${C.border}`,marginBottom:'12px'}});
  mission.appendChild(h('div',{class:'about-mission-heading',style:{display:'flex',alignItems:'center',gap:'6px',marginBottom:'10px'}},iconEl('🌿',20),h('span',{style:{fontWeight:'700',color:C.green}},'我们的使命')));
  mission.appendChild(h('p',{class:'about-mission-copy',style:{margin:'0',fontSize:'13px',color:C.txt,lineHeight:'2'}},'聆心致力于让每一位大学生都能方便地获得心理健康支持。我们相信，每一个人都值得被温柔对待，每一次倾诉都应该有人认真聆听。'));
  inner.appendChild(mission);

  // Info items
  const infoCard = card({overflow:'hidden',marginBottom:'12px'});
  [
    {ic:'👥',lb:'团队介绍',sub:'我们是一群热爱心理健康事业的大学生开发者，用技术传递温暖'},
    {ic:'📧',lb:'联系方式 · 邮箱',sub:'hual54462@gmail.com'},
    {ic:'📞',lb:'联系方式 · 电话',sub:'19712252959'},
    {ic:'✨',lb:'特别鸣谢',sub:'感谢所有支持我们的用户(*￣3￣)╭💕'},
  ].forEach((it,i,arr)=>{
    const row = h('div',{style:{display:'flex',alignItems:'center',gap:'12px',padding:'14px 16px',borderBottom:i<arr.length-1?`1px solid ${C.border}`:'none'}});
    row.appendChild(iconEl(it.ic,28,{flexShrink:'0'}));
    const info = h('div',{style:{flex:'1'}});
    info.appendChild(h('div',{style:{fontSize:'14px',color:C.txt,fontWeight:'600'}},it.lb));
    info.appendChild(h('div',{style:{fontSize:'12px',color:C.sub,marginTop:'2px'}},it.sub));
    row.appendChild(info);
    infoCard.appendChild(row);
  });
  inner.appendChild(infoCard);

  // Version info
  const verCard = card({overflow:'hidden',marginBottom:'12px'});
  // 使用指南 —— 单独做成 button 确保可点击
  const guideBtn = h('button',{style:{
    display:'flex',alignItems:'center',gap:'12px',padding:'14px 16px',
    borderBottom:`1px solid ${C.border}`,width:'100%',background:'none',
    border:'none',borderLeft:'none',borderRight:'none',borderTop:'none',
    cursor:'pointer',textAlign:'left',fontFamily:'inherit',
    transition:'background .18s'
  }});
  guideBtn.appendChild(h('span',{style:{fontSize:'18px'}},'📖'));
  guideBtn.appendChild(h('span',{style:{flex:'1',fontSize:'14px',color:C.brown,fontWeight:'600'}},'使用指南'));
  guideBtn.appendChild(h('span',{style:{fontSize:'12px',color:C.sub}},'›'));
  guideBtn.onclick = () => showOnboarding();
  guideBtn.onmouseenter = () => { guideBtn.style.background = C.brownL; };
  guideBtn.onmouseleave = () => { guideBtn.style.background = ''; };
  verCard.appendChild(guideBtn);

  [{ic:'🔒',lb:'数据存储方式',r:'仅本地'},{ic:'📟',lb:'当前版本',r:'最新版'}].forEach((it,i)=>{
    const row = h('div',{style:{display:'flex',alignItems:'center',gap:'12px',padding:'14px 16px',borderBottom:i<1?`1px solid ${C.border}`:'none'}});
    row.appendChild(iconEl(it.ic,28));
    row.appendChild(h('span',{style:{flex:'1',fontSize:'14px',color:C.txt,fontWeight:'500'}},it.lb));
    row.appendChild(h('span',{style:{fontSize:'12px',color:C.sub}},it.r));
    verCard.appendChild(row);
  });
  inner.appendChild(verCard);

  // Hotlines
  const hotCard = card({overflow:'hidden',marginBottom:'12px'});
  [{ic:'🆘',lb:'全国心理援助热线',r:'12356'},{ic:'🧩',lb:'安徽心理危机热线',r:'0551-63666903'}].forEach((it,i)=>{
    const row = h('div',{style:{display:'flex',alignItems:'center',gap:'12px',padding:'14px 16px',borderBottom:i===0?`1px solid ${C.border}`:'none'}});
    row.appendChild(h('span',{style:{fontSize:'18px'}},it.ic));
    row.appendChild(h('span',{style:{flex:'1',fontSize:'14px',color:C.txt,fontWeight:'500'}},it.lb));
    row.appendChild(h('span',{style:{fontSize:'12px',color:C.brown,fontWeight:'600'}},it.r));
    hotCard.appendChild(row);
  });
  inner.appendChild(hotCard);

  const footer = h('div',{style:{textAlign:'center',paddingTop:'8px',color:C.sub,fontSize:'12px',lineHeight:'2'}});
  footer.appendChild(h('div',null,'聆心是AI辅助工具，提供情感陪伴与支持'));
  footer.appendChild(h('div',{style:{fontWeight:'700',color:C.txt}},'不能替代专业心理咨询'));
  footer.appendChild(h('div',null,'如有严重困扰，请及时寻求专业帮助'));
  inner.appendChild(footer);
  wrap.appendChild(inner);
  return wrap;
}

// ─── MAIN RENDER ─────────────────────────────────────────────────────────────
const PAGE_META = {
  quiz:     {title:'趣测馆',     sub:'探索真实的你'},
  chat:     {title:'暖心窝',     sub:'AI 陪伴 · 随时倾听'},
  knowledge:{title:'知愈馆',     sub:'知识治愈心灵'},
  mood:     {title:'心情馆',     sub:'记录每一刻的你'},
  about:    {title:'关于我们',   sub:'聆心'},
  profile:  {title:'个人档案',   sub:'你的心理画像'},
};
const NAV_ITEMS = [
  {id:'chat',ic:'💬',lb:'暖心窝'},
  {id:'quiz',ic:'🎭',lb:'趣测馆'},
  {id:'knowledge',ic:'📚',lb:'知愈馆'},
  {id:'mood',ic:'🌸',lb:'心情馆'},
  {id:'profile',ic:'🪞',lb:'个人中心'},
];

function navTo(id) {
  if (state.quizActive && !state.quizResult) saveQuizDraft();
  breathTimers.forEach(clearTimeout); breathTimers=[];
  setState({page:id,quizActive:null,quizResult:null,kDetail:null,activeRelax:null,returnTo:null});
}

// 子页面返回时的滚动位置记忆：{page, scroll}
let _returnScroll = null;

function render() {
  // ── Sidebar nav ──
  const sbNav = document.getElementById('sb-nav');
  if(sbNav) {
    sbNav.innerHTML = '';
    NAV_ITEMS.forEach(it=>{
      const btn2 = document.createElement('button');
      btn2.className = 'nav-item' + (state.page===it.id?' active':'');
      const ni2=document.createElement('span');ni2.className='ni';ni2.appendChild(iconEl(it.ic,25));
      const nl2=document.createElement('span');nl2.className='nl';nl2.textContent=it.lb;
      btn2.appendChild(ni2);btn2.appendChild(nl2);
      btn2.onclick = ()=>navTo(it.id);
      sbNav.appendChild(btn2);
    });
    const aboutBtn = document.createElement('button');
    aboutBtn.className = 'nav-item nav-item-secondary' + (state.page==='about'?' active':'');
    const aboutIcon = document.createElement('span');
    aboutIcon.className = 'ni';
    aboutIcon.appendChild(iconEl('🌿',24));
    const aboutLabel = document.createElement('span');
    aboutLabel.className = 'nl';
    aboutLabel.textContent = '关于聆心';
    aboutBtn.appendChild(aboutIcon);
    aboutBtn.appendChild(aboutLabel);
    aboutBtn.onclick = ()=>navTo('about');
    sbNav.appendChild(aboutBtn);
  }

  // ── Mobile nav ──
  const mNav = document.getElementById('mobile-nav');
  if(mNav) {
    const hideNav = (state.page==='mood'&&state.activeRelax) ||
      (state.page==='quiz'&&(state.quizActive||state.quizResult)) || (state.page==='knowledge'&&state.kDetail);
    mNav.style.display = hideNav ? 'none' : '';
    mNav.innerHTML = '';
    NAV_ITEMS.forEach(it=>{
      const b = document.createElement('button');
      if(state.page===it.id) b.className='active';
      const mi3=document.createElement('span');mi3.className='mi';mi3.appendChild(iconEl(it.ic,24));mi3.style.filter=state.page===it.id?'none':'grayscale(60%) opacity(.7)';
      const ml3=document.createElement('span');ml3.className='ml';ml3.textContent=it.lb;
      b.appendChild(mi3);b.appendChild(ml3);
      if(state.page===it.id){const dot=document.createElement('div');dot.className='mdot';b.appendChild(dot);}
      b.onclick = ()=>navTo(it.id);
      mNav.appendChild(b);
    });
  }

  // ── Topbar title ──
  const isSubPage = state.quizActive||state.quizResult||state.kDetail||state.activeRelax;
  const meta = PAGE_META[state.page];
  const tbTitle = document.getElementById('tb-title');
  const tbSub = document.getElementById('tb-sub');
  const tbLeft = document.getElementById('tb-left');
  if(tbTitle) tbTitle.textContent = isSubPage ? (
    state.quizActive ? state.quizActive.title+'测试' :
    state.quizResult ? '测试结果' :
    state.kDetail ? state.kDetail.title :
    state.activeRelax==='breath' ? '🫁 呼吸放松' :
    state.activeRelax==='meditate' ? '🌌 冥想引导' :
    state.activeRelax==='gratitude' ? '🌻 感恩日记' :
    state.activeRelax==='doodle' ? '🎨 涂鸦释放' :
    meta.title
  ) : meta.title;
  if(tbSub) tbSub.textContent = isSubPage ? '' : meta.sub;

  // Back button in topbar (left side, before title)
  if(tbLeft) {
    const existBack = tbLeft.querySelector('.back-btn');
    if(existBack) existBack.remove();
    if(isSubPage) {
      const backB = document.createElement('button');
      backB.className = 'back-btn';
      const fromChat = state.returnTo === 'chat';
      backB.textContent = fromChat ? '← 返回对话' : '← 返回';
      backB.title = fromChat ? '回到暖心窝对话' : '返回上一页';
      backB.onclick = ()=>{
        if (state.quizActive && !state.quizResult) saveQuizDraft();
        breathTimers.forEach(clearTimeout); breathTimers=[];
        if(state.activeRelax) {
          setState({page:fromChat?'chat':state.page,activeRelax:null,breathPhase:null,breathCycle:0,medStarted:false,medStep:0,returnTo:null});
        } else if(state.kDetail) {
          setState({page:fromChat?'chat':state.page,kDetail:null,returnTo:null});
        } else if(state.quizResult) {
          setState({page:fromChat?'chat':state.page,quizActive:null,quizStep:0,quizAns:{},quizResult:null,returnTo:null});
        } else {
          setState({page:fromChat?'chat':state.page,quizActive:null,quizStep:0,quizAns:{},quizResult:null,returnTo:null});
        }
      };
      tbLeft.insertBefore(backB, tbLeft.firstChild);
    }
  }

  // ── Dark toggle sync ──
  const dtBtn = document.getElementById('dark-toggle-btn');
  const dtLabel = document.getElementById('dark-label');
  if(dtBtn) dtBtn.classList.toggle('on', state.darkMode);
  if(dtLabel) dtLabel.textContent = state.darkMode ? '深色' : '浅色';

  // ── Content ──
  const content = document.getElementById('content');
  if(!content) return;

  // 计算当前"场景键"：只有真正切换场景时才播放入场动画，避免同页面状态更新时的闪烁
  const sceneKey = [
    state.page,
    state.quizActive ? (state.quizActive.id||state.quizActive.title) : '',
    state.quizResult ? 'result' : '',
    state.kDetail ? state.kDetail.title : '',
    state.activeRelax || '',
    state.showHistory ? 'hist' : '',
  ].join('|');
  const sceneChanged = (content._sceneKey !== sceneKey);
  content._sceneKey = sceneKey;

  // 进入子页面前保存当前页面滚动位置，返回时恢复
  const prevScene = content._prevSceneKey || '';
  const prevHasSub = prevScene.split('|').slice(1).some(Boolean);
  const nowHasSub = sceneKey.split('|').slice(1).some(Boolean);
  if (!prevHasSub && nowHasSub && content.scrollTop > 0) {
    _returnScroll = {page: state.page, scroll: content.scrollTop};
  }
  content._prevSceneKey = sceneKey;

  content.innerHTML = '';
  const pages = {quiz:renderQuiz, chat:renderChat, knowledge:renderKnowledge, mood:renderMood, about:renderAbout, profile:renderProfile};
  const pageEl = pages[state.page]();
  // For chat, render directly into content without extra padding
  if(state.page==='chat') {
    content.style.padding = '0';
    content.style.overflow = 'hidden';
    content.style.display = 'flex';
    content.style.flexDirection = 'column';
    // 移动端：聊天区高度减去底部导航栏，防止输入框被遮住
    const isMobile = window.innerWidth <= 900;
    const mNav = document.getElementById('mobile-nav');
    const navVisible = isMobile && mNav && mNav.style.display !== 'none';
    const navH = navVisible ? (mNav.getBoundingClientRect().height || 65) : 0;
    const topbarH = isMobile ? 56 : 60;
    // 必须同时减去顶栏高度和底部导航高度，否则内容区会延伸到导航下方
    content.style.height = navH > 0 ? `calc(100vh - ${topbarH}px - ${navH}px)` : '';
    content.style.maxHeight = navH > 0 ? `calc(100vh - ${topbarH}px - ${navH}px)` : '';
  } else {
    content.style.padding = '';
    content.style.overflow = '';
    content.style.display = '';
    content.style.flexDirection = '';
    content.style.height = '';
    content.style.maxHeight = '';
  }
  // 只在场景切换时播放入场动画，同场景内的状态更新不播放，避免闪烁
  if(sceneChanged) pageEl.classList.add('page-enter');
  content.appendChild(pageEl);

  // 打开知愈馆文章时从顶部开始阅读，避免继承列表页的滚动位置。
  // 列表页原有滚动位置已保存在 _returnScroll，返回时仍会恢复。
  if (state.page === 'knowledge' && state.kDetail && !prevHasSub && nowHasSub) {
    content.scrollTop = 0;
  }

  // 从子页面返回时恢复之前的滚动位置
  if (prevHasSub && !nowHasSub) {
    if (_returnScroll && _returnScroll.page === state.page) {
      content.scrollTop = _returnScroll.scroll;
    }
    _returnScroll = null;
  }

  // 聊天页面自动滚动到底部
  if(state.page === 'chat') {
    setTimeout(() => {
      const msgsEl = document.querySelector('.chat-msgs');
      if (msgsEl) msgsEl.scrollTop = msgsEl.scrollHeight;
    }, 100);
  }
  // MBTI modal removed – click goes directly to full version
}

// ─── BOOT ─────────────────────────────────────────────────────────────────────
// roundRect polyfill for older browsers
if(!CanvasRenderingContext2D.prototype.roundRect){
  CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){
    const radii=Array.isArray(r)?r:[r,r,r,r];
    const [tl,tr,br,bl]=[radii[0],radii[1]||radii[0],radii[2]||radii[0],radii[3]||radii[1]||radii[0]];
    this.beginPath();
    this.moveTo(x+tl,y);
    this.lineTo(x+w-tr,y); this.quadraticCurveTo(x+w,y,x+w,y+tr);
    this.lineTo(x+w,y+h-br); this.quadraticCurveTo(x+w,y+h,x+w-br,y+h);
    this.lineTo(x+bl,y+h); this.quadraticCurveTo(x,y+h,x,y+h-bl);
    this.lineTo(x,y+tl); this.quadraticCurveTo(x,y,x+tl,y);
    this.closePath();
  };
}
if (state.chatMsgs.length===1 && state.chatMsgs[0].role==='ai' && state.chatMsgs[0].text==='想聊聊吗？') {
  state.chatMsgs[0].text = getGreeting();
}
render();

  // ── 移动端键盘弹起适配 ──
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
      const contentEl = document.getElementById('content');
      if (!contentEl || state.page !== 'chat') return;
      if (window.innerWidth > 900) return;
      const keyboardHeight = window.innerHeight - window.visualViewport.height;
      if (keyboardHeight > 100) {
        // 键盘弹起：内容区高度 = 可视区高度 - 顶栏56px（底部导航通常被键盘顶起）
        const h = Math.max(200, window.visualViewport.height - 56);
        contentEl.style.height = h + 'px';
        contentEl.style.maxHeight = h + 'px';
        setTimeout(() => {
          const msgsEl = document.querySelector('.chat-msgs');
          if (msgsEl) msgsEl.scrollTop = msgsEl.scrollHeight;
        }, 100);
      } else {
        // 键盘收起：恢复正常高度（减去顶栏和底部导航）
        const mNav = document.getElementById('mobile-nav');
        const navVisible = mNav && mNav.style.display !== 'none';
        const navH = navVisible ? (mNav.getBoundingClientRect().height || 65) : 0;
        if (navH > 0) {
          contentEl.style.height = `calc(100vh - 56px - ${navH}px)`;
          contentEl.style.maxHeight = `calc(100vh - 56px - ${navH}px)`;
        } else {
          contentEl.style.height = '';
          contentEl.style.maxHeight = '';
        }
      }
    });
  }

// Bind controls that were previously using classic-script inline handlers.
document.getElementById('dark-toggle-btn')?.addEventListener('click', () => {
  setState({ darkMode: !state.darkMode });
});
