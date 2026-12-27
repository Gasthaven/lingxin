import './styles/main.css';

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
const G_TEAL   = 'linear-gradient(135deg,#5BAEB0,#3E8E90,#2A6E72)';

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
    history: '<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5m4-1v5l3 2"/>'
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


// ─── MBTI 16 TYPE DEFINITIONS ────────────────────────────────────────────────
const MBTI_TYPES = {
  INTJ:{emoji:"♟️",name:"建筑师",desc:"你是富有想象力的战略家，拥有缜密的计划能力。你善于洞察事物的本质，用理性和远见规划未来。内心有强烈的求知欲和独立精神，对自己认定的目标坚定不移。"},
  INTP:{emoji:"🔬",name:"逻辑学家",desc:"你是灵活创新的思考者，对知识有纯粹的渴望。你善于发现事物间的逻辑关系，喜欢从不同角度分析问题。内心充满好奇心，对理论和概念有天然的热爱。"},
  ENTJ:{emoji:"👑",name:"指挥官",desc:"你是天生的领导者，勇敢果断，善于发现机遇并付诸行动。你具有强大的意志力和组织能力，能将复杂的问题拆解并高效推进。对目标有执着的追求。"},
  ENTP:{emoji:"💡",name:"辩论家",desc:"你是聪明好奇的思想者，喜欢挑战传统和探索可能。你思维敏捷，善于在辩论中发现新视角。面对问题时总能找到创造性的解决方案，享受智力碰撞的过程。"},
  INFJ:{emoji:"🌙",name:"提倡者",desc:"你是安静而坚定的理想主义者，拥有深刻的洞察力和同理心。你关注他人的成长和意义，内心有清晰的价值观。善于在复杂中看到方向，默默为心中的信念努力。"},
  INFP:{emoji:"🌸",name:"调停者",desc:"你是温柔真诚的理想主义者，内心世界丰富而深邃。你追求真实和意义，对情感有敏锐的感知。重视个人价值观，在创造和表达中找到自我，对重要的人事物全心全意。"},
  ENFJ:{emoji:"🤝",name:"主人公",desc:"你是富有魅力的引导者，善于鼓舞和关怀他人。你对人际关系有天生的敏感度，善于发现他人的潜力。充满使命感，乐于帮助他人成长，是团队的核心凝聚力。"},
  ENFP:{emoji:"✨",name:"竞选者",desc:"你是热情洋溢的创意者，对生活充满好奇和热情。你善于发现生活中的可能性和美好，思维开阔灵活。在社交中充满感染力，追求自由和真实，是天生的沟通者。"},
  ISTJ:{emoji:"📋",name:"物流师",desc:"你是踏实可靠的实际主义者，重视秩序和事实。你有强烈的责任感和执行力，言出必行。善于用经验和逻辑解决问题，是值得信赖的伙伴，为团队提供稳定性。"},
  ISFJ:{emoji:"🛡️",name:"守卫者",desc:"你是温暖细致的守护者，默默关心身边每一个人。你善于关注细节和他人的需求，有很强的耐心和奉献精神。重视和谐与稳定，是身边人信赖的温暖港湾。"},
  ESTJ:{emoji:"⚙️",name:"总经理",desc:"你是务实高效的管理者，善于组织和推进事务。你重视规则和效率，有出色的执行力和决断力。对责任有清晰的认知，擅长将混乱化为秩序，是天生的管理者。"},
  ESFJ:{emoji:"💝",name:"执政官",desc:"你是热心周到的协调者，善于营造和谐的氛围。你对他人的需求高度敏感，乐于提供帮助和支持。重视传统和关系，是团队的润滑剂，让身边的人感到被关怀和温暖。"},
  ISTP:{emoji:"🔧",name:"鉴赏家",desc:"你是灵活务实的探索者，善于用双手和工具解决问题。你喜欢拆解和了解事物的运作方式，在实践中学习。冷静理性，面对突发状况能迅速反应，享受自由和冒险。"},
  ISFP:{emoji:"🎨",name:"探险家",desc:"你是温和敏感的艺术家，对美和情感有敏锐的感知。你重视当下的体验和个人的自由，不喜欢被规则束缚。善于发现生活中的美，用独特的方式表达自我，温柔而有力量。"},
  ESTP:{emoji:"⚡",name:"企业家",desc:"你是精力充沛的行动派，善于在当下抓住机会。你思维敏捷，喜欢直接体验和冒险。面对挑战时充满热情，善于随机应变，在社交和行动中找到能量，是天生的实干家。"},
  ESFP:{emoji:"🎉",name:"表演者",desc:"你是热情洋溢的享乐主义者，善于享受和创造快乐。你对生活充满热爱，在人群中如鱼得水。审美敏锐，善于发现当下的美好，用活力和感染力让周围的人也感到快乐。"},
};

// ─── MBTI 维度映射（题号→维度）── 选项0,1偏向第一极；选项2,3偏向第二极 ──────────────
const MBTI_DIM_MAP = [
  // E/I (0-14): 15题
  'EI','EI','EI','EI','EI','EI','EI','EI','EI','EI','EI','EI','EI','EI','EI',
  // S/N (15-25): 11题
  'SN','SN','SN','SN','SN','SN','SN','SN','SN','SN','SN',
  // T/F (26-36): 11题
  'TF','TF','TF','TF','TF','TF','TF','TF','TF','TF','TF',
  // J/P (37-48): 12题
  'JP','JP','JP','JP','JP','JP','JP','JP','JP','JP','JP','JP',
  // E/I 补充 (49-51): 3题
  'EI','EI','EI',
  // S/N 补充 (52-55): 4题
  'SN','SN','SN','SN',
  // T/F 补充 (56-57): 2题
  'TF','TF',
  // J/P 补充 (58-59): 2题
  'JP','JP',
];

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
  chatHistory: (() => { try { return JSON.parse(localStorage.getItem("lx_chat_history")||"[]"); } catch{ return []; } })(),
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



// ─── QUIZ DATA ────────────────────────────────────────────────────────────────
const QUIZZES = [
  {id:"mbti",ic:"🌈",title:"MBTI 风格偏好探索",count:"60题",time:"约20分钟",color:"#E8A030",free:true,
   get questions(){ return MBTI_FULL_QUESTIONS; },
   results:[]},
  {id:"stress",ic:"🌊",title:"压力自测",count:"12题",time:"约5分钟",color:"#4A8A70",free:true,
   questions:[
    {q:"最近一周，你的睡眠质量如何？",opts:["很好，睡得很香","还行，偶尔难入睡","时好时坏，不稳定","很差，经常失眠或早醒"]},
    {q:"面对待办清单，你的感受是？",opts:["有条不紊，从容应对","有点紧张但基本可控","焦虑，不知从哪开始","完全不想面对，拖着"]},
    {q:"最近有没有感到身体疲惫？",opts:["很少，精力充沛","偶尔","经常感到乏力","几乎一直疲惫"]},
    {q:"你能享受自己的爱好和休闲时光吗？",opts:["完全可以，很投入","大部分时候可以","有时还会分心或愧疚","很难放松，脑子停不下来"]},
    {q:"最近情绪状态如何？",opts:["总体平稳，心态好","偶有起伏，能调节","波动较大，容易烦躁","感觉很难控制自己的情绪"]},
    {q:"最近是否对以前喜欢的事失去兴趣？",opts:["没有，一如既往","偶尔提不起劲","挺明显的，很多事懒得做","几乎所有事都提不起兴趣"]},
    {q:"你和身边朋友/家人的关系近期怎样？",opts:["很好，有充分的交流","正常，没什么特别","有点疏远，不太想社交","刻意回避，不想接触人"]},
    {q:"面对即将来临的考试/作业/任务，你会…",opts:["提前计划，稳步推进","临近才紧张起来","一想到就焦虑拖延","已经麻木，能拖则拖"]},
    {q:"你最近有没有出现头痛、胃不舒服、肌肉紧张等身体症状？",opts:["没有","偶尔","比较频繁","几乎每天都有"]},
    {q:"睡前你的脑子是什么状态？",opts:["很快放松，容易入睡","偶尔会想事情","经常反复想事，难以平静","几乎每晚都思绪纷飞"]},
    {q:"你觉得自己目前的状态可以应对日常挑战吗？",opts:["完全可以，游刃有余","大部分时候可以","有些力不从心","感觉快撑不住了"]},
    {q:"如果用一句话描述你现在的状态，哪句最贴近？",opts:["挺好的，生活有节奏","有点累，但还能撑","已经很疲惫了，需要休息","感觉被压垮了"]},
   ],
   results:[
    {range:[0,8],title:"近期压力相关困扰较少",tag:"自查参考得分：0—8（非标准分）",desc:"最近一周，你报告的紧绷、疲惫和压力影响相对较少。继续保持让自己恢复精力的节奏，也记得为学习之外的生活留一点空间。"},
    {range:[9,17],title:"出现一些压力信号",tag:"自查参考得分：9—17（非标准分）",desc:"你可能同时惦记着不少事情，休息时也不容易完全放松。试着挑出眼下最重要的一两件事，拆成小步骤推进，并给自己安排真正不被打扰的休息时间。"},
    {range:[18,26],title:"压力影响值得关注",tag:"自查参考得分：18—26（非标准分）",desc:"你的回答显示紧绷、疲惫或回避等体验出现得比较频繁。可以先减少一部分非必要负担，也和信任的人谈谈目前最难的部分；不必等到撑不住才寻求帮助。"},
    {range:[27,36],title:"近期报告的压力相关困扰较多",tag:"自查参考得分：27—36（非标准分）",desc:"这段时间你承受的压力可能已经影响到休息、专注和日常生活。请优先照顾基本需要，适当降低眼前负担，并尽快联系可信任的人或学校心理中心，获得实际支持。"},
   ]},
  {id:"eq",ic:"💛",title:"情绪能力自我观察",count:"12题",time:"约6分钟",color:"#E88820",free:true,
   questions:[
    {q:"朋友向你倾诉烦恼时，你通常的第一反应是…",opts:["立刻给出建议或解决方案","先认真倾听，问问他/她现在感受如何","分享自己的相似经历","帮他/她分析问题的对错"]},
    {q:"当你感到愤怒时，你一般会…",opts:["直接说出来，不憋着","先冷静一下，再考虑怎么处理","压下去，装作没事","把情绪写下来或用其他方式发泄"]},
    {q:"你能在多大程度上识别自己的情绪？",opts:["很清晰，知道自己在感受什么和为什么","大致知道，但说不太清楚","有时候说不清楚自己是什么感受","经常不知道自己为什么情绪不好"]},
    {q:"当团队中出现矛盾时，你会…",opts:["主动站出来调解，关注每个人的感受","保持中立，等双方冷静再说","支持自己认为对的一方","尽量回避，不想卷入"]},
    {q:"面对批评和否定，你通常…",opts:["先认真听，区分有没有道理再回应","内心会受影响，但能调整过来","很难接受，会陷入自我怀疑","立刻防御或反驳"]},
    {q:"你在多大程度上能感受到他人的情绪？",opts:["很敏感，能感受到别人没说出口的情绪","一般，明显的情绪能察觉","需要对方直接说出来才知道","通常关注不到别人的情绪变化"]},
    {q:"在压力很大的情况下，你能保持正常发挥吗？",opts:["基本可以，压力反而让我更专注","有时候可以，有时候会发挥失常","比较难，压力会明显影响我","很难，高压下容易慌乱"]},
    {q:"你和朋友/家人发生争吵后，通常会…",opts:["主动沟通，关注双方感受修复关系","等情绪平复后再沟通","等对方先开口","很久都放不下，影响比较大"]},
    {q:"你如何看待自己的情绪？",opts:["情绪是信号，值得被认真对待","情绪是负担，最好控制住","情绪无法控制，只能顺其自然","情绪是软弱的表现，尽量压制"]},
    {q:"当你帮助别人解决情绪问题后，你自己会…",opts:["感到充实，这是我擅长的","有些疲惫，需要恢复一下","有时会被对方情绪带着走","通常问题还没解决就不知道说什么了"]},
    {q:"你觉得自己能在不同情境下调整自己的行为和表达吗？",opts:["可以，我能根据场合灵活调整","大部分时候可以","有时候会不适应","通常按自己的方式来，不太会调整"]},
    {q:"总体上，你觉得自己对情绪的掌控度是…",opts:["较强，能觉察、理解和调节自己的情绪","还行，但某些情绪仍难以处理","一般，情绪经常影响我的判断","较弱，经常被情绪牵着走"]},
   ],
   results:[
    {range:[0,10],title:"情商成长期 🌱",tag:"EQ：待培养",desc:"你在情绪觉察和管理方面还有很大的成长空间。好消息是，情商是可以通过练习提升的。从今天开始，试着每天花5分钟觉察自己的情绪状态吧。"},
    {range:[11,20],title:"情商稳健型 🌿",tag:"EQ：中等偏上",desc:"你有不错的情绪基础，能觉察自己和他人的感受，在大多数情境下能良好应对。继续在高压情境和深度共情方面练习，情商会持续提升。"},
    {range:[21,30],title:"情商优秀型 🌸",tag:"EQ：较高",desc:"你对情绪有很强的觉察力和调节能力，善于理解他人、维护关系，是身边人的情感支柱。记得也要好好照顾自己的情绪需求。"},
    {range:[31,36],title:"情商卓越型 ✨",tag:"EQ：高",desc:"你在情绪智力各维度都表现出色，能精准觉察、理解和调节情绪，善于建立深度连接。这是一种宝贵的能力，好好珍惜并继续运用它。"},
   ]},
  {id:"phq",ic:"🌧️",title:"PHQ-9 抑郁症状自评",count:"9题",time:"约5分钟",color:"#4A8870",free:true,
   questions:[
    {q:"过去两周，做事没什么兴趣或乐趣？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
    {q:"过去两周，感到心情低落、沮丧或绝望？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
    {q:"过去两周，入睡困难、睡不安稳或睡眠过多？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
    {q:"过去两周，感到疲倦或精力不足？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
    {q:"过去两周，食欲不振或暴饮暴食？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
    {q:"过去两周，感觉自己很糟糕，是个失败者，或让家人、朋友失望？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
    {q:"过去两周，注意力难以集中，比如阅读或看电视时？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
    {q:"过去两周，行动或说话速度缓慢，或者坐立不安、比平时动作明显增多？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
    {q:"过去两周，有不如死掉或用某种方式伤害自己的念头？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
   ],
   results:[
    {range:[0,4],title:"报告的症状较少 🌸",tag:"PHQ-9：0—4分（症状较少）",desc:"这两周，你报告的低落、兴趣减退等体验较少。继续保持让自己感到踏实的生活节奏，也别忘了给休息、连接和喜欢的事情留出空间。"},
    {range:[5,9],title:"轻度波动 🌤️",tag:"PHQ-9：5-9分（轻度）",desc:"近期可能有一些低落、疲惫或兴趣下降的时刻。先别急着责怪自己，可以从规律吃饭、适度活动、和信任的人聊聊开始；如果这种状态持续或影响生活，值得寻求支持。"},
    {range:[10,14],title:"情绪需要关注 🌙",tag:"PHQ-9：10-14分（中度）",desc:"你的回答显示近期情绪困扰已经值得认真关注。建议联系学校心理中心或专业人员聊一聊，了解这些感受从何而来，并一起寻找适合你的支持方式。"},
    {range:[15,19],title:"症状程度：中重度",tag:"PHQ-9：15—19分",desc:"这段时间你可能承受着不少情绪压力，独自硬撑会很辛苦。建议尽快联系学校心理中心或医疗专业人员，让自己获得及时、具体的支持。"},
     {range:[20,27],title:"症状程度：重度",tag:"PHQ-9：20—27分",desc:"你的回答显示近期情绪负担较重，建议尽快联系学校心理中心或医疗专业人员，安排进一步评估与支持。请不要独自承担这些感受。"},
   ]},
];
const ALL_QUIZZES = [
  {ic:"💕",title:"亲密关系模式探索",desc:"观察依恋焦虑与回避两个维度",cnt:"自我探索",
   questions:[
    {q:"当伴侣没有及时回复消息时，你会…",opts:["稍微担心但不影响心情","忍不住反复看手机","觉得无所谓，他/她有自己的事","开始想是不是自己做错了什么"]},
    {q:"在亲密关系中，你最害怕的是…",opts:["被遗弃或抛弃","失去自我和个人空间","依赖对方后受到伤害","关系变得无聊平淡"]},
    {q:"与伴侣发生争吵后，你通常会…",opts:["主动道歉、寻求和好","需要冷静期，不想立刻沟通","分析对错，理性处理","情绪化，难以平静下来"]},
    {q:"你对爱情的期待是…",opts:["相互依靠、形影不离","各自独立、共同成长","激情与持续的新鲜感","深度的安全感和稳定"]},
    {q:"当伴侣需要独处空间时，你会…",opts:["理解并给予空间","表面答应但内心焦虑","完全不在意，自己也需要空间","反复确认是否是自己的问题"]},
    {q:"在关系中，你更倾向于…",opts:["主动表达爱意和需求","等待对方先表达","保持情感距离，不轻易示弱","观察对方后再决定是否靠近"]},
    {q:"当感情遭遇危机时，你通常…",opts:["积极沟通，努力修复","沉默冷静，等待时机","倾向于直接结束，避免痛苦","极度焦虑，反复试探对方"]},
    {q:"对于「分离」（异地、出差等），你的感受是…",opts:["想念但信任对方，不太焦虑","会担心，但能理性应对","无所谓，距离感让关系更清晰","非常焦虑，担心感情变淡"]},
   ],
   results:[
    {range:[0,7],title:"安全型依恋 🌟",tag:"安全感充足",desc:"你在亲密关系中有良好的安全感，能够信任伴侣，也能接受短暂的分离和彼此的独立空间。这是最健康的依恋模式。"},
    {range:[8,15],title:"焦虑型依恋 🌊",tag:"渴望亲密，容易担忧",desc:"你渴望亲密和情感确认，容易因担心被遗弃而产生焦虑。增强自我价值感、培养独立的兴趣爱好，是改善这一模式的关键。"},
    {range:[16,24],title:"回避型依恋 🌙",tag:"独立保护型",desc:"你倾向于独立和保持情感距离，这往往源于早期的自我保护机制。慢慢练习表达需求、允许自己依赖他人，关系会更滋养你。"},
   ]},
  {ic:"😰",title:"GAD-7 焦虑症状自评",desc:"过去两周焦虑症状筛查 · 不用于诊断",cnt:"自我探索",
   questions:[
    {q:"过去两周，感到紧张、焦虑或烦躁？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
    {q:"过去两周，无法停止或控制担忧？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
    {q:"过去两周，对各种各样的事情担忧过多？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
    {q:"过去两周，难以放松下来？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
    {q:"过去两周，坐立不安，很难静下来？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
    {q:"过去两周，容易烦恼或急躁？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
    {q:"过去两周，感到好像有什么可怕的事情要发生？",opts:["完全没有（0分）","有几天（1分）","超过一半的天数（2分）","几乎每天（3分）"]},
   ],
   results:[
    {range:[0,4],title:"报告的焦虑症状较少 🌸",tag:"GAD-7：0—4分（症状较少）",desc:"这两周，你报告的紧张、担忧和难以放松等体验较少。继续保持适合自己的节奏，也可以留意哪些习惯和关系让你感到安心。"},
    {range:[5,9],title:"报告的焦虑症状处于轻度范围 🌤️",tag:"GAD-7：5—9分（轻度）",desc:"你可能比平时更容易担心、紧张或难以放松。试着把让你挂心的事情写下来，分清哪些能行动、哪些暂时无法控制；如果持续影响生活，可以找信任的人或学校心理中心聊聊。"},
    {range:[10,14],title:"报告的焦虑症状处于中度范围 💙",tag:"GAD-7：10—14分（中度）",desc:"近期的担忧和紧绷可能已经占用了不少精力。建议联系学校心理中心或专业人员，一起梳理压力来源、身体反应和日常影响，找到更有效的支持。"},
    {range:[15,21],title:"报告的焦虑症状处于重度范围 🌿",tag:"GAD-7：15—21分（重度）",desc:"你可能长期处在紧绷和担忧之中，这会让人非常疲惫。建议尽快联系学校心理中心或专业人员，获得进一步评估与支持，不必独自硬撑。"},
   ]},
  {ic:"😴",title:"睡眠习惯与困扰自查",desc:"近一个月睡眠情况自我观察 · 非PSQI量表",cnt:"自我探索",
   questions:[
    {q:"过去一个月，你通常几点才能真正入睡？",opts:["23点前","23点-0点","0点-1点","1点以后"]},
    {q:"从躺下到真正入睡，通常需要多久？",opts:["不到15分钟","15-30分钟","30-60分钟","超过1小时"]},
    {q:"你通常几点起床？",opts:["7点前","7-8点","8-9点","9点以后"]},
    {q:"每晚实际睡眠时长大约多少小时？",opts:["7小时以上","6-7小时","5-6小时","不足5小时"]},
    {q:"过去一个月，是否因为以下原因夜间醒来：半夜醒来后难以再次入睡？",opts:["从未","不足一次/周","一到两次/周","三次及以上/周"]},
    {q:"是否因为感到太热或太冷而无法入睡？",opts:["从未","不足一次/周","一到两次/周","三次及以上/周"]},
    {q:"是否做噩梦？",opts:["从未","偶尔","经常","几乎每晚"]},
    {q:"白天是否经常感到困倦或疲乏？",opts:["几乎没有","偶尔","经常","几乎每天"]},
    {q:"维持清醒专注完成事情有多大困难？",opts:["完全没有困难","有一点困难","比较困难","非常困难"]},
    {q:"你对自己的总体睡眠质量评价是…",opts:["非常好","还可以","一般","很差"]},
   ],
   results:[
    {range:[0,6],title:"睡眠质量良好 🌙",tag:"PSQI：0-6分，良好",desc:"你的睡眠质量不错！保持规律作息，避免睡前使用手机，继续维持这个好状态。"},
    {range:[7,13],title:"睡眠有待改善 🌤️",tag:"PSQI：7-13分，一般",desc:"睡眠质量存在一些问题，建议减少睡前刺激，固定起床时间，尝试睡前冥想或呼吸放松练习。"},
    {range:[14,21],title:"睡眠问题需认真关注 💙",tag:"PSQI：14分以上，较差",desc:"你的睡眠问题较明显，长期睡眠不足会影响情绪、记忆和学习。建议咨询医生或心理咨询师，寻求专业的睡眠改善方案。"},
   ]},
  {ic:"🌱",title:"心理适应与恢复力探索",desc:"观察面对压力、调整和求助时的常见方式",cnt:"自我探索",
   questions:[
    {q:"面对挫折和失败，你通常的反应是…",opts:["很快调整，把它当成学习机会","需要一段时间消化，但能恢复","很难走出来，影响很久","几乎无法面对，会长期回避"]},
    {q:"当事情超出你的控制时，你会…",opts:["接受现实，专注可控的部分","感到焦虑，但会努力应对","感到无助，不知所措","陷入悲观，觉得没有希望"]},
    {q:"面对巨大压力时，你通常选择…",opts:["主动寻求帮助和外部支持","和信任的人倾诉一下再行动","独自默默承受，不想麻烦别人","逃避问题，暂时不去面对"]},
    {q:"你对自己的总体评价是…",opts:["总体积极，接受自己的不完美","有时自我怀疑，但能调整回来","经常觉得自己不够好","很难对自己有正面评价"]},
    {q:"当你遭遇不公平对待时，你会…",opts:["理性表达，维护自己的权益","内心不满但选择忍让","愤怒但不知如何应对","觉得自己活该，陷入自责"]},
    {q:"过去的痛苦经历，对你现在的影响是…",opts:["基本消化了，甚至让我变得更强","偶尔想起会有一点影响","还是会对我有不小的困扰","一直是个心结，很难释怀"]},
    {q:"当遇到困难时，你更倾向于…",opts:["相信自己有能力解决或适应","视情况判断，保持灵活","觉得自己能力有限，容易放弃","倾向于认为结果不会好"]},
    {q:"你与周围人的关系，对你来说是…",opts:["重要的支撑，能给我力量","一般，有帮助但不依赖","比较孤立，缺乏真正的支持","感觉自己是孤岛，无处求助"]},
   ],
   results:[
    {range:[0,7],title:"高韧性 💪",tag:"心理弹性：强",desc:"你有很强的心理韧性，能够从逆境中迅速恢复，并将困难转化为成长的养分。这是非常宝贵的内在力量，继续保持自我关怀的习惯。"},
    {range:[8,15],title:"中等韧性 🌿",tag:"心理弹性：中",desc:"你有一定的心理韧性，在支持下能够克服困难。建议多与信任的人保持连接，学习一些压力调节的方法，韧性会越来越强。"},
    {range:[16,24],title:"韧性待加强 🌱",tag:"心理弹性：待培养",desc:"遇到困难时你容易感到无助，但请记住：韧性不是天生的，是可以培养的。从每天一件小事开始建立掌控感，你比你想象中更有力量。"},
   ]},

  // ── 罗森伯格自尊量表 (Rosenberg Self-Esteem Scale) ──
  {ic:"⭐",title:"自尊感受自评",desc:"参考罗森伯格量表结构的改写题目 · 非正式标准版",cnt:"自我探索",
   questions:[
    {q:"我觉得自己是有价值的人，至少与别人不相上下。",opts:["非常同意（3分）","同意（2分）","不同意（1分）","非常不同意（0分）"]},
    {q:"我觉得自己有很多好的品质。",opts:["非常同意（3分）","同意（2分）","不同意（1分）","非常不同意（0分）"]},
    {q:"总的来说，我倾向于认为自己是一个失败者。",opts:["非常同意（0分）","同意（1分）","不同意（2分）","非常不同意（3分）"]},
    {q:"我能够做得和大多数人一样好。",opts:["非常同意（3分）","同意（2分）","不同意（1分）","非常不同意（0分）"]},
    {q:"我觉得自己没有什么值得骄傲的地方。",opts:["非常同意（0分）","同意（1分）","不同意（2分）","非常不同意（3分）"]},
    {q:"我对自己持肯定态度。",opts:["非常同意（3分）","同意（2分）","不同意（1分）","非常不同意（0分）"]},
    {q:"总的来说，我对自己是满意的。",opts:["非常同意（3分）","同意（2分）","不同意（1分）","非常不同意（0分）"]},
    {q:"我希望我能为自己赢得更多尊重。",opts:["非常同意（0分）","同意（1分）","不同意（2分）","非常不同意（3分）"]},
    {q:"我确实时常感到自己毫无用处。",opts:["非常同意（0分）","同意（1分）","不同意（2分）","非常不同意（3分）"]},
    {q:"我时常认为自己一无是处。",opts:["非常同意（0分）","同意（1分）","不同意（2分）","非常不同意（3分）"]},
   ],
   results:[
    {range:[0,10],title:"低自尊水平 🌱",tag:"SES：0-10分",desc:"你目前的自尊水平偏低，经常对自己持负面看法。这并非你的错——低自尊往往源于长期的内化批评。好消息是自尊是可以培养的，建议从每天写下「今天我做对的一件事」开始，结合CBT自我慈悲练习，对改善自尊非常有效。"},
    {range:[11,18],title:"中等自尊水平 🌿",tag:"SES：11-18分",desc:"你对自己的评价处于中等水平，有时会自我怀疑，但基本上能认可自己的价值。继续加强积极的自我对话和自我慈悲练习，你的自尊会越来越稳固。"},
    {range:[19,25],title:"中等偏上自尊 🌸",tag:"SES：19-25分",desc:"你的自尊水平较好，能够接纳自己的优点和不足。保持这种健康的心态——自尊不是自恋，而是客观地看待并接纳真实的自己。"},
    {range:[26,30],title:"高自尊水平 ✨",tag:"SES：26-30分",desc:"你拥有健康的高自尊水平，对自己有积极的认知和稳定的自我价值感。这是一种宝贵的心理资源，能帮助你在逆境中保持韧性。继续保持！"},
   ]},

  // ── 大五人格测试 (Big Five / BFI-44) ──
  {ic:"🧬",title:"大五人格倾向探索",desc:"基于大五人格框架的自编题目 · 非BFI-44标准量表",cnt:"自我探索",id:'bigfive',
   questions:[
    {q:"我是一个健谈的人。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'E'},
    {q:"我倾向于找别人的缺点。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'A',rev:true},
    {q:"我做事认真负责。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'C'},
    {q:"我经常感到忧郁、沮丧。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'N'},
    {q:"我对新事物充满好奇。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'O'},
    {q:"我性格外向，喜欢与人交往。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'E'},
    {q:"我容易与人发生争执。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'A',rev:true},
    {q:"我做事有条理，喜欢制定计划。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'C'},
    {q:"我经常感到紧张、焦虑。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'N'},
    {q:"我有丰富的想象力。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'O'},
    {q:"我充满活力，总是很活跃。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'E'},
    {q:"我待人友善，愿意相信别人。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'A'},
    {q:"我做事持之以恒，不轻易放弃。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'C'},
    {q:"我情绪稳定，不容易波动。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'N',rev:true},
    {q:"我喜欢尝试新事物。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'O'},
    {q:"在人群中，我喜欢成为焦点。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'E'},
    {q:"我有时对别人比较冷淡。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'A',rev:true},
    {q:"我做事比较随性，不喜欢被约束。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'C',rev:true},
    {q:"我经常心情起伏不定。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'N'},
    {q:"我对艺术、音乐或文学有浓厚兴趣。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'O'},
    {q:"我在社交场合充满自信。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'E'},
    {q:"我关心别人的感受，有同理心。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'A'},
    {q:"我总是把工作做完才开始放松。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'C'},
    {q:"我很少感到悲伤或沮丧。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'N',rev:true},
    {q:"我喜欢思考抽象的理论概念。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'O'},
    {q:"我宁愿自己待着也不愿去热闹的聚会。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'E',rev:true},
    {q:"我善于与他人合作。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'A'},
    {q:"我做决定前会仔细考虑后果。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'C'},
    {q:"我容易因为压力而感到不知所措。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'N'},
    {q:"我喜欢用新的方式解决问题。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'O'},
    {q:"我喜欢安静的环境，不太爱说话。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'E',rev:true},
    {q:"我很少对别人说刻薄的话。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'A'},
    {q:"我要求自己把事情做到最好。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'C'},
    {q:"我大多数时候都心情愉快。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'N',rev:true},
    {q:"我喜欢了解不同文化中的人们的想法。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'O'},
    {q:"我在聚会和活动中很活跃。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'E'},
    {q:"我有时会为了自己的利益利用别人。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'A',rev:true},
    {q:"我做事时会注意每一个细节。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'C'},
    {q:"我经常想太多，陷入过度思考。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'N'},
    {q:"我对抽象理论和哲学问题感兴趣。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'O'},
    {q:"我的朋友圈广泛，认识很多人。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'E'},
    {q:"看到别人有困难我会主动帮忙。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'A'},
    {q:"我偶尔会做得比较马虎。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'C',rev:true},
    {q:"我能很好地控制自己的情绪。",opts:["非常不同意","不太同意","中立","比较同意","非常同意"],dim:'N',rev:true},
   ],
   results:[{type:'bigfive'}]},

  // ── 霍兰德职业兴趣测试 (Holland RIASEC) ──
  {ic:"🧭",title:"霍兰德职业兴趣测试",desc:"Holland RIASEC · 48题完整版",cnt:"自我探索",id:'holland',
   questions:[
    {q:"修理或组装电器、家具一类的东西。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'R',scoreByOption:[3,2,1,0]},
    {q:"阅读科学文章或观看科技纪录片。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'I',scoreByOption:[3,2,1,0]},
    {q:"画画、设计或从事艺术创作。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'A',scoreByOption:[3,2,1,0]},
    {q:"帮助别人解决他们的问题或困难。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'S',scoreByOption:[3,2,1,0]},
    {q:"组织或领导一个团队完成目标。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'E',scoreByOption:[3,2,1,0]},
    {q:"整理文件、数据或做详细的记录。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'C',scoreByOption:[3,2,1,0]},
    {q:"在户外工作或从事体力劳动。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'R',scoreByOption:[3,2,1,0]},
    {q:"探究复杂问题的原因和规律。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'I',scoreByOption:[3,2,1,0]},
    {q:"写诗、写故事或做创意写作。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'A',scoreByOption:[3,2,1,0]},
    {q:"教学或辅导他人学习新知识。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'S',scoreByOption:[3,2,1,0]},
    {q:"说服别人接受你的观点或方案。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'E',scoreByOption:[3,2,1,0]},
    {q:"按照流程和规范精确地完成工作。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'C',scoreByOption:[3,2,1,0]},
    {q:"动手制作模型、手工艺品。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'R',scoreByOption:[3,2,1,0]},
    {q:"做实验、分析数据、找出规律。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'I',scoreByOption:[3,2,1,0]},
    {q:"表演、唱歌或演奏乐器。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'A',scoreByOption:[3,2,1,0]},
    {q:"倾听别人的烦恼并提供情感支持。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'S',scoreByOption:[3,2,1,0]},
    {q:"承担风险，追求商业或创业机会。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'E',scoreByOption:[3,2,1,0]},
    {q:"操作电脑系统、数据库或办公设备。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'C',scoreByOption:[3,2,1,0]},
    {q:"使用工具或机械设备。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'R',scoreByOption:[3,2,1,0]},
    {q:"深入研究自己感兴趣的主题。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'I',scoreByOption:[3,2,1,0]},
    {q:"通过视觉艺术表达自己的想法。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'A',scoreByOption:[3,2,1,0]},
    {q:"参与志愿服务或公益活动。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'S',scoreByOption:[3,2,1,0]},
    {q:"在公开场合发表演讲或汇报。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'E',scoreByOption:[3,2,1,0]},
    {q:"管理财务账目或做预算规划。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'C',scoreByOption:[3,2,1,0]},
    {q:"驾驶交通工具或操作大型设备。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'R',scoreByOption:[3,2,1,0]},
    {q:"独立思考并用逻辑解决难题。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'I',scoreByOption:[3,2,1,0]},
    {q:"欣赏并评论艺术作品或电影。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'A',scoreByOption:[3,2,1,0]},
    {q:"照顾老人、儿童或需要帮助的人。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'S',scoreByOption:[3,2,1,0]},
    {q:"制定策略和计划达成目标。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'E',scoreByOption:[3,2,1,0]},
    {q:"处理行政事务和文书工作。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'C',scoreByOption:[3,2,1,0]},
    {q:"参加体育训练和体能活动。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'R',scoreByOption:[3,2,1,0]},
    {q:"运用数学或统计方法分析问题。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'I',scoreByOption:[3,2,1,0]},
    {q:"尝试新颖独特的表达方式。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'A',scoreByOption:[3,2,1,0]},
    {q:"调解朋友之间的矛盾和冲突。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'S',scoreByOption:[3,2,1,0]},
    {q:"竞争并在挑战中争取胜利。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'E',scoreByOption:[3,2,1,0]},
    {q:"在安静有序的环境中工作。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'C',scoreByOption:[3,2,1,0]},
    {q:"养植物、动物或从事园艺活动。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'R',scoreByOption:[3,2,1,0]},
    {q:"对未知现象提出假设并尝试验证。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'I',scoreByOption:[3,2,1,0]},
    {q:"设计海报、网站或品牌视觉。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'A',scoreByOption:[3,2,1,0]},
    {q:"组织和主持聚会或集体活动。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'S',scoreByOption:[3,2,1,0]},
    {q:"销售产品或推广服务。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'E',scoreByOption:[3,2,1,0]},
    {q:"系统化地管理信息和档案。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'C',scoreByOption:[3,2,1,0]},
    {q:"修理或维护电子设备。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'R',scoreByOption:[3,2,1,0]},
    {q:"阅读专业书籍或学术论文。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'I',scoreByOption:[3,2,1,0]},
    {q:"拍摄并编辑照片或视频。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'A',scoreByOption:[3,2,1,0]},
    {q:"关心社会议题并参与倡导。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'S',scoreByOption:[3,2,1,0]},
    {q:"积极争取资源和机会。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'E',scoreByOption:[3,2,1,0]},
    {q:"仔细校对文字和数据确保准确性。",opts:["很喜欢","比较喜欢","不太喜欢","不喜欢"],dim:'C',scoreByOption:[3,2,1,0]},
   ],
   results:[{type:'holland'}]},

  // ── 卡特尔16PF人格测试（简版48题，3题/因素）──
  {ic:"🔬",title:"16维人格特质探索",desc:"参考16种特质维度的自编探索工具 · 非卡特尔16PF",cnt:"自我探索",id:'16pf',
   questions:[
    // A: 乐群性 (Warmth)
    {q:"我更愿意…",opts:["和很多人在一起","和一两个好友相处"],dim:'A'},
    {q:"别人形容我…",opts:["热情、好相处","冷静、有距离感"],dim:'A'},
    {q:"在社交中，我会…",opts:["主动与人建立联系","等别人来接近我"],dim:'A'},
    // B: 聪慧性 (Reasoning) - simplified
    {q:"面对复杂问题，我倾向于…",opts:["深入分析，直到理解为止","抓住要点即可，不求甚解"],dim:'B'},
    {q:"学习新知识时，我…",opts:["能快速抓住核心逻辑","需要反复练习才能掌握"],dim:'B'},
    {q:"对于抽象概念，我…",opts:["比较容易理解","感到有些吃力"],dim:'B'},
    // C: 情绪稳定性 (Emotional Stability)
    {q:"遇到突发状况时…",opts:["我能保持冷静应对","容易慌乱、不知所措"],dim:'C'},
    {q:"我的情绪…",opts:["比较稳定，不容易波动","起伏较大，容易受影响"],dim:'C'},
    {q:"面对批评时，我…",opts:["理性看待，吸取有用部分","容易受伤或防御"],dim:'C'},
    // E: 支配性 (Dominance)
    {q:"在团队讨论中，我…",opts:["倾向于主导和引导方向","更愿意倾听和配合"],dim:'E'},
    {q:"做决定时，我…",opts:["喜欢自己拿主意","通常会征求他人意见"],dim:'E'},
    {q:"面对不同意见，我…",opts:["会坚持自己的立场","容易妥协和让步"],dim:'E'},
    // F: 活泼性 (Liveliness)
    {q:"日常生活中，我…",opts:["充满活力，喜欢热闹","安静内敛，偏好平静"],dim:'F'},
    {q:"朋友聚会时，我…",opts:["是活跃气氛的人","偏向安静地观察"],dim:'F'},
    {q:"做事的态度…",opts:["轻松随性，享受过程","认真严肃，注重结果"],dim:'F'},
    // G: 规范意识 (Rule-Consciousness)
    {q:"对于规则和制度，我…",opts:["严格遵守，认为有必要","觉得有些规则可以灵活变通"],dim:'G'},
    {q:"在道德判断上，我…",opts:["有清晰的是非标准","认为很多事没有绝对对错"],dim:'G'},
    {q:"承诺了别人的事，我…",opts:["无论如何都会做到","有时会因为情况变化而调整"],dim:'G'},
    // H: 敢为性 (Social Boldness)
    {q:"在陌生环境中，我…",opts:["能很快适应并自在表现","需要时间观察和适应"],dim:'H'},
    {q:"公开演讲或表演，我…",opts:["虽然紧张但愿意尝试","尽量避开这种场合"],dim:'H'},
    {q:"面对权威人物，我…",opts:["能平等地表达自己","容易感到紧张和拘束"],dim:'H'},
    // I: 敏感性 (Sensitivity)
    {q:"做决策时，我更多依赖…",opts:["直觉和感受","逻辑和事实"],dim:'I'},
    {q:"看到感人的场景，我…",opts:["容易被触动","不太会受影响"],dim:'I'},
    {q:"艺术和美的事物，对我来说…",opts:["很重要，能给我力量","不错，但不是必需的"],dim:'I'},
    // L: 怀疑性 (Vigilance)
    {q:"对于别人的好意，我…",opts:["会先想想对方是否有其他目的","通常欣然接受"],dim:'L'},
    {q:"与人相处时，我…",opts:["保持一定警惕，不容易完全信任","很容易相信和敞开心扉"],dim:'L'},
    {q:"对竞争对手或对手，我…",opts:["保持警觉，不会低估对方","不太关注他们在做什么"],dim:'L'},
    // M: 幻想性 (Abstractedness)
    {q:"空闲时，我更喜欢…",opts:["天马行空地想象和思考","做实际的、具体的事情"],dim:'M'},
    {q:"别人觉得我…",opts:["有点理想主义，想法独特","务实稳重，脚踏实地"],dim:'M'},
    {q:"想法和点子上，我…",opts:["经常有新颖独特的灵感","倾向于用经过验证的方法"],dim:'M'},
    // N: 世故性 (Privateness)
    {q:"在社交中，我…",opts:["会注意自己的形象和表达方式","真实直接，不太修饰"],dim:'N'},
    {q:"与人打交道时，我…",opts:["善于察言观色，灵活应对","比较直接，有时候会得罪人"],dim:'N'},
    {q:"表达不同意见时，我…",opts:["会委婉地说，避免冲突","直接说出来，不拐弯"],dim:'N'},
    // O: 忧虑性 (Apprehension)
    {q:"对于未来，我通常…",opts:["容易担心和焦虑","比较乐观和自信"],dim:'O'},
    {q:"做完一件事后，我常…",opts:["反复想哪里做得不够好","觉得差不多了就放下"],dim:'O'},
    {q:"别人对我评价不好时，我…",opts:["会想很久，感到不安","不太在意，做好自己就行"],dim:'O'},
    // Q1: 变革性 (Openness to Change)
    {q:"对于传统和惯例，我…",opts:["愿意质疑和尝试新的方式","尊重并倾向于维持现状"],dim:'Q1'},
    {q:"面对变化时，我…",opts:["觉得兴奋，充满可能性","感到不安，需要时间去适应"],dim:'Q1'},
    {q:"尝试新方法做事，我…",opts:["乐于探索，不怕失败","更喜欢用熟悉的方式"],dim:'Q1'},
    // Q2: 独立性 (Self-Reliance)
    {q:"重要决定，我倾向于…",opts:["独立思考和决定","参考很多人的意见"],dim:'Q2'},
    {q:"工作和学习方式上，我偏好…",opts:["独自高效完成","团队协作更有动力"],dim:'Q2'},
    {q:"解决问题时，我…",opts:["先自己想，实在不行再求助","第一时间会找人商量"],dim:'Q2'},
    // Q3: 自律性 (Perfectionism)
    {q:"对自己的要求…",opts:["比较严格，追求完美","差不多就行，不给自己太大压力"],dim:'Q3'},
    {q:"做事的计划和节奏，我…",opts:["会制定清晰计划并按部就班","随性而为，保持灵活"],dim:'Q3'},
    {q:"完成任务后，我会…",opts:["仔细检查和改进","交了就交了，不再多想"],dim:'Q3'},
    // Q4: 紧张性 (Tension)
    {q:"日常生活中，我经常感到…",opts:["紧绷和急切","放松和从容"],dim:'Q4'},
    {q:"等待结果时，我…",opts:["坐立不安，反复检查","能平静等待"],dim:'Q4'},
    {q:"睡眠质量…",opts:["不太好，经常因为想事情睡不着","基本上睡得不错"],dim:'Q4'},
   ],
   results:[{type:'16pf'}]},
];



// ─── 趣测馆质量修订：自编探索工具明确边界，统一题目计分方向 ────────────────
// 以下自编工具仅用于自我观察，不是经常模验证的心理量表，不输出临床诊断。
const QUALITY_QUIZ_OVERRIDES = (() => {
  const freq = ["0天","1—2天","3—4天","5—7天"];
  const agree = ["非常不符合","比较不符合","比较符合","非常符合"];
  const make = (q, dim) => ({q, opts: agree, dim});
  const scored = (q, opts, scoreByOption) => ({q, opts, scoreByOption});
  const stress = QUIZZES.find(x=>x.id==="stress");
  stress.title = "近期压力与身心状态自查";
  stress.count = "12题";
  stress.time = "约5分钟";
  stress.questions = [
    scored("过去7天，你有多少天在想到学习、工作或生活任务时感到明显紧绷？",freq,[0,1,2,3]),
    scored("过去7天，你有多少天觉得手头的事情超出自己当前能处理的范围？",freq,[0,1,2,3]),
    scored("过去7天，你有多少天因为担心任务而难以开始或持续行动？",freq,[0,1,2,3]),
    scored("过去7天，你有多少天在休息时仍难以放松、脑中反复想着待办事项？",freq,[0,1,2,3]),
    scored("过去7天，你有多少天因压力而比平时更容易烦躁或发脾气？",freq,[0,1,2,3]),
    scored("过去7天，你有多少天感到精力明显不足，影响日常安排？",freq,[0,1,2,3]),
    scored("过去7天，你有多少天因担忧或紧张而难以入睡？",freq,[0,1,2,3]),
    scored("过去7天，你有多少天发现自己难以集中注意力完成手头的事？",freq,[0,1,2,3]),
    scored("过去7天，你有多少天因压力而回避原本需要处理的事情？",freq,[0,1,2,3]),
    scored("过去7天，你有多少天觉得自己缺少可以求助或倾诉的人？",freq,[0,1,2,3]),
    scored("过去7天，你有多少天觉得压力已经影响到学习、人际或日常生活？",freq,[0,1,2,3]),
    scored("过去7天，你有多少天觉得自己难以通过平常的方法恢复精力？",freq,[0,1,2,3])
  ];
  stress.results = [
    {range:[0,8],title:"近期压力相关困扰较少",tag:"自查参考得分：0—8（非标准分）",desc:"最近一周，你报告的紧绷、疲惫和压力影响相对较少。继续保持让自己恢复精力的节奏，也记得为学习之外的生活留一点空间。"},
    {range:[9,17],title:"出现一些压力信号",tag:"自查参考得分：9—17（非标准分）",desc:"你可能同时惦记着不少事情，休息时也不容易完全放松。试着挑出眼下最重要的一两件事，拆成小步骤推进，并给自己安排真正不被打扰的休息时间。"},
    {range:[18,26],title:"压力影响值得关注",tag:"自查参考得分：18—26（非标准分）",desc:"你的回答显示多方面压力体验较频繁，可能已经影响日常状态。建议与信任的人或学校心理中心交流，必要时寻求专业评估。"},
    {range:[27,36],title:"近期报告的压力相关困扰较多",tag:"自查参考得分：27—36（非标准分）",desc:"这段时间你承受的压力可能已经影响到休息、专注和日常生活。请优先照顾基本需要，适当降低眼前负担，并尽快联系可信任的人或学校心理中心，获得实际支持。"}
  ];

  const eq = QUIZZES.find(x=>x.id==="eq");
  eq.title = "情绪能力自我观察";
  eq.questions = [
    make("我能分辨自己此刻是生气、失望、紧张，还是其他具体感受。","awareness"),
    make("情绪出现时，我通常能说清它可能由什么事情引起。","awareness"),
    make("我能注意到情绪变化对身体和行为带来的影响。","awareness"),
    make("情绪强烈时，我会先停下来，避免立刻做出冲动反应。","regulation"),
    make("遇到挫折后，我能找到一种适合自己的方式逐渐平复。","regulation"),
    make("即使心情不好，我仍能尝试完成眼前重要且可行的事情。","regulation"),
    make("我能认真听完别人的表达，而不是急着打断或评判。","empathy"),
    make("我会尝试理解别人的处境，即使我不认同对方的做法。","empathy"),
    make("我能留意到他人情绪变化，并在不确定时主动询问。","empathy"),
    make("发生分歧时，我能清楚表达自己的需要，同时尊重对方。","relationship"),
    make("发生冲突后，我愿意在合适的时机沟通并讨论如何修复关系。","relationship"),
    make("当别人向我倾诉时，我会先确认对方需要倾听还是建议。","relationship")
  ];
  eq.results = [{type:"exploration",title:"你的情绪能力观察画像",tag:"情绪能力四维画像",desc:"情绪能力由许多日常细节组成：看见自己的感受、照顾情绪、理解他人，也包括把需要说清楚。下面四个维度可以帮你看见已经拥有的能力，以及下一步可以练习的地方。"}];

  const love = ALL_QUIZZES.find(x=>x.questions?.[0]?.q?.startsWith("当伴侣没有及时回复消息时"));
  love.title = "亲密关系模式探索";
  love.desc = "从依恋焦虑与回避两个维度观察关系体验";
  love.questions = [
    make("当重要的人一段时间没有回应我时，我会担心关系是不是出了问题。","anxiety"),
    make("我需要对方经常明确表达在乎，才能比较安心。","anxiety"),
    make("关系出现一点距离时，我容易反复猜测对方是否不再喜欢我。","anxiety"),
    make("发生分歧后，我会很难停止担心对方会离开我。","anxiety"),
    make("我有时会通过反复确认、试探来获得关系安全感。","anxiety"),
    make("我常把对方的情绪变化理解为自己做错了什么。","anxiety"),
    make("即使信任对方，我也不太愿意向对方透露自己的脆弱。","avoidance"),
    make("当关系变得非常亲密时，我会本能地想拉开一些距离。","avoidance"),
    make("遇到困难时，我通常不愿意向伴侣求助。","avoidance"),
    make("谈论自己的情绪和需要，会让我感到不自在。","avoidance"),
    make("伴侣希望更多陪伴时，我容易觉得个人空间受到限制。","avoidance"),
    make("发生冲突时，我更倾向于退出交流，而不是一起处理问题。","avoidance")
  ];

  const sleep = ALL_QUIZZES.find(x=>x.questions?.[0]?.q?.startsWith("过去一个月，你通常几点才能真正入睡"));
  sleep.title = "睡眠习惯与困扰自查";
  sleep.desc = "回顾近一个月的睡眠规律与白天状态（非PSQI量表）";
  sleep.questions = [
    scored("过去一个月，你通常需要多长时间才能入睡？",["15分钟以内","16—30分钟","31—60分钟","超过60分钟"],[0,1,2,3]),
    scored("过去一个月，你平均每晚实际睡眠多久？",["7—9小时","6—不足7小时","5—不足6小时","不足5小时"],[0,1,2,3]),
    scored("过去一个月，你每周有几晚会在夜间醒来并难以再次入睡？",["少于1晚","约1晚","约2—3晚","4晚及以上"],[0,1,2,3]),
    scored("过去一个月，你每周有几晚因过早醒来而无法继续睡？",["少于1晚","约1晚","约2—3晚","4晚及以上"],[0,1,2,3]),
    scored("过去一个月，你每周有几晚因环境、温度或噪声而睡不好？",["少于1晚","约1晚","约2—3晚","4晚及以上"],[0,1,2,3]),
    scored("过去一个月，你对自己整体睡眠质量的评价是？",["很好","较好","较差","很差"],[0,1,2,3]),
    scored("过去一个月，你每周有几天白天明显困倦、影响学习或活动？",["少于1天","约1天","约2—3天","4天及以上"],[0,1,2,3]),
    scored("过去一个月，你有多频繁因睡眠问题影响注意力或效率？",["从不","很少","有时","经常"],[0,1,2,3]),
    scored("过去一个月，你的入睡和起床时间有多不规律？",["基本规律","偶尔变化","经常变化","几乎每天变化"],[0,1,2,3]),
    scored("过去一个月，你有多频繁因担心睡不着而对上床产生压力？",["从不","很少","有时","经常"],[0,1,2,3])
  ];
  sleep.results = [
    {range:[0,5],title:"报告的睡眠困扰较少",tag:"睡眠自查参考得分：0—5（非标准分）",desc:"你的回答显示，入睡、睡眠连续性和白天精神状态整体较为理想。继续保持规律作息，也给自己留出睡前慢慢放松的时间。"},
    {range:[6,12],title:"存在一些睡眠困扰",tag:"睡眠自查参考得分：6—12（非标准分）",desc:"你可能偶尔会入睡较慢、夜间醒来或白天犯困。可以先固定起床时间，减少临睡前的强刺激，并观察哪些习惯最影响你的睡眠。"},
    {range:[13,20],title:"睡眠困扰较明显",tag:"睡眠自查参考得分：13—20（非标准分）",desc:"近期的睡眠问题可能已经影响白天精力和专注。建议记录一段时间的作息与夜间醒来情况；如果持续数周或明显影响学习生活，可以咨询医疗或睡眠专业人员。"},
    {range:[21,30],title:"睡眠困扰较多",tag:"睡眠自查参考得分：21—30（非标准分）",desc:"你的回答显示睡眠和白天状态可能受到较明显影响。建议尽快咨询医疗或睡眠专业人员，看看是否存在需要处理的睡眠问题，并制定适合自己的改善方案。"}
  ];

  const resilience = ALL_QUIZZES.find(x=>x.questions?.[0]?.q?.startsWith("面对挫折和失败，你通常的反应是"));
  resilience.title = "心理适应与恢复力探索";
  resilience.desc = "观察面对压力、调整和求助时的常见方式";
  resilience.questions = [
    make("遇到挫折后，我通常能逐步恢复日常节奏。","recovery"),
    make("事情不顺利时，我能把注意力转向下一步可做的行动。","recovery"),
    make("经历失败后，我能从中总结经验，而不只是否定自己。","recovery"),
    make("计划被打乱时，我能尝试调整方案，而不是完全停摆。","flexibility"),
    make("面对不确定性时，我能接受暂时没有答案。","flexibility"),
    make("当原来的方法无效时，我愿意尝试其他解决方式。","flexibility"),
    make("遇到超出自己能力范围的困难时，我愿意向可信任的人求助。","support"),
    make("我身边有至少一位可以坦诚交流、在需要时提供支持的人。","support"),
    make("我能在照顾他人和照顾自己之间设定合理界限。","support"),
    make("压力较大时，我能识别自己需要休息还是需要采取行动。","recovery"),
    make("即使暂时无法改变处境，我也能找到一些可控的小事。","flexibility"),
    make("我愿意把求助看作解决问题的一种方式，而不是失败。","support")
  ];
  resilience.results = [{type:"exploration",title:"你的心理适应画像",tag:"恢复力与适应方式",desc:"面对变化和压力，每个人都有自己的恢复节奏。你的结果从恢复行动、灵活适应和支持资源三个方面呈现当前的应对方式，也能帮助你找到更适合自己的调整路径。"}];


  // 16维探索题目：每个维度3道行为/体验陈述，避免把自评题误称为能力测验。
  const sixteen = ALL_QUIZZES.find(x=>x.id==='16pf');
  const factorItems = [
    ['A','我通常愿意主动与新认识的人交谈。','在群体中，我会留意并回应他人的感受。','朋友需要帮助时，我愿意花时间陪伴。'],
    ['B','遇到复杂信息时，我喜欢拆解其中的逻辑关系。','我对需要抽象思考的问题有兴趣。','面对新问题，我会尝试比较不同解释。'],
    ['C','突发状况出现时，我通常能先稳定下来再行动。','受到批评后，我一般能逐渐恢复平静。','情绪波动时，我能找到方法让自己缓和。'],
    ['E','团队讨论时，我愿意提出自己的主张。','需要做决定时，我通常愿意承担决策责任。','意见不同时，我能清楚表达自己的立场。'],
    ['F','日常生活中，我常表现得轻松活跃。','在熟悉的群体里，我喜欢参与互动。','有趣的活动通常能让我感到兴奋。'],
    ['G','我会认真履行自己作出的承诺。','即使没人监督，我也会按约定完成任务。','做事时，我会考虑规则和他人的合理期待。'],
    ['H','在陌生场合，我通常敢于表达自己的看法。','即使有些紧张，我也愿意尝试公开发言。','面对有影响力的人，我仍能适度表达不同意见。'],
    ['I','艺术、音乐或文学作品容易触动我。','我会留意自己和他人的细腻情绪。','做决定时，我会认真考虑人的感受。'],
    ['L','与人合作时，我会先观察对方是否言行一致。','面对不熟悉的承诺，我倾向于先核实信息。','涉及重要利益时，我会谨慎判断他人的动机。'],
    ['M','我经常会设想事情还可能有哪些发展方式。','我喜欢思考现实问题背后的概念或原理。','空闲时，我会沉浸在想象或思考中。'],
    ['N','在表达不同意见时，我会注意措辞和场合。','与不熟悉的人相处时，我会先观察互动方式。','我能根据情境调整表达，而不刻意伪装自己。'],
    ['O','重要事情结束后，我有时仍会担心遗漏问题。','面对不确定的结果，我容易反复思考。','别人对我的负面评价会让我惦记一段时间。'],
    ['Q1','发现旧方法不合适时，我愿意尝试新做法。','我对不同观点和生活方式保持开放。','即使没有现成范例，我也愿意探索可能性。'],
    ['Q2','开始处理难题时，我通常先独立思考一会儿。','我能在没有他人陪伴时持续完成任务。','做决定时，我会形成自己的判断，再听取建议。'],
    ['Q3','我会为重要任务设定步骤并检查进度。','完成任务前，我通常会检查细节。','我能抵抗短期诱惑，优先处理重要事项。'],
    ['Q4','等待重要消息时，我容易感到坐立不安。','事情同时堆积时，我会感到明显紧绷。','忙碌之后，我有时仍难以让自己放松。']
  ];
  if (sixteen) {
    sixteen.questions = factorItems.flatMap(([dim,...items])=>items.map(q=>({q,opts:agree,dim,scoreByOption:[0,1,2,3]})));
    sixteen.desc = '16个特质维度的自编自我观察 · 非卡特尔16PF，不测智力或临床人格';
  }
  const rse = ALL_QUIZZES.find(x=>x.title.includes("自尊感受自评"));
  if (rse) {
    rse.questions = [
      {q:"总的来说，我对自己是满意的。",opts:["非常同意（3分）","同意（2分）","不同意（1分）","非常不同意（0分）"],scoreByOption:[3,2,1,0]},
      {q:"有时我觉得自己一点也不好。",opts:["非常同意（0分）","同意（1分）","不同意（2分）","非常不同意（3分）"],scoreByOption:[0,1,2,3]},
      {q:"我觉得自己有不少优点。",opts:["非常同意（3分）","同意（2分）","不同意（1分）","非常不同意（0分）"],scoreByOption:[3,2,1,0]},
      {q:"我能够像大多数人一样把事情做好。",opts:["非常同意（3分）","同意（2分）","不同意（1分）","非常不同意（0分）"],scoreByOption:[3,2,1,0]},
      {q:"我觉得自己没有什么值得骄傲的地方。",opts:["非常同意（0分）","同意（1分）","不同意（2分）","非常不同意（3分）"],scoreByOption:[0,1,2,3]},
      {q:"有时我确实感到自己毫无用处。",opts:["非常同意（0分）","同意（1分）","不同意（2分）","非常不同意（3分）"],scoreByOption:[0,1,2,3]},
      {q:"我觉得自己是一个有价值的人，至少与别人不相上下。",opts:["非常同意（3分）","同意（2分）","不同意（1分）","非常不同意（0分）"],scoreByOption:[3,2,1,0]},
      {q:"我希望自己能更加尊重自己。",opts:["非常同意（0分）","同意（1分）","不同意（2分）","非常不同意（3分）"],scoreByOption:[0,1,2,3]},
      {q:"总的来说，我倾向于认为自己是一个失败者。",opts:["非常同意（0分）","同意（1分）","不同意（2分）","非常不同意（3分）"],scoreByOption:[0,1,2,3]},
      {q:"我对自己持肯定态度。",opts:["非常同意（3分）","同意（2分）","不同意（1分）","非常不同意（0分）"],scoreByOption:[3,2,1,0]}
    ];
    rse.results = [{range:[0,30],title:'你的自尊感受画像',tag:'本次自评得分（0—30）',desc:'分数越高，说明你在这次回答中越能认可自己的价值、接纳自己的优点与不足。可以结合每道题的感受回想：哪些时候你对自己比较肯定，哪些时候又容易苛责自己？这些发现比单独追求一个高分更有意义。'}];
  }
  return true;
})();


// ─── MBTI 完整版题库（60题）────────────────────────────────────────────────────
const MBTI_FULL_QUESTIONS = [
  // E/I 维度 (15题)
  {q:"参加一个有很多陌生人的派对，你通常…",opts:["主动找人搭话，越聊越起劲","找到一两个人深聊，其余时间观察","一段时间后感到疲惫，想离开","尽量待在角落，不主动接触"]},
  {q:"周末有大段空白时间，你第一个念头是…",opts:["约朋友出去，不想一个人待着","看看有没有想见的人，没有也行","享受独处，做自己的事","独处是最好的充电方式"]},
  {q:"你在团队项目里更倾向于…",opts:["主导讨论，推动大家向前","积极参与，但也善于倾听","独立完成自己的部分","在后台默默做好支撑工作"]},
  {q:"你的朋友圈通常是…",opts:["很广，认识很多人","有一定规模，但亲密程度不同","相对小，但关系都很深","极少数几个真正懂你的人"]},
  {q:"当你压力很大时，你倾向于…",opts:["找朋友倾诉，说出来会好受些","找特定的几个人聊","独自消化，不想麻烦别人","需要完全独处才能恢复"]},
  {q:"在课堂上，你更倾向于…",opts:["主动举手发言，享受表达","有想法时会说，但不争着说","除非被点名，否则不轻易开口","几乎不发言，更喜欢私下思考"]},
  {q:"朋友们描述你更接近…",opts:["外向热情、爱说话的那个","活泼但也有内敛一面","有点神秘、不太主动的那个","安静内敛、很难看透的那个"]},
  {q:"你认识新朋友的速度…",opts:["很快，一聊就熟","还行，需要一点时间","比较慢，要先观察","很慢，需要很长时间才能打开"]},
  {q:"一个人吃饭或出行，你会觉得…",opts:["有点无聊，更喜欢有人陪","还好，偶尔也挺舒服","很自在，享受独处时光","非常享受，这是放松的时刻"]},
  {q:"在嘈杂热闹的环境里待久了，你会…",opts:["越来越兴奋，能量充满","还好，不太影响我","开始分心、有点烦躁","明显感到耗竭，需要安静"]},
  {q:"和不太熟的人聊天，你会…",opts:["轻松找到话题，主导对话","配合对方，相对自如","有些尬，更多靠对方带动","明显不舒适，话不多"]},
  {q:"你在社交媒体上的习惯是…",opts:["经常发帖分享，互动频繁","偶尔发，有感而发","主要潜水，很少主动发","几乎不发，只看不说"]},
  {q:"你更享受哪种假期方式？",opts:["和朋友或家人一起热闹出行","小团体出行，一两个好友","独自旅行或安静的短途","宅在家里，彻底放空"]},
  {q:"当你感到无聊时，你会…",opts:["立刻联系朋友，找人出去","刷一刷社交软件找找灵感","做自己喜欢的独处活动","享受无聊，什么都不想做"]},
  {q:"你在工作/学习时更喜欢…",opts:["有人在周围，热闹点","偶尔有人聊聊，但不总要","需要相对安静的环境","必须完全安静才能专注"]},
  // S/N 维度 (11题)
  {q:"你更信任哪种信息？",opts:["亲眼所见、亲身经历过的","有数据和事实支撑的","直觉和内在感知","理论框架和概念推演"]},
  {q:"学习一个新技能时，你更喜欢…",opts:["直接上手，边做边学","先看示例，再照着做","了解底层原理再实践","先建立整体框架再细化"]},
  {q:"你更容易注意到…",opts:["眼前具体发生的事","细节和事物的变化","事物之间的隐藏联系","未来的可能性和趋势"]},
  {q:"读书时，你更喜欢…",opts:["情节真实、贴近生活的故事","有明确结构和实用信息的书","隐喻丰富、意境深远的作品","充满想象力和未来感的书"]},
  {q:"你描述一件事时，更倾向于…",opts:["从头到尾，按顺序说清楚","把重要细节都交代清楚","抓住核心感受和意义","先说结论，再补充背景"]},
  {q:"你对「灵感」的态度是…",opts:["不太相信，更依赖经验","有时有用，但要落地验证","常常有灵感，且通常准确","灵感是我主要的思维方式"]},
  {q:"面对一个复杂问题，你倾向于…",opts:["从已有经验找解法","拆解成具体步骤解决","直觉感知哪个方向对","先想象各种可能再收敛"]},
  {q:"你更喜欢哪类工作内容？",opts:["具体、可操作、有明确流程的","有规律可循、细致扎实的","需要创意和发散思维的","涉及概念、战略、可能性的"]},
  {q:"对于「惯例」，你认为…",opts:["惯例存在有其道理，值得遵循","实用的就保留，不实用就改","有时可以打破，创造更好的","惯例往往限制创新，要不断突破"]},
  {q:"你对未来的想象通常是…",opts:["基于当下推测，比较现实","有计划，但留有余地","充满各种可能性，有点理想化","宏大而多变，难以具体描述"]},
  {q:"你更享受哪种对话？",opts:["聊具体发生的事，接地气","聊实际问题和解决方法","聊想法、感受和深层意义","聊抽象概念、哲学和未来"]},
  // T/F 维度 (11题)
  {q:"做一个重要决定时，你更倾向于…",opts:["权衡利弊，以逻辑为主","分析清楚，但也参考感受","优先考虑对身边人的影响","跟随内心，感觉对就做"]},
  {q:"当朋友向你诉说烦恼，你第一反应是…",opts:["帮他分析问题，找解决方案","先理清情况，再给建议","先表示理解，陪他感受","全程倾听，不急着给建议"]},
  {q:"你批评别人时，会…",opts:["直接说，不绕弯","说清楚问题所在，但注意方式","先铺垫，尽量不伤感情","很难开口批评，容易顾虑太多"]},
  {q:"在团队中，遇到不公平的事，你会…",opts:["直接指出，不管别人怎么想","在合适的时机提出来","先看看大家的反应再说","内心不舒服，但不会轻易说"]},
  {q:"你评价一个方案时，更在意…",opts:["逻辑是否自洽","效率和可行性","是否照顾到所有人的感受","是否符合自己和大家的价值观"]},
  {q:"如果朋友做了一个你认为错误的决定，你会…",opts:["直接告诉他你认为哪里不对","说出你的想法，但尊重他的选择","先问他感受如何，再温和表达","除非他问，否则不说"]},
  {q:"面对冲突，你更倾向于…",opts:["直面问题，有话直说","理性分析，找到共识","先照顾关系，再讨论问题","尽量避免，能和平就和平"]},
  {q:"你认为「对」比「和谐」重要，还是反过来？",opts:["「对」更重要，不能为了和谐妥协","大部分时候追求「对」，但也顾及和谐","大部分时候追求「和谐」，但有底线","「和谐」更重要，关系比对错重要"]},
  {q:"称赞别人对你来说…",opts:["不太习惯，感觉有点虚","会称赞，但要言之有物","比较自然，喜欢让人开心","经常称赞，很享受给人正反馈"]},
  {q:"当你感到受伤时，你更倾向于…",opts:["分析原因，找出问题所在","消化情绪，再理性处理","需要被理解和安慰","情绪会持续一段时间才能平复"]},
  {q:"你在做决策时，「公平」和「情感」哪个更重要？",opts:["公平更重要，要一视同仁","大多数时候公平优先","情感有时比规则更重要","情感和关系是我决策的核心"]},
  // J/P 维度 (12题)
  {q:"你的日程安排通常是…",opts:["提前规划好，严格执行","大致规划，但保持弹性","基本没有固定计划","随机应变，计划意义不大"]},
  {q:"临近截止日期，你会…",opts:["早就完成了，等提交就行","提前几天完成","deadline前几小时冲刺","deadline那一刻刚刚完成"]},
  {q:"你的房间/桌面通常是…",opts:["非常整洁，东西都有固定位置","基本整洁，但不强迫","有点乱，但自己知道在哪","乱但有创意，不在乎"]},
  {q:"面对一个开放性任务，你会…",opts:["先定好框架和计划再开始","有大方向，边做边调整","先探索，灵感来了再动手","随心所欲，做到哪算哪"]},
  {q:"你对「变化计划」的感受是…",opts:["非常不舒服，需要提前知道","有点影响，但能接受","还好，灵活应对","甚至有点兴奋，变化带来新可能"]},
  {q:"你在购物时倾向于…",opts:["事先做好功课，明确要买什么","有目标，但也会临时发现好东西","边逛边决定，看到喜欢就买","随意逛，买了再说"]},
  {q:"做一件事时，你更享受…",opts:["完成它，划掉清单上的一项","稳步推进，感受进展","过程中的探索和发现","保持开放，不急着结束"]},
  {q:"你对「突发状况」的反应是…",opts:["先按计划走，评估是否要调整","有点打乱节奏，但能应对","还好，随机应变","喜欢突发，感觉更有活力"]},
  {q:"你更喜欢哪种工作节奏？",opts:["有明确阶段和里程碑","有计划但不死板","以项目为单位，自由安排","完全自由，想到哪做到哪"]},
  {q:"你做选择时，通常…",opts:["快速决定，不想拖","认真考虑后决定","多方权衡，反复比较","拖到最后一刻或跟着感觉走"]},
  {q:"对于「规律作息」，你的态度是…",opts:["非常重视，规律让我安心","大致固定，但不苛刻","有时有规律，有时随心","不太在意规律，随机才自由"]},
  {q:"你在完成项目后会…",opts:["立刻开始规划下一个","休息一下，再看下一步","先享受完成的满足感","有点不适应，不知道做什么好"]},
  // 补充题目（凑齐60题）
  // E/I 补充 (3题)
  {q:"被人突然叫到台前发言，你的第一反应是…",opts:["有点兴奋，挺好的","有点紧张，但能应对","明显不自在，需要准备","非常抵触，宁愿不去"]},
  {q:"在多人讨论中，你通常是…",opts:["活跃发言，带动气氛","有话说就说，没话说就看","基本潜水，偶尔回复","几乎不发，能不参加就不参加"]},
  {q:"一段长时间的独处结束后，你感觉…",opts:["有点无聊，想找人聊","还好，但也想见见人了","充好电了，状态不错","非常舒适，还想再久一点"]},
  // S/N 补充 (4题)
  {q:"你更相信哪种判断方式？",opts:["眼见为实，亲身验证过的","有据可查的数据和案例","内心的直觉和感知","逻辑推演和理论框架"]},
  {q:"面对一件新鲜事物，你会…",opts:["先看看别人怎么用，再照着做","研究一下说明书或使用指南","凭感觉摸索，慢慢就懂了","先想清楚原理，再动手"]},
  {q:"你的记忆更擅长存储…",opts:["具体发生的事件和细节","有用的信息和操作步骤","感受、氛围和印象","概念、模式和联系"]},
  {q:"你描述一个地方时，更会说…",opts:["它有多少层楼、什么颜色、在哪里","怎么去、附近有什么、适合干嘛","去了什么感觉、气氛如何","它象征什么、有什么独特意义"]},
  // T/F 补充 (2题)
  {q:"朋友问你对他作品的看法，你会…",opts:["直接说好在哪、差在哪","说优点，也提改进建议","多夸优点，不足轻描淡写","说感受为主，尽量不评价好坏"]},
  {q:"做一个对自己有利但对别人影响不大的决定，你会…",opts:["直接做，合理即可","做，但会简单解释原因","会考虑别人会怎么看","会有点愧疚，反复权衡"]},
  // J/P 补充 (2题)
  {q:"旅行前，你的准备工作通常是…",opts:["详细规划每天行程和预订","订好交通住宿，其余灵活","大概知道去哪，其余到时候再说","出发了再说，随机才好玩"]},
  {q:"你对「拖延」的感受是…",opts:["几乎不拖，拖着很难受","偶尔拖，但会提醒自己","有时拖，但不太影响结果","经常拖，deadline才是动力"]},

];



// Startup integrity checks for the complete quiz catalogue.
// These checks catch structural/scoring regressions; they do not establish psychometric validity.
function validateQuizCatalogue() {
  const all = [...QUIZZES, ...ALL_QUIZZES];
  const errors = [];
  all.forEach(test => {
    if (!Array.isArray(test.questions) || !test.questions.length) errors.push(test.title+': missing questions');
    (test.questions||[]).forEach((q,i)=>{
      if (!q.q || !Array.isArray(q.opts) || !q.opts.length) errors.push(test.title+': invalid question '+(i+1));
      if (Array.isArray(q.scoreByOption) && q.scoreByOption.length !== q.opts.length) errors.push(test.title+': score map length mismatch at '+(i+1));
    });
    if (Array.isArray(test.results) && test.results.length) {
      const ranges = test.results.filter(x=>Array.isArray(x.range)).map(x=>x.range).sort((a,b)=>a[0]-b[0]);
      for(let i=1;i<ranges.length;i++) if(ranges[i][0] !== ranges[i-1][1]+1) errors.push(test.title+': result ranges have a gap or overlap');
    }
  });
  if (MBTI_FULL_QUESTIONS.length !== 60 || MBTI_DIM_MAP.length !== 60) errors.push('MBTI: question count and dimension map must both equal 60');
  const holland = ALL_QUIZZES.find(x=>x.id==='holland');
  if (holland && (holland.questions.length !== 48 || ['R','I','A','S','E','C'].some(k=>holland.questions.filter(q=>q.dim===k).length!==8))) errors.push('Holland: expected 48 items, 8 per RIASEC dimension');
  const bigfive = ALL_QUIZZES.find(x=>x.id==='bigfive');
  if (bigfive && bigfive.questions.length !== 44) errors.push('Big Five: expected 44 exploratory items');
  const sixteen = ALL_QUIZZES.find(x=>x.id==='16pf');
  if (sixteen && (sixteen.questions.length !== 48 || new Set(sixteen.questions.map(q=>q.dim)).size!==16)) errors.push('16-dimension exploration: expected 48 items across 16 dimensions');
  if (errors.length) console.error('[聆心测评数据完整性检查]', errors);
  else console.info('[聆心测评数据完整性检查] 通过：题目结构、选项计分映射、结果区间和维度数量');
  return errors;
}
validateQuizCatalogue();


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
  {title:"放下一个担忧",desc:"// 今日治愈：每位访客独立随机；同一访客当天固定，并尽量避开近期看过的语录
let _dailyQuoteFallback = null;
function getDailyQuote(now) {
  const dateKey = [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');
  const storageKey = 'lx_daily_quote_v2';
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (saved && saved.date === dateKey && Number.isInteger(saved.index) && DAILY_QUOTES[saved.index]) {
      return DAILY_QUOTES[saved.index];
    }
    const recent = saved && Array.isArray(saved.recent) ? saved.recent.filter(i => Number.isInteger(i) && i >= 0 && i < DAILY_QUOTES.length) : [];
    const excluded = new Set(recent.slice(-24));
    let candidates = DAILY_QUOTES.map((_, i) => i).filter(i => !excluded.has(i));
    if (!candidates.length) candidates = DAILY_QUOTES.map((_, i) => i);
    const index = candidates[Math.floor(Math.random() * candidates.length)];
    localStorage.setItem(storageKey, JSON.stringify({date:dateKey,index,recent:[...recent,index].slice(-24)}));
    return DAILY_QUOTES[index];
  } catch {
    if (!_dailyQuoteFallback || _dailyQuoteFallback.date !== dateKey) {
      _dailyQuoteFallback = {date:dateKey,index:Math.floor(Math.random()*DAILY_QUOTES.length)};
    }
    return DAILY_QUOTES[_dailyQuoteFallback.index];
  }
}

function getDailyContent() {
  const now = new Date();
  const dayIdx = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 86400000);
  const quote = getDailyQuote(now);
  const mindful = DAILY_MINDFULNESS[dayIdx % DAILY_MINDFULNESS.length];
  // 渐变配色：7种，每天循环
  const gradients = [
    {bg:'linear-gradient(135deg,#C8894A 0%,#E8B87A 100%)',shadow:'rgba(200,137,74,.2)'},
    {bg:'linear-gradient(135deg,#4A7A68 0%,#7AB8A0 100%)',shadow:'rgba(74,122,104,.2)'},
    {bg:'linear-gradient(135deg,#8870A8 0%,#B8A0D8 100%)',shadow:'rgba(136,112,168,.2)'},
    {bg:'linear-gradient(135deg,#A06868 0%,#D09888 100%)',shadow:'rgba(160,104,104,.2)'},
    {bg:'linear-gradient(135deg,#4A6A8A 0%,#7AAAC8 100%)',shadow:'rgba(74,106,138,.2)'},
    {bg:'linear-gradient(135deg,#7A8A4A 0%,#AABA78 100%)',shadow:'rgba(122,138,74,.2)'},
    {bg:'linear-gradient(135deg,#A87848 0%,#D8A878 100%)',shadow:'rgba(168,120,72,.2)'},
  ];
  const grad = gradients[dayIdx % gradients.length];
  return {quote, mindful, grad, dateStr: now.toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'short'})};
}

DFULNESS[dayIdx % DAILY_MINDFULNESS.length];
  // 渐变配色：7种，每天循环
  const gradients = [
    {bg:'linear-gradient(135deg,#C8894A 0%,#E8B87A 100%)',shadow:'rgba(200,137,74,.2)'},
    {bg:'linear-gradient(135deg,#4A7A68 0%,#7AB8A0 100%)',shadow:'rgba(74,122,104,.2)'},
    {bg:'linear-gradient(135deg,#8870A8 0%,#B8A0D8 100%)',shadow:'rgba(136,112,168,.2)'},
    {bg:'linear-gradient(135deg,#A06868 0%,#D09888 100%)',shadow:'rgba(160,104,104,.2)'},
    {bg:'linear-gradient(135deg,#4A6A8A 0%,#7AAAC8 100%)',shadow:'rgba(74,106,138,.2)'},
    {bg:'linear-gradient(135deg,#7A8A4A 0%,#AABA78 100%)',shadow:'rgba(122,138,74,.2)'},
    {bg:'linear-gradient(135deg,#A87848 0%,#D8A878 100%)',shadow:'rgba(168,120,72,.2)'},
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
const TIPS = [
  {ic:"🫁",title:"4-7-8 呼吸法",sub:"3分钟缓解焦虑，随时可用",
   content:[{h:"什么是4-7-8呼吸法？",p:"由美国医生安德鲁·韦尔博士提出，通过控制呼吸节奏激活副交感神经，帮助身体从「战斗或逃跑」状态切换回「休息与消化」状态。"},{h:"如何操作？",p:"①用嘴完全呼气，发出「呼」声。\n②闭嘴，用鼻子吸气，心数4秒。\n③屏住呼吸，心数7秒。\n④用嘴完全呼气，心数8秒。\n⑤重复3-4个循环。"},{h:"适用场景",p:"睡前焦虑难入睡 / 考试前紧张 / 情绪激动时 / 任何需要快速平静的时刻"},{h:"小提示 💡",p:"第一次尝试可能会头轻，这是正常的，是大脑获得更多氧气的反应。每天坚持练习效果更佳！"}]},
  {ic:"🌿",title:"5-4-3-2-1 落地法",sub:"快速平稳情绪的感官练习",
   content:[{h:"什么是落地技术？",p:"通过调动五感将注意力拉回当下，打断过度思维和焦虑循环。焦虑时我们往往活在「未来的担忧」里，落地练习帮助你回到此刻。"},{h:"5-4-3-2-1 步骤",p:"👀 说出5件你能看到的东西\n👂 说出4件你能听到的声音\n✋ 说出3件你能触摸到的东西\n👃 说出2件你能闻到的气味\n👅 说出1件你能尝到的味道"},{h:"为什么有效？",p:"感官信息是当下存在的，无法被未来的担忧所污染。当大脑专注于处理感官输入时，焦虑的思维循环会自然减慢。"}]},
  {ic:"🌙",title:"睡前放松冥想",sub:"5分钟引导入睡",
   content:[{h:"为什么睡前需要冥想？",p:"现代大学生睡前往往还在刷手机、想明天的事、复盘今天的失误。大脑一直处于高速运转状态，导致入睡困难。"},{h:"5分钟睡前冥想引导",p:"①躺下，闭上眼睛，把注意力放在呼吸上。\n②吸气4秒，感受胸腔扩张；呼气6秒，感受全身放松。\n③从头到脚扫描身体，每个部位呼气时放松。\n④想象自己在一个安静的地方——感受那里的安全与平静。\n⑤如果思绪出现，温柔地把注意力引回呼吸。"},{h:"辅助建议",p:"睡前1小时调暗灯光 / 手机调夜间模式 / 温热牛奶有助放松"}]},
  {ic:"☀️",title:"晨间正念5分钟",sub:"开启美好的一天",
   content:[{h:"为什么早晨很重要？",p:"起床后的前30分钟是大脑可塑性最强的时刻，如何度过早晨会影响整天的情绪基调和注意力状态。"},{h:"5分钟晨间正念",p:"①闹钟响后不要立刻看手机，先躺1分钟感受身体。\n②坐起来，做3次深呼吸，感受新的一天的开始。\n③心里说出今天感恩的1件事（哪怕很小）。\n④设定今天的1个小目标（不需要很大）。\n⑤喝一杯温水，感受水在身体里流动的感觉。"},{h:"长期效益",p:"研究表明，坚持晨间正念4周，可显著降低压力水平、提升情绪稳定性和专注力。"}]},
];
const ARTS = [
  {cat:"神经科学 · 置顶",ic:"🧠",title:"为什么你越累越睡不着？",desc:"皮质醇与褪黑素的博弈，读懂疲劳性失眠的机制…",
   full:[{h:"疲劳≠困倦",p:"很多同学有这种体验：白天累到不行，一躺下脑子又开始转。「疲劳」是身体能量耗尽，「困倦」是大脑准备好入睡，这是两种不同的状态。"},{h:"皮质醇的作用",p:"当你持续处于压力下，身体分泌皮质醇（压力激素）维持运转。皮质醇会抑制褪黑素的分泌，而褪黑素正是帮助你入睡的激素。这就是为什么越疲惫越难入睡。"},{h:"如何打破循环",p:"①在睡前2小时降低刺激：关掉工作相关内容，避免高强度运动。\n②用「程序」告诉大脑该睡了：固定时间洗澡、读书（非手机）、关灯。\n③接受而非抗拒：越焦虑「我必须睡着」，皮质醇反而越高。"}]},
  {cat:"人际关系",ic:"🤝",title:"如何与室友沟通才不尴尬？",desc:"非暴力沟通的四步骤，让宿舍关系更和谐…",
   full:[{h:"为什么宿舍矛盾这么难开口？",p:"和室友的矛盾不比陌生人，因为你们还要继续住在一起。怕伤感情、怕被认为小题大做，很多同学选择憋着，结果越积越多。"},{h:"非暴力沟通四步骤",p:"①观察（不评价）：「这周你晚上12点后才回来」\n②感受：「我有点难以入睡」\n③需要：「我睡眠比较浅，需要安静的环境」\n④请求（可协商）：「你能不能回来后轻一点？」"},{h:"小技巧",p:"选择对方心情好的时候谈 / 用「我」开头而不是「你」 / 对事不对人 / 给对方表达的空间"}]},
  {cat:"情绪管理",ic:"🌊",title:"认识你的情绪调节系统",desc:"前额叶与杏仁核的博弈——读懂情绪的神经机制…",
   full:[{h:"大脑的「情绪警报器」",p:"杏仁核是大脑的情绪中心，负责识别威胁并触发情绪反应——焦虑、愤怒、恐惧都从这里发出。它反应极快，往往在你「想清楚」之前就已经触发了。"},{h:"前额叶：理性的声音",p:"前额叶皮质负责理性思考、调节情绪。当它活跃时，你能够「退一步想想」。但在高压和疲劳时，前额叶的控制力会减弱，杏仁核更容易占主导。"},{h:"如何增强前额叶的控制力",p:"①命名情绪：说出「我感到焦虑」就能激活前额叶。\n②深呼吸：刺激迷走神经，激活副交感神经系统。\n③运动：30分钟有氧运动后，前额叶活性显著提升。\n④充足睡眠：睡眠不足直接削弱前额叶功能。"}]},
  {cat:"心理韧性",ic:"💪",title:"失败之后，如何重新站起来",desc:"心理弹性的科学，以及你能做的五件事…",
   full:[{h:"什么是心理韧性？",p:"心理韧性不是「感受不到痛苦」，而是在经历痛苦后，依然能够恢复、适应甚至成长的能力。研究表明它不是天生的，而是可以培养的。"},{h:"五件你现在就能做的事",p:"①允许自己悲伤：压抑情绪会消耗更多心理资源。\n②找到可控的小事：整理桌面、完成一项作业——重建掌控感。\n③换一个叙事框架：不是「我失败了」，而是「这次没成功，我从中学到了……」\n④寻求连接：与信任的人分享，孤独会放大痛苦。\n⑤给自己时间：心理伤口和身体伤口一样，愈合需要时间。"}]},
  {cat:"大学适应",ic:"🎓",title:"大一入学焦虑，很正常",desc:"为什么这么多人开学就崩溃？如何平稳度过适应期…",
   full:[{h:"适应期的本质",p:"进入大学，几乎所有的外部参照都消失了：没有父母的日常照料，没有老师的时刻督促，没有熟悉的朋友，没有确定的节奏。这种「失重感」是触发焦虑的主要原因，不是你的问题，是环境巨变后的正常反应。"},{h:"最常见的适应困难",p:"① 和室友相处不来，感到格格不入\n② 课程难度突然提升，跟不上节奏\n③ 对专业不感兴趣，后悔选择\n④ 想家，思念原来的环境和朋友\n⑤ 感到孤独，建立友谊比想象中难"},{h:"经过验证的应对方法",p:"① 给自己一个「适应期」：三个月内有不适是正常的，不要急着下结论\n② 主动做一件小事：加入一个社团、和同学一起吃一顿饭，打破陌生感\n③ 保持一个熟悉的习惯：和高中一样的运动、音乐、爱好，锚定自我\n④ 允许想家：想家不是脆弱，是你有值得珍惜的东西\n⑤ 用语言表达：对辅导员或心理老师说「我不太适应」，这本身就是一种力量"}]},
  {cat:"学业压力",ic:"📚",title:'"我好像越来越不会学习了"',desc:"学习动力消失、效率低下背后的心理机制…",
   full:[{h:"为什么大学生容易失去学习动力？",p:"高中时，外部压力（高考、老师、家长）是主要驱动力。进入大学，这些外部压力消失，而内在动机还没有建立起来，就会出现「漂浮感」——知道要学，但就是提不起劲。"},{h:"「拖延」背后的真实原因",p:"拖延通常不是懒，而是一种情绪回避。面对任务时产生的焦虑、自我怀疑、对失败的恐惧，让大脑选择逃进手机或娱乐来获取即时满足感。越拖，罪恶感越重，越难开始，形成恶性循环。"},{h:"打破循环的方法",p:"① 两分钟规则：任何任务，先只做2分钟，之后大脑通常会继续\n② 缩小目标：不是「完成这篇论文」而是「写100个字」\n③ 环境设计：换一个学习场所，减少手机干扰\n④ 接受「够好」：完成好过完美，先完成再优化\n⑤ 识别情绪：拖延前问自己「我在逃避什么感受」"}]},
  {cat:"情感心理",ic:"💛",title:"失恋后，我能做什么？",desc:"分手的痛是真实的，科学地走出来…",
   full:[{h:"失恋的痛是真实的神经反应",p:"研究发现，失恋激活的大脑区域和身体疼痛高度重叠——所以分手的痛是「真实」的疼痛，不是矫情。了解这一点，能帮助你对自己更宽容。"},{h:"正常的痛苦时间线",p:"心理学研究显示，大多数人在分手后3-6个月内情绪最低谷，之后逐渐改善。但每个人不同——有人两周恢复，有人需要一年。没有「正确」的时间表，不要逼自己「快点好起来」。"},{h:"有效的自我帮助",p:"① 允许悲伤：压抑情绪会让它持续更久，好好哭一场反而恢复更快\n② 切断刺激：在痛苦期减少查看对方动态的频率\n③ 重建生活结构：规律作息、运动、和朋友在一起\n④ 重新认识自己：失恋是重新了解「没有这段关系的我是谁」的机会\n⑤ 不要急于开始新关系：给自己时间真正愈合"},{h:"需要警惕的信号",p:"如果超过3个月仍无法正常生活、学习、睡眠，或出现伤害自己的念头，请认真寻求心理支持。这不是「想开点」能解决的，需要专业帮助。"}]},
  {cat:"人际关系",ic:"👥",title:"社恐了怎么办？",desc:"内向、害羞与社交焦虑的区别，以及可以做的事…",
   full:[{h:"三个容易混淆的概念",p:"内向：天生更喜欢独处或小圈子，独处是充电方式，不是病。\n害羞：面对陌生人时的羞涩感，多数人都有，程度不同。\n社交焦虑：对社交场合有强烈恐惧，会主动回避，影响日常生活。前两者是性格特质，社交焦虑是需要被认真对待的心理状态。"},{h:"社交焦虑的常见表现",p:"害怕被人评价或嘲笑 / 说话前反复措辞，说完反复回想 / 在人多的地方呼吸困难或脸红 / 因为害怕而拒绝一些机会 / 独处时反复回放「社交事故」"},{h:"可以尝试的方法",p:"① 从低风险社交开始：点餐时多说一句话，和同学打个招呼\n② 关注「做了什么」而不是「感觉如何」：行动优先于感受\n③ 接受「不完美的表现」：说错一句话不会导致灾难\n④ 认知挑战：问自己「最坏的情况是什么？它发生的概率有多大？」\n⑤ 如果症状严重影响生活，认知行为治疗（CBT）对社交焦虑效果显著"}]},
  {cat:"自我成长",ic:"🌱",title:"你不是「废物」，你只是倦怠了",desc:"大学生倦怠综合征：识别、理解与走出…",
   full:[{h:"什么是倦怠？",p:"倦怠（Burnout）不是懒，是长期过度付出后身心资源的耗尽。它有三个核心特征：情绪耗竭（什么都提不起劲）、去人格化（对曾经喜欢的事变得冷漠）、成就感降低（觉得自己做什么都没用）。"},{h:"大学生倦怠的特殊之处",p:"大学的倦怠往往不是「太忙了」造成的，而是「付出和意义感脱节」。你可能在拼命学习，但不知道为什么，或者感觉努力没有回报。这种「空转」是最耗能的状态。"},{h:"走出倦怠的路径",p:"① 先停下来：倦怠时强迫自己继续只会更糟，允许自己休息\n② 找回一件「只为自己」的事：不为绩点、不为未来，就是喜欢\n③ 降低标准：从「要做好」到「先做完」，恢复行动感\n④ 和人说话：倦怠时人容易孤立，说出来能打破这个循环\n⑤ 重新连接意义：问自己「如果没有这些外部压力，我想做什么？」"}]},
  {cat:"情绪管理",ic:"😤",title:"愤怒来了，怎么办？",desc:"不是压下去，而是健康地释放与转化…",
   full:[{h:"愤怒是信号，不是敌人",p:"愤怒的本质是「我的某个重要需求或边界被侵犯了」的信号。压抑愤怒不会让它消失，它会积累，转化成更持久的抑郁、冷漠或爆发。"},{h:"愤怒时大脑发生了什么",p:"愤怒触发杏仁核，让前额叶「下线」——这就是为什么激动时我们会说出事后后悔的话。了解这个机制，能帮助我们在愤怒升级前给自己一个「暂停」。"},{h:"即时冷静的方法",p:"① 物理离开现场：暂时离开激发愤怒的环境，给大脑降温\n② 4-7-8呼吸：吸气4秒、屏息7秒、呼气8秒，激活副交感神经\n③ 延迟反应：「我需要想一想再回复你」是成熟的边界设置\n④ 运动释放：快走、跑步、打球，让肾上腺素通过身体释放出去"},{h:"事后处理",p:"① 找出真正的需求：愤怒背后是什么？被忽视？不被尊重？压力太大？\n② 用「我」陈述表达：「我感到很难受，因为……」而不是「你总是……」\n③ 若伤害了别人，事后真诚道歉并解释情绪来源"}]},
  {cat:"家庭关系",ic:"🏠",title:"和父母吵架了，怎么办？",desc:"大学生最常见的家庭冲突模式与应对…",
   full:[{h:"为什么大学阶段家庭冲突会增加？",p:"上大学意味着你开始真正「分离」——形成自己的价值观、交友方式、生活节奏。这个过程不可避免地和父母产生摩擦，因为他们还记得「那个需要照顾的你」，而你需要的空间越来越大。"},{h:"最常见的冲突类型",p:"① 专业/就业方向不认同：「你学这个有什么用？」\n② 恋爱问题：父母不认可你的另一半\n③ 生活方式分歧：作息、消费、社交\n④ 过度控制与侵犯隐私\n⑤ 情感表达不畅：明明关心，但表达方式让人窒息"},{h:"有效的处理方式",p:"① 冷静期先冷静：激烈争吵后立刻沟通往往适得其反，给双方一天时间\n② 理解代际差异：父母的担忧来自他们成长时期的现实，不是恶意\n③ 表达感受而非指控：「我感到被不信任，这让我很难受」比「你从来不理解我」更容易被听见\n④ 在小事上让步，在核心问题上坚持：知道哪些值得battle\n⑤ 找到共同语言：父母真正担心的通常是你的安全、幸福和未来，从这里出发沟通"}]},
  {cat:"自我认知",ic:"🪞",title:"我真的了解自己吗？",desc:"认识「真实的自我」与「表演的自我」…",
   full:[{h:"两种自我",p:"我们都有「给别人看的自我」和「独处时的自我」。问题是，当我们过度迎合外部期待时，「表演的自我」会越来越强，「真实的自我」越来越模糊，最终我们连自己都不知道：我到底是什么样的人？我真正想要什么？"},{h:"认识真实自我的信号",p:"以下问题值得认真思考：\n① 做什么事情时，你会忘记时间？\n② 什么情境下你会感到充实（不是开心，是充实）？\n③ 你最害怕别人知道你的哪一面？\n④ 你的核心价值观是什么（不是父母的、社会的）？\n⑤ 如果没有任何评价，你会怎么生活？"},{h:"建立自我认知的方法",p:"① 写日记：不为给别人看，诚实记录想法和感受\n② 观察「情绪的边界」：什么让你感到愤怒或委屈？这指向你真正在乎的东西\n③ 尝试新体验：自我认知需要素材，用行动去探索\n④ 接受模糊期：20岁左右还没想清楚「我是谁」是正常的，不是缺陷"}]},
  {cat:"心理健康常识",ic:"📋",title:"什么时候该找心理咨询？",desc:"消除误区：心理咨询不是「有病才去」…",
   full:[{h:"关于心理咨询最大的误解",p:"很多人认为心理咨询是「心理有问题」才去的。实际上，心理咨询更像是「健身房」——你不需要受伤才能去健身，你也不需要崩溃才能去咨询。任何时候你觉得「有些事想和专业的人聊聊」，都是合适的时机。"},{h:"这些情况下，咨询是有帮助的",p:"① 持续两周以上的低落、焦虑、空洞感\n② 学习、睡眠、人际关系受到明显影响\n③ 反复有相同的困扰，自己解决不了\n④ 经历了重大失去（失恋、考试失败、家庭变故）\n⑤ 只是想整理一下自己的思路，找人倾听\n⑥ 人际关系中反复出现相似的问题"},{h:"找学校咨询的实用建议",p:"① 主动找辅导员或心理健康中心询问预约方式\n② 第一次咨询前写下你想聊的主要困扰（1-3个）\n③ 咨询师不会替你做决定，他/她帮助你更清楚地看见自己\n④ 如果第一个咨询师不合适，可以换人，这很正常\n⑤ 学校咨询通常免费，不用担心费用"}]},
,
  {cat:"自我认知",ic:"🪞",title:"什么是「讨好型人格」？",desc:"总是优先考虑别人感受，内心却越来越疲惫…",
   full:[{h:"讨好型人格的本质",p:"讨好型人格（也叫「取悦症」）的核心是：把他人的需求和感受放在自己之上，通过让别人满意来获得安全感和认可。这通常源于童年时学到的「只有我表现好/让别人开心，我才是安全的」的模式。"},{h:"常见表现",p:"· 难以拒绝别人，说「不」会感到极度愧疚\n· 总担心别人对自己不满意\n· 在意见分歧时，本能地顺着对方\n· 道歉比别人多，即使不是自己的错\n· 内心有很多委屈，但很少表达"},{h:"如何慢慢改变",p:"① 识别模式：当你感到「必须答应」时，先停顿3秒，问自己「我真的想这样做吗？」\n② 练习小拒绝：从低风险情境开始练习说不\n③ 区分「真诚的善良」和「出于恐惧的顺从」\n④ 允许别人不满意：对方的情绪不是你的责任\n⑤ 建立自我价值感：你的价值不取决于别人是否满意"}]},
  {cat:"焦虑管理",ic:"😤",title:"如何和「想太多」的自己和解？",desc:"反刍思维的成因与打破方法…",
   full:[{h:"什么是反刍思维？",p:"反刍思维是指反复回想同一件事——通常是痛苦的经历、失败、尴尬的瞬间或对未来的担忧——却没有推进解决问题。它像脑子里卡碟的CD，一遍遍重播。"},{h:"为什么大脑喜欢反刍？",p:"大脑的默认模式网络（DMN）在我们「无所事事」时最活跃，它会自动检索未解决的问题。这是进化遗留的机制——古代用来分析威胁，但现代的「威胁」（考试失利、被人误会）并不需要这么多反复分析。"},{h:"打破反刍的方法",p:"① 给「担心」安排专属时间：每天只在固定15分钟内允许自己担心，其他时间出现担心就说「等到那15分钟再想」\n② 行动导向替代分析导向：问自己「我能做什么」而不是「为什么会这样」\n③ 身体介入：散步、运动可以物理上打断大脑的反刍模式\n④ 写下来：把担忧写出来，能将它从「脑内无限循环」变成「有限的文字」\n⑤ 正念觉察：注意到自己在反刍时，不评判，只是温柔地把注意力带回当下"}]},
  {cat:"人际心理",ic:"🫂",title:"为什么你会感到孤独？",desc:"孤独感背后的心理机制，以及如何真正连接…",
   full:[{h:"孤独不等于独处",p:"孤独是一种主观感受——在人群中也可以感到孤独，独处时也可以感到充实。真正的孤独来自「渴望连接但感到连接不足」的落差。这种落差在大学阶段尤为普遍，因为旧有的支持网络（家人、高中朋友）消失了，新的还没建立。"},{h:"孤独的两种类型",p:"社交孤独：缺乏足够的社交互动，感到被隔绝\n情感孤独：虽然有社交，但缺乏深度、真实的情感连接\n大学里很多人的情况是「社交孤独」已经解决（认识了很多人），但「情感孤独」依然存在（没有能真正交心的朋友）。"},{h:"建立真实连接的方式",p:"① 自我披露：适度分享真实的自己（包括软弱的部分），才能引发真正的连接\n② 质量胜于数量：一个能深聊的朋友比十个点头之交更有价值\n③ 主动创造共同经历：一起经历某件事比说很多话更能建立联结\n④ 接受连接需要时间：真正的友谊通常需要6个月到1年的持续互动才能形成\n⑤ 允许自己有需求：主动联系别人不是麻烦，是给对方一个连接的机会"}]},
  {cat:"压力与健康",ic:"💪",title:"运动真的能改善情绪吗？",desc:"不是玄学，是神经科学——运动与大脑的关系…",
   full:[{h:"运动改善情绪的生物机制",p:"运动时，大脑分泌内啡肽（天然止痛剂）、多巴胺（奖励感）、血清素（情绪稳定剂）、去甲肾上腺素（注意力和能量）。这四种物质的组合，几乎就是抗抑郁药的作用机制。运动是经过科学验证的、最安全有效的情绪调节方式之一。"},{h:"多少运动才有效？",p:"研究表明：每周3次、每次30分钟的中等强度有氧运动（快走、慢跑、骑车），4-6周后可显著改善焦虑和情绪低落症状。不需要多剧烈，关键是持续和规律。"},{h:"从0开始的建议",p:"① 降低门槛：从每天10分钟开始，比什么都不做好100倍\n② 选择你喜欢的：跳绳、快走、羽毛球——形式不重要，坚持最重要\n③ 利用校园资源：大多数高校都有免费的操场和健身房\n④ 找个同伴：和朋友一起运动能显著提升坚持率\n⑤ 不要期待立竿见影：情绪改善通常在2-4周后才明显，坚持下去"}]}];
const MOODS = [
  {em:"🤢",lb:"糟糕",sc:1,col:"#A0B060"},{em:"😔",lb:"低落",sc:2,col:"#C8A860"},
  {em:"😐",lb:"一般",sc:3,col:"#D8C060"},{em:"😊",lb:"不错",sc:4,col:"#D0A860"},
  {em:"🥰",lb:"很好",sc:5,col:"#C07878"},
];
const WEEK_C = ["#A8C890","#D4B878","#D8C860","#D8C060","#A8C890","#88B8D0","#D0A0A0"];
const MED_STEPS = ["找一个安静的地方，坐下或躺下，闭上眼睛 🌙","将注意力放在呼吸上，感受空气进出鼻腔","吸气时，感受胸腔和腹部的扩张…\n呼气时，感受全身慢慢放松…","从头顶开始，慢慢扫描身体——头部放松，颈部放松，肩膀放松，双臂放松…","想象自己在一片宁静的草地上，微风轻拂，阳光温暖，感受那里的平静与安全…","如果思绪出现，不要评判它，轻轻地将注意力带回呼吸","慢慢地深吸一口气，呼气，感受当下这一刻的宁静 🌸"];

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
  const card2 = h('div',{style:{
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
    background:'rgba(255,255,255,0.1)',pointerEvents:'none'
  }});
  card2.appendChild(deco);

  // Date tag
  card2.appendChild(h('div',{style:{
    display:'inline-block',padding:'3px 10px',borderRadius:'20px',
    background:'rgba(255,255,255,0.2)',color:'rgba(255,255,255,0.9)',
    fontSize:'11px',fontWeight:'600',marginBottom:'14px',letterSpacing:'0.5px'
  }}, '🌅 ' + dateStr));

  // Quote
  card2.appendChild(h('div',{style:{
    fontSize:'17px',fontWeight:'700',color:'#fff',
    lineHeight:'1.7',marginBottom:'18px',
    textShadow:'0 1px 4px rgba(0,0,0,0.15)'
  }}, '"' + quote + '"'));

  // Divider
  card2.appendChild(h('div',{style:{
    height:'1px',background:'rgba(255,255,255,0.25)',marginBottom:'16px'
  }}));

  // Mindfulness practice
  const mindfulWrap = h('div',{style:{display:'flex',alignItems:'flex-start',gap:'12px'}});
  mindfulWrap.appendChild(h('div',{style:{
    flexShrink:'0',width:'36px',height:'36px',borderRadius:'10px',
    background:'rgba(255,255,255,0.2)',
    display:'flex',alignItems:'center',justifyContent:'center',fontSize:'18px'
  }},'🧘'));
  const mindfulText = h('div',null);
  mindfulText.appendChild(h('div',{style:{
    fontSize:'12px',color:'rgba(255,255,255,0.7)',marginBottom:'2px',fontWeight:'600',letterSpacing:'0.5px'
  }},'今日正念练习'));
  mindfulText.appendChild(h('div',{style:{
    fontSize:'13px',color:'rgba(255,255,255,0.95)',fontWeight:'700',marginBottom:'3px'
  }}, mindful.title));
  mindfulText.appendChild(h('div',{style:{
    fontSize:'12px',color:'rgba(255,255,255,0.8)',lineHeight:'1.6'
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
      },()=>setState({quizAns:{...quizAns,[quizStep]:i}}));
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
            const dimTotals = {}, dimCounts = {};
            quizActive.questions.forEach((q,idx)=>{
              if (!q.dim || quizAns[idx] === undefined) return;
              const answer = quizAns[idx];
              const value = Array.isArray(q.scoreByOption) ? q.scoreByOption[answer] : (q.rev ? q.opts.length-1-answer : answer);
              if (!Number.isFinite(value)) return;
              dimTotals[q.dim] = (dimTotals[q.dim]||0)+value;
              dimCounts[q.dim] = (dimCounts[q.dim]||0)+1;
            });
            const dimScores = {};
            Object.keys(dimTotals).forEach(k=>{dimScores[k]=Number((dimTotals[k]/dimCounts[k]).toFixed(2));});
            if (quizActive.title.includes('亲密关系')) {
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
            const total = quizActive.questions.reduce((sum,q,idx)=>{
              if (quizAns[idx] === undefined) return sum;
              const value = Array.isArray(q.scoreByOption) ? q.scoreByOption[quizAns[idx]] : (q.rev ? q.opts.length-1-quizAns[idx] : quizAns[idx]);
              return sum + (Number.isFinite(value) ? value : 0);
            },0);
            const maxScore = quizActive.questions.reduce((sum,q)=>{
              const values = Array.isArray(q.scoreByOption) ? q.scoreByOption : q.opts.map((_,i)=>q.rev ? q.opts.length-1-i : i);
              return sum + Math.max(...values);
            },0);
            const matched = quizActive.results.find(item=>Array.isArray(item.range)&&total>=item.range[0]&&total<=item.range[1]);
            if (!matched) {
              console.error('测评结果区间未覆盖当前总分：',quizActive.title,total,maxScore);
              return;
            }
            r = {...matched,totalScore:total,maxScore};
            if (quizActive.title.includes('自尊感受自评')) r.tag = '本次自评得分：'+total+'/30';
            else r.tag = (r.tag ? r.tag+' · ' : '')+'本次得分：'+total+'/'+maxScore;
          }
          if (r) {
            trackAction('quiz');
            setState({quizResult:r});
          }
          // Auto-save result and answer-level score summary to profile.
          if (r && quizActive) {
            const prof = state.userProfile || {};
            if (!Array.isArray(prof.testHistory)) prof.testHistory = [];
            const multidim = !!r.dimScores;
            let resultSummary = r.title || '';
            if (r.type === 'mbti') resultSummary = r.mbtiType+' · '+(MBTI_TYPES[r.mbtiType]?.name||'');
            else if (r.type === 'holland') resultSummary = '兴趣代码：'+Object.entries(r.dimScores).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k])=>k).join('');
            else if (r.type === 'bigfive') resultSummary = Object.entries(r.dimScores).map(([k,v])=>k+':'+v).join('，');
            else if (r.type === 'attachment') resultSummary = r.title;
            prof.testHistory.push({
              date:new Date().toLocaleDateString('zh-CN'),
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
    el.onclick = ()=>setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null});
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
        const clearBtn = btn('🗑 清空全部',{background:'none',border:'none',color:'#E07070',fontSize:'12px',cursor:'pointer',padding:'4px 8px',fontWeight:'600',fontFamily:'inherit'},()=>{
          if(!confirm('确定清空所有历史对话？')) return;
          localStorage.removeItem('lx_chat_history');
          setState({chatHistory:[]});
        });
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
          card2.onclick = ()=>setState({chatMsgs:session.msgs, showHistory:false})
    // 自动滚动到底部
    setTimeout(() => {
      const msgsEl = document.querySelector('.chat-msgs');
      if (msgsEl) msgsEl.scrollTop = msgsEl.scrollHeight;
    }, 50);;
          const firstMsg = session.msgs.find(m=>m.role==='user');
          const preview = firstMsg ? firstMsg.text.slice(0,40)+(firstMsg.text.length>40?'…':'') : '（空对话）';
          const timeStr = session.time || '';
          const topRow = h('div',{style:{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'6px'}});
          topRow.appendChild(h('div',{style:{fontSize:'12px',color:C.sub}},`对话 ${chatHistory.length-idx}`));
          const rightPart = h('div',{style:{display:'flex',alignItems:'center',gap:'10px'}});
          rightPart.appendChild(h('div',{style:{fontSize:'11px',color:C.light}},timeStr));
          const delBtn = btn('删除',{background:'none',border:'none',color:'#E07070',fontSize:'11px',fontWeight:'600',cursor:'pointer',padding:'2px 8px',borderRadius:'6px',fontFamily:'inherit'},(e)=>{
            e.stopPropagation();
            const newHist = state.chatHistory.filter((_,i)=>i!==realIdx);
            localStorage.setItem('lx_chat_history', JSON.stringify(newHist));
            setState({chatHistory:newHist});
          });
          delBtn.onmouseenter = ()=>{ delBtn.style.background='#FEE2E2'; };
          delBtn.onmouseleave = ()=>{ delBtn.style.background='none'; };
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
      // 保存当前对话到历史
      const cur = state.chatMsgs;
      if(cur.length > 1) {
        const hist = [...state.chatHistory, {
          msgs: cur,
          time: new Date().toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'})+' '+new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}),
          id: Date.now()
        }].slice(-30);
        localStorage.setItem('lx_chat_history', JSON.stringify(hist));
        _lastTopic = null; _turnCount = 0;
        _agentShownSkills = new Set();
        _agentMemory = {intents:[],severities:[],shownLabels:[],completedSkills:[]};
        setState({chatMsgs:[{role:'ai',text:getGreeting()}], chatHistory:hist});
      } else {
        _agentShownSkills = new Set();
        _agentMemory = {intents:[],severities:[],shownLabels:[],completedSkills:[]};
        setState({chatMsgs:[{role:'ai',text:getGreeting()}]});
      }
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
      const row = h('div',{style:{display:'flex',justifyContent:m.role==='user'?'flex-end':'flex-start',marginBottom:'16px',gap:'8px'}});
      if (messageIndex===0 && !chatMsgs.some(item=>item.role==='user')) row.classList.add('chat-first-greeting');
      const bubbleRow = row; bubbleRow.classList.add(m.role==='user'?'bubble-in-right':'bubble-in-left');
      if(m.role!=='user') { const aiAv = h('div',{class:'avatar',style:{background:G_BROWN,alignSelf:'flex-end'}}); aiAv.innerHTML = AI_AVATAR_SVG; row.appendChild(aiAv); }
      const col = h('div',null);
      col.appendChild(h('div',{class:`bubble ${m.role==='user'?'user':'ai'}`},m.text));
      col.appendChild(h('div',{style:{fontSize:'10px',color:C.light,marginTop:'3px',textAlign:m.role==='user'?'right':'left'}},new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})));
      row.appendChild(col);
      if(m.role==='user') row.appendChild(h('div',{class:'avatar',style:{background:'#F0D8C0',alignSelf:'flex-end'}},'👤'));
      msgsDiv.appendChild(row);
    });
    // 只在还没有流式内容时显示加载动画（避免流式时出现双头像）
    const lastMsg = chatMsgs[chatMsgs.length - 1];
    const isStreaming = lastMsg && lastMsg.role === 'ai';
    if(chatLoading && !isStreaming) {
      const row = h('div',{style:{display:'flex',gap:'8px',marginBottom:'16px'}});
      const aiAv2 = h('div',{class:'avatar',style:{background:G_BROWN}}); aiAv2.innerHTML = '<img class="lx-brand-logo ai-brand-logo" src="./assets/embedded/7602a8025b34.webp" alt="">'; row.appendChild(aiAv2);
      aiAv2.style.alignSelf = 'flex-end';
      row.appendChild(aiAv2);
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
      appendAgentSkillCards(restoredKeys, null, msgsDiv, true);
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
    const sb = btn('↑',{},()=>{ if(!state.chatInput.trim()||state.chatLoading) return; sendAI(); });
    sb.className='send-btn';
    if(!chatInput.trim()||chatLoading) sb.style.opacity='0.5';
    inputRow.appendChild(inp); inputRow.appendChild(micBtn); inputRow.appendChild(sb);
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
                 action:()=>{ const q=ALL_QUIZZES.find(x=>x.title.includes('亲密关系')); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},
    quiz_gad7: { icon:'😰', label:'GAD-7 焦虑自评', desc:'焦虑症状自评 · 非诊断',   module:'趣测馆',
                 action:()=>{ const q=ALL_QUIZZES.find(x=>x.title.includes('GAD')); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},
    quiz_sleep:{ icon:'😴', label:'睡眠习惯与困扰自查', desc:'近一个月睡眠状态观察（非PSQI）',   module:'趣测馆',
                 action:()=>{ const q=ALL_QUIZZES.find(x=>x.title.includes('睡眠')); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},
    quiz_resilience:{ icon:'🌱', label:'心理适应与恢复力', desc:'观察调整与求助方式',   module:'趣测馆',
                 action:()=>{ const q=ALL_QUIZZES.find(x=>x.title.includes('恢复力')); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},
    quiz_ses:    { icon:'⭐', label:'自尊感受自评', desc:'自我价值感受观察（改写版）',   module:'趣测馆',
                 action:()=>{ const q=ALL_QUIZZES.find(x=>x.title.includes('自尊')); if(q) setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); }},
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
{"intent":"焦虑|抑郁|压力|失眠|愤怒|孤独|学业|感情|人际|自我认知|放松|积极|危机|中性","severity":1到5,"actions":["chat","技能key"],"reply_hint":"一句给AI心理顾问的专业状态备注，说明当前用户的心理需求和可能的干预方向"}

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
function appendAgentSkillCards(actions, dispatch, msgsDiv, isRestore) {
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
  // 取消上一次未完成的请求
  if (_chatAbortController) { _chatAbortController.abort(); }
  _chatAbortController = new AbortController();
  const signal = _chatAbortController.signal;
  trackAction('chat');
  const newMsgs = [...state.chatMsgs, {role:'user',text:t}];
  setState({chatMsgs:newMsgs, chatInput:'', chatLoading:true});

  const presetReply = localReply(t, newMsgs);

  // 并行：意图识别
  const dispatchPromise = agentDispatch(t, newMsgs, signal);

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
    const finalReply = cleanReply(accumulated) || presetReply;
    const finalMsgs = [...newMsgs, {role:'ai', text: finalReply}];
    setState({chatMsgs:finalMsgs, chatLoading:false});
    saveCurrentChat(finalMsgs);

    // 渲染技能卡片
    const dispatch = await dispatchPromise;
    if (dispatch && Array.isArray(dispatch.actions) && dispatch.actions.length > 1) {
      setTimeout(() => {
        const msgsDiv = document.querySelector('.chat-msgs');
        if (msgsDiv) {
          const registry = SKILL_REGISTRY;
          const shown = dispatch.actions.filter(a => a !== 'chat' && registry[a] && !_agentShownSkills.has(a));
          appendAgentSkillCards(dispatch.actions, dispatch, msgsDiv);
          agentMemoryRecord(dispatch, registry, shown);
        }
      }, 80);
    }
    if (dispatch?.severity >= 5) {
      console.warn('[聆心 Agent] 危机信号，severity:', dispatch.severity);
    }

  } catch(err) {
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
  // 只有超过1条用户消息才值得保存
  if(msgs.filter(m=>m.role==='user').length < 1) return;
  // 更新 state.chatHistory 里最新的一条（或追加新的）
  try {
    const hist = state.chatHistory;
    // 检查是否是同一次对话（用第一条用户消息的文本匹配）
    const firstUser = msgs.find(m=>m.role==='user');
    const lastIdx = hist.length-1;
    const isSameSession = lastIdx >= 0 && hist[lastIdx].msgs.find(m=>m.role==='user')?.text === firstUser?.text;
    let newHist;
    if(isSameSession) {
      newHist = [...hist];
      newHist[lastIdx] = {...newHist[lastIdx], msgs};
    } else {
      newHist = [...hist, {
        msgs, id:Date.now(),
        time:new Date().toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'})+' '+new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})
      }].slice(-30);
    }
    localStorage.setItem('lx_chat_history', JSON.stringify(newHist));
    state.chatHistory = newHist;
  } catch(e){}
}

function renderArticleDetail(article, onBack) {
  const wrap = h('div',{class:'lx-page lx-page--article-detail',style:{padding:'0',background:C.bg,minHeight:'100%'}});
  const inner = h('div',{class:'article-reading-column',style:{padding:'0 4px 0'}});
  const header = card({padding:'20px',marginBottom:'16px'});
  header.classList.add('article-lead-card');
  header.appendChild(h('div',{style:{fontSize:'10px',color:C.brown,fontWeight:'600',marginBottom:'6px'}},article.cat));
  header.appendChild(h('h2',{style:{fontWeight:'800',fontSize:'20px',color:C.txt,margin:'0 0 8px',lineHeight:'1.4'}},article.title));
  header.appendChild(h('div',{style:{fontSize:'13px',color:C.sub}},article.desc.replace('…','')));
  inner.appendChild(header);
  (article.full||article.content).forEach(sec=>{
    const c = card({padding:'18px',marginBottom:'12px'});
    c.appendChild(h('div',{style:{fontWeight:'700',fontSize:'15px',color:C.txt,marginBottom:'10px'}},sec.h));
    c.appendChild(h('div',{style:{fontSize:'14px',color:C.txt,lineHeight:'1.9',whiteSpace:'pre-line'}},sec.p));
    inner.appendChild(c);
  });
  // 文章末尾治愈配图
  const imgData = {
    '神经科学': ['https://images.unsplash.com/photo-1499084732479-de2c02d45fcc?w=600&q=80','夜晚宁静的湖面，月光倒映水中'],
    '人际关系': ['https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=80','两人并肩坐在夕阳下'],
    '情绪管理': ['https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80','云雾缭绕的山顶，平静辽阔'],
    '心理韧性': ['https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?w=600&q=80','破石而出的嫩芽，生命力量'],
    '大学适应': ['https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=600&q=80','校园里金黄的落叶小径'],
    '学业压力': ['https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80','咖啡与书，温暖的学习时光'],
    '情感心理': ['https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=600&q=80','两朵花相依相偎，温柔粉色'],
    '自我认知': ['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80','清晨湖面倒影，自我与世界'],
    '焦虑管理': ['https://images.unsplash.com/photo-1474540412665-1cdae210ae6b?w=600&q=80','深林中透入的阳光，宁静治愈'],
    '人际心理': ['https://images.unsplash.com/photo-1521791136064-7986c2920216?w=600&q=80','相握的双手，温暖连接'],
    '压力与健康': ['https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600&q=80','晨跑的人影，活力与自由'],
    '今日小贴士': ['https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=600&q=80','秋日树林，金黄温暖'],
  };
  const cat = article.cat || '';
  const imgEntry = imgData[Object.keys(imgData).find(k=>cat.includes(k))||'今日小贴士'];
  if(imgEntry) {
    const imgWrap = h('div',{style:{borderRadius:'14px',overflow:'hidden',marginBottom:'12px',position:'relative'}});
    const img = h('img',{style:{width:'100%',height:'180px',objectFit:'cover',display:'block',borderRadius:'14px'}});
    img.src = imgEntry[0];
    img.alt = imgEntry[1];
    img.onerror = ()=>{ imgWrap.style.display='none'; };
    const imgCaption = h('div',{style:{position:'absolute',bottom:'0',left:'0',right:'0',padding:'8px 12px',background:'linear-gradient(transparent,rgba(0,0,0,.4))',color:'rgba(255,255,255,.85)',fontSize:'11px',borderRadius:'0 0 14px 14px'}},imgEntry[1]);
    imgWrap.appendChild(img);
    imgWrap.appendChild(imgCaption);
    inner.appendChild(imgWrap);
  }

  const note = h('div',{style:{background:C.greenL,borderRadius:'14px',padding:'14px',border:`1px solid ${C.border}`,textAlign:'center'}});
  note.appendChild(h('p',{style:{margin:'0',fontSize:'12px',color:C.sub}},'🌿 以上内容仅供参考，不构成专业医疗建议'));
  inner.appendChild(note);
  wrap.appendChild(inner);
  return wrap;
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
    c.onclick = ()=>{ trackAction('knowledge'); setState({kDetail:{cat:'今日小贴士',ic:t.ic,title:t.title,desc:t.sub,full:t.content}}); };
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
    const el = card({padding:'14px 16px',marginBottom:'8px',display:'flex',gap:'12px',cursor:'pointer'});
    el.classList.add('knowledge-article-card');
    el.onclick = ()=>{ trackAction('knowledge'); setState({kDetail:a}); };
    el.appendChild(h('div',{style:{width:'44px',height:'44px',borderRadius:'12px',background:C.bg,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:'0'}},iconEl(a.ic,34)));
    const info = h('div',null);
    info.appendChild(h('div',{style:{fontSize:'10px',color:C.brown,fontWeight:'600',marginBottom:'3px'}},a.cat));
    info.appendChild(h('div',{style:{fontWeight:'700',fontSize:'14px',color:C.txt,marginBottom:'3px'}},a.title));
    info.appendChild(h('div',{style:{fontSize:'12px',color:C.sub}},a.desc));
    el.appendChild(info);
    articleGrid.appendChild(el);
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
  // ── 基础徽章（tier 1）──
  {id:'quiz3',       ic:'🎭', name:'初识自己',   desc:'完成3个心理测试',     tier:1, condition:'完成3个心理测试'},
  {id:'mood7',       ic:'🌻', name:'心灵园丁',   desc:'连续7天记录心情',     tier:1, condition:'连续7天记录心情'},
  {id:'nightowl',    ic:'🦉', name:'深夜守护者', desc:'在深夜时段使用聊天',   tier:1, condition:'在22:00-06:00时段使用聊天'},
  {id:'knowledge5',  ic:'📚', name:'知识探索者', desc:'阅读5篇心理科普',     tier:1, condition:'阅读5篇心理科普'},
  {id:'breathe10',   ic:'🫁', name:'呼吸大师',   desc:'完成10次呼吸练习',    tier:1, condition:'完成10次呼吸练习'},
  {id:'chat20',      ic:'💬', name:'倾诉达人',   desc:'发送20条聊天消息',     tier:1, condition:'发送20条聊天消息'},
  // ── 进阶徽章（tier 2）──
  {id:'quiz10',      ic:'🏆', name:'深度探索者', desc:'完成10个心理测试',    tier:2, condition:'完成10个心理测试'},
  {id:'mood30',      ic:'🌳', name:'心灵守护者', desc:'连续30天记录心情',    tier:2, condition:'连续30天记录心情'},
  {id:'dawnbreak',   ic:'🌅', name:'晨光使者',   desc:'在清晨时段使用',       tier:2, condition:'在06:00-08:00时段使用'},
  {id:'knowledge20', ic:'📖', name:'知识智者',   desc:'阅读20篇心理科普',    tier:2, condition:'阅读20篇心理科普'},
  {id:'breathe30',   ic:'🌬️', name:'呼吸宗师',   desc:'完成30次呼吸练习',    tier:2, condition:'完成30次呼吸练习'},
  {id:'chat100',     ic:'💌', name:'知心挚友',   desc:'发送100条聊天消息',   tier:2, condition:'发送100条聊天消息'},
];
const TREE_STAGES = [
  {min:0,  emoji:'🌰', label:'一颗种子', hint:'开始你的自我关怀之旅吧'},
  {min:10, emoji:'🌱', label:'小芽初露', hint:'正在慢慢成长中'},
  {min:25, emoji:'🪴', label:'嫩叶舒展', hint:'你已经在路上了'},
  {min:50, emoji:'🌿', label:'枝繁叶茂', hint:'坚持带来了明显的成长'},
  {min:80, emoji:'🌳', label:'茁壮大树', hint:'你已经走了很远'},
  {min:120,emoji:'🌸', label:'繁花盛开', hint:'你的内心花园如此美丽'},
];

function loadAchievements() {
  try { return JSON.parse(localStorage.getItem('lx_ach')||'{}'); } catch{ return {}; }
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

function trackAction(type) {
  const ach = loadAchievements();
  ach.points = (ach.points||0) + 1;
  ach.events = ach.events || [];
  const now = new Date();
  ach.events.push({type, date: now.toISOString().slice(0,10), hour: now.getHours()});

  // 连续心情记录（需在徽章判定前计算）
  ach.moodStreak = ach.moodStreak || 0;
  const today = now.toISOString().slice(0,10);
  const yesterday = new Date(now-86400000).toISOString().slice(0,10);
  const lastMood = ach.events.filter(e=>e.type==='mood').map(e=>e.date).sort().pop();
  if (lastMood === today) {
    if (!ach._lastStreakDate || ach._lastStreakDate === yesterday) { ach.moodStreak++; }
    else if (ach._lastStreakDate !== today) { ach.moodStreak = 1; }
    ach._lastStreakDate = today;
  }

  // 解锁判定
  ach.badges = ach.badges || [];
  const quizCount = ach.events.filter(e=>e.type==='quiz').length;
  const moodStreak = ach.moodStreak || 0;
  const hasNight = ach.events.some(e=>e.type==='chat' && (e.hour>=22||e.hour<6));
  const hasDawn = ach.events.some(e => e.hour>=6 && e.hour<8);
  const knowledgeCount = ach.events.filter(e=>e.type==='knowledge').length;
  const breatheCount = ach.events.filter(e=>e.type==='breathe').length;
  const chatCount = ach.events.filter(e=>e.type==='chat').length;

  const checks = {
    quiz3: quizCount>=3,        quiz10: quizCount>=10,
    mood7: moodStreak>=7,       mood30: moodStreak>=30,
    nightowl: hasNight,        dawnbreak: hasDawn,
    knowledge5: knowledgeCount>=5,  knowledge20: knowledgeCount>=20,
    breathe10: breatheCount>=10,    breathe30: breatheCount>=30,
    chat20: chatCount>=20,          chat100: chatCount>=100,
  };
  Object.entries(checks).forEach(([id, ok]) => { if (ok && !ach.badges.includes(id)) { ach.badges.push(id); notifyBadge(id); } });

  saveAchievements(ach);
}

function getBadgeProgress(id, ach) {
  const events = ach.events || [];
  const moodStreak = ach.moodStreak || 0;
  switch(id) {
    case 'quiz3':       return {current: events.filter(e=>e.type==='quiz').length, target:3,  unit:'个测试'};
    case 'quiz10':      return {current: events.filter(e=>e.type==='quiz').length, target:10, unit:'个测试'};
    case 'mood7':       return {current: moodStreak, target:7,  unit:'天'};
    case 'mood30':      return {current: moodStreak, target:30, unit:'天'};
    case 'nightowl':    return {current: events.some(e=>e.type==='chat'&&(e.hour>=22||e.hour<6))?1:0, target:1, unit:'次'};
    case 'dawnbreak':   return {current: events.some(e=>e.hour>=6&&e.hour<8)?1:0, target:1, unit:'次'};
    case 'knowledge5':  return {current: events.filter(e=>e.type==='knowledge').length, target:5,  unit:'篇'};
    case 'knowledge20': return {current: events.filter(e=>e.type==='knowledge').length, target:20, unit:'篇'};
    case 'breathe10':   return {current: events.filter(e=>e.type==='breathe').length, target:10, unit:'次'};
    case 'breathe30':   return {current: events.filter(e=>e.type==='breathe').length, target:30, unit:'次'};
    case 'chat20':      return {current: events.filter(e=>e.type==='chat').length, target:20,  unit:'条'};
    case 'chat100':     return {current: events.filter(e=>e.type==='chat').length, target:100, unit:'条'};
    default: return {current:0, target:1, unit:''};
  }
}

function getTreeStage() {
  const pts = loadAchievements().points || 0;
  let stage = TREE_STAGES[0];
  for (const s of TREE_STAGES) { if (pts >= s.min) stage = s; }
  return {pts, ...stage};
}

function buildGrowthTreeCard() {
  const tree = getTreeStage();
  const cardEl = card({padding:'18px',marginBottom:'12px',textAlign:'center'});
  cardEl.classList.add('profile-growth-tree-card');
  cardEl.appendChild(h('div',{style:{fontWeight:'700',fontSize:'15px',color:C.txt,marginBottom:'12px'}},'🌳 我的成长树'));
  cardEl.appendChild(iconEl(tree.emoji,82,{margin:'0 auto 8px',transition:'transform .3s'}));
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
  // Tab switcher: bar / line
  const chartState = {mode: 'bar'};
  const tabRow = h('div',{style:{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'14px'}});
  tabRow.appendChild(h('div',{style:{fontWeight:'700',fontSize:'14px',color:C.txt}},'📊 情绪趋势图'));
  const tabSwitch = h('div',{style:{display:'flex',gap:'4px',background:C.bg,borderRadius:'8px',padding:'3px'}});
  ['柱状','折线'].forEach((lb,i)=>{
    const tb = h('button',{style:{padding:'3px 10px',borderRadius:'6px',fontSize:'11px',fontWeight:'600',border:'none',background:i===0?C.card:'none',color:i===0?C.brown:C.sub,boxShadow:i===0?'0 1px 4px rgba(0,0,0,.08)':'none',cursor:'pointer'}},lb);
    tb.onclick=()=>{
      chartState.mode = i===0?'bar':'line';
      // re-draw
      drawChart();
      // update tab styles
      tabSwitch.querySelectorAll('button').forEach((b,bi)=>{
        b.style.background = bi===i?C.card:'none';
        b.style.color = bi===i?C.brown:C.sub;
        b.style.boxShadow = bi===i?'0 1px 4px rgba(0,0,0,.08)':'none';
      });
    };
    tabSwitch.appendChild(tb);
  });
  tabRow.appendChild(tabSwitch);
  wc.appendChild(tabRow);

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
    document.getElementById('chart-hint').style.display = hasData?'none':'block';

    const n = days.length;
    const slotW = cW/(n-1);
    const scoreToY = s => padT + cH - ((s-1)/4)*cH;

    // Score colors
    const scoreColor = {5:'#C07878',4:'#D0A860',3:'#D8C060',2:'#C8A860',1:'#A0B060'};

    if(chartState.mode === 'bar') {
      // Draw horizontal grid lines
      [1,2,3,4,5].forEach(s=>{
        const y = scoreToY(s);
        ctx.beginPath(); ctx.strokeStyle=C.border; ctx.lineWidth=1;
        ctx.moveTo(padL,y); ctx.lineTo(padL+cW,y); ctx.stroke();
      });
      // Draw bars
      const barW = Math.min(slotW*0.6, 32);
      days.forEach((d,i)=>{
        const x = padL + i*slotW;
        if(d.score!==null) {
          const barH = ((d.score-1)/4)*cH;
          const y = padT+cH-barH;
          // gradient fill
          const grd = ctx.createLinearGradient(0,y,0,padT+cH);
          grd.addColorStop(0, scoreColor[d.score]);
          grd.addColorStop(1, scoreColor[d.score]+'44');
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.roundRect(x-barW/2, y, barW, barH, [4,4,0,0]);
          ctx.fill();
          // emoji on top
          ctx.font='12px serif'; ctx.textAlign='center';
          ctx.fillText(d.emoji, x, y-4);
        }
        // day label
        ctx.fillStyle = C.sub; ctx.font='10px PingFang SC,sans-serif'; ctx.textAlign='center';
        ctx.fillText(d.label, x, H-6);
      });
    } else {
      // Line chart
      // Grid
      [1,2,3,4,5].forEach(s=>{
        const y = scoreToY(s);
        ctx.beginPath(); ctx.strokeStyle=C.border; ctx.lineWidth=1;
        ctx.moveTo(padL,y); ctx.lineTo(padL+cW,y); ctx.stroke();
      });
      // Fill area
      const filled = days.filter(d=>d.score!==null);
      if(filled.length>1) {
        ctx.beginPath();
        let started=false;
        days.forEach((d,i)=>{
          if(d.score===null) return;
          const x=padL+i*slotW, y=scoreToY(d.score);
          if(!started){ctx.moveTo(x,y);started=true;}else{ctx.lineTo(x,y);}
        });
        // close for fill
        const lastFilled=days.reduce((a,d,i)=>d.score?i:a,-1);
        const firstFilled=days.findIndex(d=>d.score);
        ctx.lineTo(padL+lastFilled*slotW,padT+cH);
        ctx.lineTo(padL+firstFilled*slotW,padT+cH);
        ctx.closePath();
        ctx.fillStyle='rgba(176,123,58,0.12)'; ctx.fill();
        // Line
        ctx.beginPath(); started=false;
        days.forEach((d,i)=>{
          if(d.score===null) return;
          const x=padL+i*slotW, y=scoreToY(d.score);
          if(!started){ctx.moveTo(x,y);started=true;}else{ctx.lineTo(x,y);}
        });
        ctx.strokeStyle=C.brown; ctx.lineWidth=2.5; ctx.lineJoin='round'; ctx.stroke();
      }
      // Dots & emojis
      days.forEach((d,i)=>{
        const x=padL+i*slotW;
        if(d.score!==null){
          const y=scoreToY(d.score);
          ctx.beginPath(); ctx.arc(x,y,5,0,Math.PI*2);
          ctx.fillStyle='#fff'; ctx.fill();
          ctx.strokeStyle=C.brown; ctx.lineWidth=2; ctx.stroke();
          ctx.font='11px serif'; ctx.textAlign='center';
          ctx.fillText(d.emoji,x,y-10);
        }
        ctx.fillStyle=C.sub; ctx.font='10px PingFang SC,sans-serif'; ctx.textAlign='center';
        ctx.fillText(d.label,x,H-6);
      });
    }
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

  const saveBtn = btn('💾 保存档案',{width:'100%',padding:'14px',background:G_BROWN,color:'#fff',border:'none',borderRadius:'14px',fontSize:'15px',fontWeight:'700'},()=>{
    // 已经通过 onchange 实时保存，这里给视觉反馈
    const orig = saveBtn.textContent;
    saveBtn.textContent = '✓ 已保存';
    saveBtn.style.opacity = '0.8';
    setTimeout(()=>{ saveBtn.textContent=orig; saveBtn.style.opacity='1'; },1500);
  });
  formCard.appendChild(saveBtn);

  formCard.appendChild(btn('🗑 删除档案',{width:'100%',padding:'12px',background:'none',color:'#E07070',border:'1.5px solid #E07070',borderRadius:'14px',fontSize:'14px',fontWeight:'600',marginTop:'8px'},()=>{
    if(confirm('确定删除个人档案吗？测试记录将一并清除。')){
      state.userProfile = null;
      try{localStorage.removeItem('lx_profile');}catch{}
      render();
    }
  }));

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
  const banner2 = h('div',{style:{
    borderRadius:'18px', overflow:'hidden', marginBottom:'24px',
    background:'linear-gradient(135deg,#5BAEB0,#3E8E90,#2A6E72)',
    padding:'36px 36px', display:'flex', alignItems:'center', gap:'28px', position:'relative'
  }});
  // Decorative blobs
  const blob1 = h('div',{style:{position:'absolute',top:'-30px',right:'-30px',width:'160px',height:'160px',borderRadius:'50%',background:'rgba(255,255,255,0.07)',pointerEvents:'none'}});
  const blob2 = h('div',{style:{position:'absolute',bottom:'-40px',right:'120px',width:'120px',height:'120px',borderRadius:'50%',background:'rgba(255,255,255,0.05)',pointerEvents:'none'}});
  banner2.appendChild(blob1); banner2.appendChild(blob2);
  // Icon block
  const iconWrap = h('div',{style:{flexShrink:'0',width:'80px',height:'80px',borderRadius:'22px',background:'rgba(255,255,255,0.18)',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 4px 20px rgba(0,0,0,0.15)'}});
  iconWrap.innerHTML = '<img class="lx-brand-logo about-brand-logo" src="./assets/embedded/7602a8025b34.webp" alt="聆心 Logo">';
  banner2.appendChild(iconWrap);
  // Text block
  const textBlock = h('div',{style:{flex:'1'}});
  textBlock.appendChild(h('div',{style:{fontSize:'11px',color:'rgba(255,255,255,0.55)',letterSpacing:'3px',marginBottom:'6px',fontWeight:'600'}}, 'LINGXIN · 情绪陪伴'));
  textBlock.appendChild(h('h2',{style:{color:'#fff',fontWeight:'900',fontSize:'28px',margin:'0 0 8px',letterSpacing:'-0.5px'}}, '聆心'));
  textBlock.appendChild(h('p',{style:{color:'rgba(255,255,255,0.85)',fontSize:'14px',margin:'0 0 4px',lineHeight:'1.7'}}, '心灵同行，陪你慢慢变好'));
  textBlock.appendChild(h('p',{style:{color:'rgba(255,255,255,0.65)',fontSize:'13px',margin:'0',lineHeight:'1.7'}}, '每一次倾诉，都是勇敢的选择'));
  banner2.appendChild(textBlock);
  // Tag pill
  const pill = h('div',{style:{flexShrink:'0',padding:'8px 16px',borderRadius:'20px',background:'rgba(255,255,255,0.15)',border:'1px solid rgba(255,255,255,0.25)',color:'rgba(255,255,255,0.9)',fontSize:'12px',fontWeight:'600',backdropFilter:'blur(4px)',alignSelf:'flex-start'}});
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
    col.appendChild(h('div',{style:{fontSize:'22px',fontWeight:'800',color:C.brown}},s.n));
    col.appendChild(h('div',{style:{fontSize:'11px',color:C.sub,marginTop:'2px'}},s.l));
    stats.appendChild(col);
  });
  inner.appendChild(stats);

  // Mission
  const mission = h('div',{style:{background:C.brownL,borderRadius:'14px',padding:'16px',border:`1px solid ${C.border}`,marginBottom:'12px'}});
  mission.appendChild(h('div',{style:{display:'flex',alignItems:'center',gap:'6px',marginBottom:'8px'}},iconEl('🌿',20),h('span',{style:{fontWeight:'700',color:C.brown}},'我们的使命')));
  mission.appendChild(h('p',{style:{margin:'0',fontSize:'13px',color:C.txt,lineHeight:'1.8'}},'聆心致力于让每一位大学生都能方便地获得心理健康支持。我们相信，每一个人都值得被温柔对待，每一次倾诉都应该有人认真聆听。'));
  inner.appendChild(mission);

  // Info items
  const infoCard = card({overflow:'hidden',marginBottom:'12px'});
  [
    {ic:'💚',lb:'心灵源声计划介绍',sub:'致力于大学生心理健康的公益项目：让每一次情绪波动，都有一个安静的角落。'},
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

  // ── 风格选择器（仅聊天页显示在顶栏）──
  const tbRight = document.getElementById('tb-right');
  if (tbRight) {
    const existStyle = tbRight.querySelector('.style-sel');
    if (existStyle) existStyle.remove();
    if (state.page==='chat') {
      const curStyle = CHAT_STYLES[state.chatStyle] || CHAT_STYLES.gentle;
      const sel = document.createElement('select');
      sel.className = 'style-sel';
      sel.style.cssText = `padding:5px 8px;border-radius:8px;border:1.5px solid ${C.border};background:${C.card};color:${C.txt};font-size:12px;font-weight:600;cursor:pointer;outline:none;font-family:inherit;`;
      Object.entries(CHAT_STYLES).forEach(([k,v])=>{
        const opt = document.createElement('option');
        opt.value = k; opt.textContent = v.icon+' '+v.label;
        if (k===state.chatStyle) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.onchange = ()=>{
        const next = sel.value;
        try { localStorage.setItem('lx_style', next); } catch{}
        const msgs = [...state.chatMsgs];
        if (msgs.length===1 && msgs[0].role==='ai') msgs[0] = {role:'ai', text:CHAT_STYLES[next].greet};
        setState({chatStyle:next, chatMsgs:msgs});
      };
      tbRight.insertBefore(sel, dtBtn);
    }
  }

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
