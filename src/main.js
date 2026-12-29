import './styles/main.css';
import { MBTI_TYPES, MBTI_DIM_MAP, QUIZZES, ALL_QUIZZES } from './features/quiz/catalogue.js';
import { TIPS, ARTS, MOODS, MED_STEPS } from './data/content-library.js';
import { safeStorage as localStorage } from './services/storage.js';
import { createChatSessionId, upsertChatSession, getHistoricalChatSessions } from './features/chat/history.js';
import { calculateDimensionScores, calculateTotalScore, getQuizScoreBounds, findScoreRange, calculateMbtiScores, getMbtiType } from './features/quiz/scoring.js';
import { createInitialState, createAppStore } from './state/store.js';
import { iconEl, uiIcon } from './ui/icons.js';
import { createThemeColors, THEME_GRADIENTS } from './ui/theme.js';
import { h, card, banner, secTitle, btn } from './ui/dom.js';
import { BADGES, TREE_STAGES, createAchievementService } from './features/achievements/service.js';
import { buildGrowthStageIllustration } from './features/achievements/illustration.js';
import { createArticleIllustration } from './features/knowledge/illustrations.js';
import { createProfileRenderer } from './features/profile/render.js';
import { createKnowledgeRenderer } from './features/knowledge/render.js';
import { parseAgentDispatch } from './features/agent/dispatcher.js';
import { getDailyContent } from './data/daily.js';
import { localReply, hasCrisisSignal, resetLocalReplyState } from './features/chat/local-reply.js';
import { createQuizResultRenderers, getHollandCode, BIGFIVE_LABELS } from './features/quiz/results.js';
import { createRelaxViews } from './features/mood/relax.js';
import { createAboutRenderer } from './features/about/render.js';

// ─── CONFIG ───────────────────────────────────────────────────────────────────
// 后端代理地址（Render 线上部署）
// 本地开发时可改为 http://localhost:3000/api/chat
const API_URL = import.meta.env.VITE_API_URL || 'https://lingxin-server.onrender.com/api/chat';
// DeepSeek 官方 API 模型名（deepseek-chat / deepseek-reasoner）
// 若后端切换为 SiliconFlow，请改为 deepseek-ai/DeepSeek-V3
const MODEL   = "deepseek-chat";
const CRISIS_SAFETY_TEXT = '如果你现在可能会伤害自己，请先远离可能用于伤害自己的物品，尽量不要独处，并立即联系一位可信任的人陪在身边。在中国大陆可拨打全国统一心理援助热线 12356；如果危险迫在眉睫，请联系当地急救或警方。';

const C = createThemeColors(() => state.darkMode);
const { G_BROWN, G_GREEN, G_ROSE, G_PURPLE } = THEME_GRADIENTS;

// Gradient tokens are provided by src/ui/theme.js.


// ─── STATE ────────────────────────────────────────────────────────────────────
const appStore = createAppStore(createInitialState({storage:localStorage, createChatSessionId}));
const state = appStore.state;
const updateState = appStore.patch;
appStore.subscribe((currentState, patch) => {
  if ('darkMode' in patch) {
    document.body.classList.toggle('dark', currentState.darkMode);
    localStorage.setItem('lx_dark', currentState.darkMode ? '1' : '0');
  }
});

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
  updateState({quizDraft:draft});
  try { localStorage.setItem('lx_quiz_draft', JSON.stringify(draft)); } catch{}
}

function clearQuizDraft() {
  updateState({quizDraft:null});
  try { localStorage.removeItem('lx_quiz_draft'); } catch{}
}

function findQuizById(id) {
  // Featured quizzes and the full catalogue are separate collections.
  // A draft may originate from either entry point, so both must be searchable.
  return QUIZZES.find(quiz => quiz.id === id) ||
    ALL_QUIZZES.find(quiz => quiz.id === id) ||
    null;
}

function resumeQuizDraft() {
  const draft = state.quizDraft;
  if (!draft) return;
  const quiz = findQuizById(draft.quizId);
  const total = Array.isArray(quiz?.questions) ? quiz.questions.length : 0;
  if (!quiz || !total) { clearQuizDraft(); return; }
  const rawStep = Number.isInteger(draft.quizStep) ? draft.quizStep : 0;
  setState({
    quizActive: quiz,
    // 题库可能已改版，恢复时把题号限制在合法范围内，避免越界。
    quizStep: Math.min(Math.max(rawStep, 0), total - 1),
    quizAns: draft.quizAns || {},
    quizResult: null,
    returnTo: draft.returnTo || null,
  });
}

function saveProfile(profile) {
  updateState({userProfile:profile,profileDraftNew:false});
  try { localStorage.setItem('lx_profile', JSON.stringify(profile)); } catch{}
}
function updateProfile(patch) {
  const newProfile = { ...(state.userProfile || {}), ...patch };
  saveProfile(newProfile);
}

// ─── 综合记忆上下文：汇聚用户所有数据，让 AI 拥有完整记忆 ──────────────────
function buildMemoryContext(excludeSessionId = state.chatSessionId) {
  if (localStorage.getItem('lx_memory_enabled') === '0') return '';
  let categoryPrefs = {};
  try { categoryPrefs = JSON.parse(localStorage.getItem('lx_memory_categories') || '{}') || {}; } catch {}
  const allowed = key => categoryPrefs[key] !== false;
  const sections = [];
  const ach = (allowed('growth') || allowed('mood')) ? loadAchievements() : {};
  const p = state.userProfile;

  if (allowed('profile') && p) {
    const parts = [];
    if (p.nickname) parts.push('昵称：' + p.nickname);
    if (p.interests) parts.push('兴趣爱好或特长：' + p.interests);
    if (parts.length) sections.push('【基本信息】\n' + parts.join('\n'));
  }

  if (allowed('tests') && p?.testHistory?.length) {
    const tests = p.testHistory.map(t => {
      let line = `${t.date} ${t.testName}：${t.resultTitle}`;
      if (t.resultTag) line += `（${t.resultTag}）`;
      if (t.safetyFlag) line += '；安全提醒：PHQ-9第9题报告了死亡或自伤想法，后续对话应优先确认当下安全并鼓励寻求现实支持。';
      if (t.resultDesc) line += `\n  结果描述：${t.resultDesc.slice(0,120)}`;
      return line;
    }).join('\n');
    sections.push(`【心理测试历史】（共${p.testHistory.length}次）\n${tests}`);
  }

  if (allowed('mood')) {
    const recent = (state.moodDiaries || []).slice(0,14);
    if (recent.length) {
      const lines = recent.map(d => {
        const sc=d.mood?.sc||3, label=d.mood?.lb||'未知';
        return `${d.date} 心情：${label}(${sc}/5)${d.note?'，日记：「'+d.note.slice(0,80)+'」':''}`;
      }).join('\n');
      const scores=recent.map(d=>d.mood?.sc||3);
      const avg=(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1);
      const trend=scores.length<2?'数据不足':scores[0]>scores[scores.length-1]?'下降趋势':scores[0]<scores[scores.length-1]?'上升趋势':'平稳';
      sections.push(`【情绪记录】（最近${recent.length}天，平均心情${avg}/5，趋势：${trend}，连续记录${ach.moodStreak||0}天）\n${lines}`);
    }
  }

  if (allowed('gratitude')) {
    const grat=state.gratSaved||[];
    if(grat.length) sections.push(`【感恩日记】（共${grat.length}篇，最近7篇）\n`+grat.slice(0,7).map(g=>`${g.date}：${g.items.join('；')}`).join('\n'));
  }

  if (allowed('chats')) {
    const previousSessions=getHistoricalChatSessions(state.chatHistory||[],excludeSessionId);
    if(previousSessions.length){
      const summaries=previousSessions.slice(-8).map(s=>{
        const userMsgs=s.msgs.filter(m=>m.role==='user');
        if(!userMsgs.length)return null;
        return `${s.time||''}：${userMsgs.slice(0,3).map(m=>m.text.slice(0,60)).join(' → ')}`;
      }).filter(Boolean);
      if(summaries.length)sections.push(`【历史对话记录】（共${previousSessions.length}段，最近${summaries.length}段摘要）\n${summaries.join('\n')}`);
    }
  }

  if (allowed('growth')) {
    const parts=[];
    if(ach.points)parts.push(`成长积分：${ach.points}`);
    const tree=TREE_STAGES.reduce((current,stage)=>ach.points>=stage.min?stage:current,TREE_STAGES[0]);
    parts.push(`成长阶段：${tree.label}（${tree.hint}）`);
    if(ach.badges?.length){
      const names=ach.badges.map(id=>(BADGES.find(b=>b.id===id)||{}).name).filter(Boolean);
      if(names.length)parts.push(`已获徽章：${names.join('、')}`);
    }
    const knowledgeCount=new Set((ach.events||[]).filter(e=>e.type==='knowledge'&&e.key).map(e=>e.key)).size;
    if(knowledgeCount)parts.push(`已阅读科普文章：${knowledgeCount}篇`);
    const breatheCount=(ach.events||[]).filter(e=>e.type==='breathe').length;
    if(breatheCount)parts.push(`完成呼吸练习：${breatheCount}次`);
    if(parts.length)sections.push('【成长数据】\n'+parts.join('；'));
  }

  if(!sections.length)return '';
  return '\n\n══════ 用户记忆档案（AI 应主动参考以下信息进行个性化回应）══════\n\n'+
    sections.join('\n\n').slice(0,12000)+
    '\n\n══════ 记忆使用指引 ══════\n'+
    '1. 记忆档案中的内容才是可引用的历史事实；未出现的信息一律视为未知。\n'+
    '2. 严禁编造用户曾经来过、说过某句话、做过某项测试或分享过某件事。\n'+
    '3. 当前对话中的消息不属于历史对话，不得把它说成“上次”或“以前”；当前会话上下文由聊天消息提供。\n'+
    '4. 只有“历史对话记录”中明确列出的内容，才可称为此前交流；引用不得超出摘要实际内容。\n'+
    '5. 若没有历史对话记录，按首次交流处理，不暗示曾经见过用户。\n'+
    '6. 只在与当前话题相关时自然使用记忆，不要为了展示记忆而强行提及。';
}
function buildAIPreferenceContext() {
  const prefs=state.userProfile?.aiPreferences || {};
  const tone={gentle:'温柔自然，表达有温度但不刻意煽情',balanced:'平和客观，兼顾共情与理性',direct:'简洁直接，避免冗长铺垫'}[prefs.tone];
  const support={listen_first:'先认真倾听和理解，不急于给方案',advice_first:'先共情，再提供具体、可执行的建议',ask_first:'通过少量有针对性的问题帮助用户梳理'}[prefs.support];
  if(!tone&&!support) return '';
  return '【用户主动设置的交流偏好】\n' + [tone?'表达风格：'+tone:'',support?'回应方式：'+support:''].filter(Boolean).join('\n') + '\n请自然遵循，不要向用户复述设置内容。';
}

function setState(patch) {
  updateState(patch);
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

  // Swipe support：用 on* 属性赋值（会覆盖旧处理器），每次打开引导页都绑定到本次的 cur/goTo，
  // 避免闭包捕获首次打开的 cur 导致第二次打开后滑动错位。
  let startX = 0;
  ob.ontouchstart = e=>{ startX = e.touches[0].clientX; };
  ob.ontouchend = e=>{
    const dx = e.changedTouches[0].clientX - startX;
    if(dx < -50 && cur < total-1) goTo(cur+1);
    if(dx > 50 && cur > 0) goTo(cur-1);
  };
}

// Auto-show on first visit（引导层的初始 display:none 写在 index.html 内联样式中）
if(!localStorage.getItem('lx_onboarded')) {
  showOnboarding();
}



// ═══════════════════════════════════════════════════════════════════
// 对话引擎：多关键词权重匹配 + 上下文感知 + 丰富话术库
// ═══════════════════════════════════════════════════════════════════

// 每个场景：{ keys:匹配词[], weight:权重, replies:回复[] }
// 多个关键词同时出现时，取权重最高的场景
let _chatAbortController = null; // 取消进行中的请求

// ─── KNOWLEDGE DATA ───────────────────────────────────────────────────────────
// ─── RENDER HELPERS ───────────────────────────────────────────────────────────
// ─── PAGES ────────────────────────────────────────────────────────────────────


// 今日治愈卡片
function buildDailyCard() {
  const {quote, mindful, grad, dateStr} = getDailyContent();
  const wrap = h('div',{style:{marginBottom:'24px'}});

  // Section title
  wrap.appendChild(secTitle('ui:heart','今日治愈'));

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
      // 从热门卡进入同样要清掉旧的未完成草稿，避免旧草稿在完成本次测试时被一并清除。
      clearQuizDraft();
      setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null,returnTo:'quiz'});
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

// 结果页渲染器由 features/quiz/results.js 提供。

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

    if (quizResult.safetyFlag === true || (quizActive?.id === 'phq' && Number(quizAns?.[8]||0) > 0)) {
      const safety = card({padding:'16px',marginBottom:'14px',border:`1px solid ${C.safetyBorder}`,background:C.safetyBg});
      safety.appendChild(h('div',{style:{fontWeight:'800',fontSize:'14px',color:C.safetyTitle,marginBottom:'7px'}},'关于第9题：请把你的安全放在第一位'));
      safety.appendChild(h('p',{style:{fontSize:'13px',lineHeight:'1.8',color:C.safetyText,margin:'0 0 8px'}},'你表示过去两周出现过死亡或伤害自己的想法。无论总分是多少，这一回答都值得被认真对待。请尽快告诉一位可信任的人，并联系学校心理中心或专业医疗人员，进行面对面的进一步评估。'));
      safety.appendChild(h('p',{style:{fontSize:'12px',lineHeight:'1.7',color:C.safetySub,margin:0}},'如果你此刻有立即伤害自己的打算、已经采取行动，或无法确保自身安全，请不要独处，立即前往最近的急诊或联系当地紧急救援服务。'));
      wrap.appendChild(safety);
    }

    const note = card({padding:'14px',textAlign:'center',marginBottom:'16px'});
    note.appendChild(h('p',{style:{margin:'0',fontSize:'12px',color:C.sub}},'🌿 把这份结果当作了解近期状态的一面镜子，看看哪些地方值得继续保持，哪些地方可以慢慢调整。'));
    wrap.appendChild(note);

    // ── 生成结果卡片（与 MBTI 结果页共用同一实现）──
    wrap.appendChild(createResultShareCard({
      gradient:['#C8894A','#7A4818'],
      desc:quizResult.desc,
      fileName:`聆心测试结果-${quizResult.title}.png`,
      drawHead(ctx,W){
        ctx.font='72px serif'; ctx.textAlign='center';
        ctx.fillText('🎊',W/2,130);
        ctx.fillStyle='rgba(255,255,255,0.2)';
        ctx.roundRect(W/2-80,148,160,28,[14]); ctx.fill();
        ctx.fillStyle='rgba(255,255,255,0.9)'; ctx.font='bold 12px PingFang SC,sans-serif';
        ctx.textAlign='center'; ctx.fillText(quizResult.tag,W/2,167);
        ctx.fillStyle='#fff'; ctx.font='bold 32px PingFang SC,sans-serif';
        ctx.textAlign='center'; ctx.fillText(quizResult.title,W/2,218);
      }
    }));

    // 底部按钮统一走 renderQuizResultFooter：返回列表 + 带维度/安全上下文的“告诉 AI 我的结果”
    wrap.appendChild(renderQuizResultFooter());
    return wrap;
  }

  if (quizActive) {
    const questions = Array.isArray(quizActive.questions) ? quizActive.questions : [];
    const q = questions[quizStep];
    if (!q) {
      // 题库改版或草稿异常时的兜底，避免访问 undefined 崩溃。
      const fallback = h('div',{class:'page'});
      fallback.appendChild(card({padding:'24px',textAlign:'center'},
        h('p',{style:{fontSize:'13px',color:C.sub,lineHeight:'1.8',margin:'0 0 14px'}},'这份测评的内容似乎有更新，请返回测试列表重新开始。'),
        btn('返回测试列表',{width:'100%',padding:'12px',borderRadius:'12px',border:'1px solid '+C.border,background:C.card,color:C.txt,fontSize:'14px',fontWeight:'600'},()=>{clearQuizDraft();setState({quizActive:null,quizStep:0,quizAns:{},quizResult:null});})));
      return fallback;
    }
    const pct = ((quizStep+1)/questions.length)*100;
    const wrap = h('div',{class:'lx-page lx-page--quiz-session',style:{padding:'0',background:C.bg,minHeight:'100%'}});
    const body = h('div',{class:'quiz-session-panel',style:{padding:'12px 20px'}});
    body.appendChild(h('div',{style:{fontSize:'12px',color:C.sub,marginBottom:'8px'}},`第 ${quizStep+1} 题，共 ${questions.length} 题`));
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
      });
      body.appendChild(ob);
    });
    const row = h('div',{style:{display:'flex',gap:'10px'}});
    if (quizStep > 0) {
      row.appendChild(btn('上一题',{flex:'1',padding:'14px',background:C.card,color:C.txt,border:`1.5px solid ${C.border}`,borderRadius:'14px',fontSize:'15px',fontWeight:'600'},
        ()=>setState({quizStep:quizStep-1})));
    }
    row.appendChild(btn(quizStep===questions.length-1?'查看结果 →':'下一题 →',{flex:quizStep>0?'2':'1',padding:'14px',background:quizAns[quizStep]!==undefined?G_BROWN:C.border,color:'#fff',border:'none',borderRadius:'14px',fontSize:'15px',fontWeight:'700',opacity:quizAns[quizStep]===undefined?'0.6':'1'},
      ()=>{
        if(quizAns[quizStep]===undefined) return;
        if(quizStep<questions.length-1){ setState({quizStep:quizStep+1}); }
        else {
          clearQuizDraft();
          // Centralized, explicit scoring. Keep the result in this outer scope for history persistence.
          let r = null;
          if (quizActive.id === 'mbti') {
            const scores = calculateMbtiScores(quizActive.questions,quizAns,MBTI_DIM_MAP);
            const type = getMbtiType(scores);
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
            if (quizActive.id === 'phq') r.safetyFlag = Number(quizAns?.[8] || 0) > 0;
            trackAction('quiz',quizActive.id);
            setState({quizResult:r});
          }
          // Auto-save result and answer-level score summary to profile.
          if (r && quizActive) {
            const prof = {...(state.userProfile || {})};
            prof.testHistory = Array.isArray(prof.testHistory) ? [...prof.testHistory] : [];
            let resultSummary = r.title || '';
            if (r.type === 'mbti') resultSummary = r.mbtiType+' · '+(MBTI_TYPES[r.mbtiType]?.name||'');
            else if (r.type === 'holland') resultSummary = '兴趣代码：'+getHollandCode(r.dimScores);
            else if (r.type === 'bigfive') resultSummary = Object.entries(r.dimScores).map(([k,v])=>k+'('+(BIGFIVE_LABELS[k]||k)+'):'+v).join('，');
            else if (r.type === 'attachment') resultSummary = r.title;
            prof.testHistory.push({
              date:new Date().toLocaleDateString('zh-CN'),
              testId:quizActive.id,
              testName:quizActive.title,
              safetyFlag:r.safetyFlag === true,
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
    body.appendChild(btn('暂时离开',{width:'100%',padding:'12px',background:'none',color:C.sub,border:`1.5px solid ${C.border}`,borderRadius:'14px',fontSize:'13px',fontWeight:'600',marginTop:'8px'},()=>{
      saveQuizDraft();
      const dest = state.returnTo === 'chat' ? 'chat' : 'quiz';
      setState({page:dest, quizActive:null, quizStep:0, quizAns:{}, quizResult:null, returnTo:null});
    }));
    wrap.appendChild(body);
    return wrap;
  }

  const wrap = h('div',{class:'lx-page lx-page--quiz',style:{padding:'4px 0 20px'}});
  wrap.appendChild(banner('g-brown','TRENDING · 趣测馆','探索真实的你',['人格探索 · 情绪观察 · 状态自查','每一次测试都是一次自我发现'],'🎭'));

  // ── 继续上次测试（有未完成的草稿时显示）──
  if (state.quizDraft) {
    const draft = state.quizDraft;
    const quiz = findQuizById(draft.quizId);
    if (quiz) {
      const totalQ = quiz.questions ? quiz.questions.length : 0;
      const answered = Object.keys(draft.quizAns || {}).length;
      const pct = totalQ > 0 ? Math.round(answered / totalQ * 100) : 0;
      const draftCard = card({padding:'16px',marginBottom:'16px',border:`2px solid ${C.brown}`,background:C.brownL});
      draftCard.appendChild(h('div',{style:{display:'flex',alignItems:'center',gap:'10px',marginBottom:'10px'}},
        uiIcon('archive',23),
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

  wrap.appendChild(secTitle('ui:sparkles','热门测试'));
  wrap.appendChild(buildQuizGrid());
  wrap.appendChild(secTitle('ui:clipboard-list','全部测试'));
  ALL_QUIZZES.forEach(q=>{
    const el = card({padding:'14px 16px',display:'flex',alignItems:'center',gap:'14px',marginBottom:'8px',cursor:'pointer'});
    el.classList.add('quiz-list-card');
    el.onclick = ()=>{clearQuizDraft();setState({quizActive:q,quizStep:0,quizAns:{},quizResult:null});};
    el.appendChild(h('div',{style:{width:'44px',height:'44px',borderRadius:'12px',background:C.bg,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:'0'}},iconEl(q.ic,34)));
    el.appendChild(h('div',{style:{flex:'1'}},h('div',{style:{fontWeight:'600',fontSize:'14px',color:C.txt}},q.title),h('div',{style:{fontSize:'11px',color:C.sub,marginTop:'2px'}},q.desc)));
    if (typeof q.questions?.length === 'number' && q.questions.length) el.appendChild(h('div',{style:{fontSize:'11px',color:C.brown,fontWeight:'600'}},q.questions.length+' 题'));
    wrap.appendChild(el);
  });
  return wrap;
}

function renderChat() {
  const {chatMsgs, chatInput, chatLoading} = state;

  const wrap = h('div',{class:'lx-chat-page',style:{display:'flex',flex:'1',minHeight:'0'}});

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
      const historyHeading = h('div',{style:{display:'flex',alignItems:'center',gap:'8px',fontWeight:'700',fontSize:'15px',color:C.txt}});
      historyHeading.appendChild(uiIcon('history',18));
      historyHeading.appendChild(h('span',null,'历史对话'));
      histHead.appendChild(historyHeading);
      const headBtns = h('div',{style:{display:'flex',gap:'8px',alignItems:'center'}});
      if(chatHistory.length>0) {
        const clearBtn = btn('清空全部',{background:'none',border:'none',color:'#E07070',fontSize:'12px',cursor:'pointer',padding:'4px 8px',fontWeight:'600',fontFamily:'inherit',display:'inline-flex',alignItems:'center',gap:'5px'},()=>{
          if(!confirm('确定清空所有历史对话？')) return;
          if (_chatAbortController) { _chatAbortController.abort(); _chatAbortController = null; }
          resetAgentMemory();
          localStorage.removeItem('lx_chat_history');
          // 当前会话同样属于历史：清空后立刻换一个新会话，避免下一次保存把旧对话重新写回历史。
          setState({chatHistory:[],chatMsgs:[{role:'ai',text:GREETING_TEXT}],chatSessionId:createChatSessionId(),chatLoading:false});
        });
        clearBtn.prepend(uiIcon('trash',14));
        headBtns.appendChild(clearBtn);
      }
      headBtns.appendChild(btn('× 关闭',{background:'none',border:'none',color:C.sub,fontSize:'13px',cursor:'pointer',padding:'4px 8px',fontFamily:'inherit'},()=>setState({showHistory:false})));
      histHead.appendChild(headBtns);
      histWrap.appendChild(histHead);
      const histList = h('div',{style:{flex:'1',overflowY:'auto',padding:'12px 16px'}});
      if(chatHistory.length===0) {
        histList.appendChild(h('div',{style:{textAlign:'center',color:C.light,fontSize:'13px',padding:'40px 0'}},'还没有历史对话记录，开始你的第一次聊天吧。'));
      } else {
        [...chatHistory].reverse().forEach((session, idx)=>{
          const realIdx = chatHistory.length - 1 - idx;
          const card2 = card({padding:'14px 16px',marginBottom:'10px',cursor:'pointer'});
          card2.style.animationDelay = `${idx*0.04}s`;
          card2.classList.add('card-enter');
          card2.onclick = () => {
            if (_chatAbortController) { _chatAbortController.abort(); _chatAbortController = null; }
            resetAgentMemory();
            setState({chatMsgs:session.msgs || [],chatSessionId:session.id || createChatSessionId(),showHistory:false,chatLoading:false});
          }
          const firstMsg = session.msgs.find(m=>m.role==='user');
          const preview = firstMsg ? firstMsg.text.slice(0,40)+(firstMsg.text.length>40?'…':'') : '（空对话）';
          const timeStr = session.time || '';
          const topRow = h('div',{style:{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'6px'}});
          topRow.appendChild(h('div',{style:{fontSize:'12px',color:C.sub}},`对话 ${chatHistory.length-idx}`));
          const rightPart = h('div',{style:{display:'flex',alignItems:'center',gap:'10px'}});
          rightPart.appendChild(h('div',{style:{fontSize:'11px',color:C.light}},timeStr));
          const delBtn = btn('删除',{background:'none',border:'none',color:'#B87979',fontSize:'11px',fontWeight:'600',cursor:'pointer',padding:'2px 8px',borderRadius:'6px',fontFamily:'inherit',display:'inline-flex',alignItems:'center',gap:'4px'},(e)=>{
            e.stopPropagation();
            const removingActive = session.id === state.chatSessionId;
            const newHist = state.chatHistory.filter((_,i)=>i!==realIdx);
            localStorage.setItem('lx_chat_history', JSON.stringify(newHist));
            if(removingActive) {
              // 删除的就是当前会话：同时换新会话 ID 并清空消息，否则下次发送会把它重新写回历史。
              if (_chatAbortController) { _chatAbortController.abort(); _chatAbortController = null; }
              resetAgentMemory();
              setState({chatHistory:newHist,chatMsgs:[{role:'ai',text:GREETING_TEXT}],chatSessionId:createChatSessionId(),chatLoading:false});
            } else {
              setState({chatHistory:newHist});
            }
          });
          delBtn.onmouseenter = ()=>{ delBtn.style.background='#FEE2E2'; };
          delBtn.onmouseleave = ()=>{ delBtn.style.background='none'; };
          delBtn.prepend(uiIcon('trash',13));
          rightPart.appendChild(delBtn);
          topRow.appendChild(rightPart);
          card2.appendChild(topRow);
          card2.appendChild(h('div',{style:{fontSize:'13px',color:C.txt}},preview));
          card2.appendChild(h('div',{style:{fontSize:'11px',color:C.light,marginTop:'4px'}},`共 ${session.msgs.filter(m=>m.role==='user').length} 轮提问`));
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
      resetAgentMemory();
      setState({chatMsgs:[{role:'ai',text:GREETING_TEXT}],chatSessionId:createChatSessionId(),chatInput:'',chatLoading:false});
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

      // 消息区不显示头像，仅通过左右位置区分双方。
      const messageLine = h('div',{class:'chat-message-line '+(isUserMessage?'user':'ai')});
      const col = h('div',{class:'chat-message-col'});
      const bubble = h('div',{class:`bubble ${isUserMessage?'user':'ai'}`});
      const isPendingResponse = chatLoading && !isUserMessage && messageIndex === visibleChatMsgs.length - 1 && !String(m.text || '').trim();
      if (isPendingResponse) {
        bubble.classList.add('chat-loading-bubble');
        bubble.style.display = 'inline-flex';
        bubble.style.alignItems = 'center';
        bubble.style.gap = '8px';
        bubble.appendChild(h('span',{style:{fontSize:'13px',color:C.sub}},'正在用心组织回应'));
        const dotsWrap = h('span',{style:{display:'inline-flex',alignItems:'center',gap:'3px'},'aria-hidden':'true'});
        [0,1,2].forEach(i=>dotsWrap.appendChild(h('span',{class:'dot-anim',style:{animationDelay:`${i*0.2}s`}})));
        bubble.appendChild(dotsWrap);
      } else {
        bubble.textContent = m.text || '';
      }
      col.appendChild(bubble);
      messageLine.appendChild(col);

      row.appendChild(messageLine);
      row.appendChild(h('div',{
        class:'chat-message-time '+(isUserMessage?'user':'ai')
      },new Date(m.timestamp || m.createdAt || Date.now()).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})));
      msgsDiv.appendChild(row);
    });
    // 空的 AI 占位消息已在上方显示加载提示，避免出现空白气泡或重复提示。
    aiWrap.appendChild(msgsDiv);
    setTimeout(()=>{ msgsDiv.scrollTo({top:msgsDiv.scrollHeight,behavior:"smooth"}); },10);

    // 恢复已展示的技能卡片（从子页面返回时卡片不丢失）
    const restoredKeys = [..._agentShownSkills];
    if (restoredKeys.length > 0) {
      appendAgentSkillCards(restoredKeys, msgsDiv, true);
    }

    const tags = h('div',{class:'mood-tags'});
    ['压力大','情绪低落','睡不着','有点矛盾','感到迷茫','心情不错'].forEach(tg=>{
      const tb = btn(tg,{},()=>sendAI(tg));
      tb.className='mood-tag';
      tags.appendChild(tb);
    });
    aiWrap.appendChild(tags);

    const inputRow = h('div',{class:'chat-input-row'});
    const inp = h('input',{class:'chat-input',placeholder:'说说你的心情…',value:chatInput});
    inp.oninput = e=>{ updateState({chatInput:e.target.value}); sb.style.opacity=(e.target.value.trim()&&!chatLoading)?'1':'0.5'; };
    inp.onkeydown = e=>{ if(e.key==='Enter' && !e.isComposing && e.keyCode!==229) sendAI(); };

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
      let recognitionFinished = false;
      // onerror 与 onend 可能先后触发，统一由 finishListening 收尾，避免重复 setState。
      const finishListening = () => {
        if (recognitionFinished) return;
        recognitionFinished = true;
        setState({chatListening:false});
        micBtn.style.background = C.card; micBtn.style.borderColor = C.border; micBtn.style.color = C.sub;
        inp.placeholder = '说说你的心情…';
      };
      recognition.onresult = (e) => {
        const text = Array.from(e.results).map(r=>r[0].transcript).join('');
        inp.value = text; updateState({chatInput:text});
        sb.style.opacity = text.trim()?'1':'0.5';
      };
      recognition.onerror = finishListening;
      // 识别结束只将文字保留在输入框，发送必须由用户主动确认。
      recognition.onend = finishListening;
      try {
        recognition.start();
      } catch (err) {
        finishListening();
        alert('语音识别启动失败，请检查麦克风权限后重试');
      }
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
  const articleSkill = (id, fallbackIcon='ui:lightbulb') => {
    const article = ARTS.find(item=>item.id===id);
    return {
      icon: fallbackIcon,
      label: article?.title || '心理科普',
      desc: article?.desc || '',
      module: '知愈馆',
      action: () => { if(article) setState({page:'knowledge',kDetail:article,returnTo:'chat'}); }
    };
  };
  // 由一个入口进入测评：统一清掉旧的未完成草稿，并返回聊天来源。
  const quizSkill = (collection, id, icon, label, desc) => {
    const quiz = collection.find(item=>item.id===id);
    return {
      icon, label, desc, module:'趣测馆',
      action: () => { if(quiz){ clearQuizDraft(); setState({quizActive:quiz,quizStep:0,quizAns:{},quizResult:null,page:'quiz',returnTo:'chat'}); } }
    };
  };
  // 小贴士详情按稳定 id 从 TIPS 取标题/副标题/正文，避免下标与文案各写一份。
  const tipSkill = (id, icon) => {
    const tip = TIPS.find(item=>item.id===id);
    return {
      icon, label: tip?.title || '今日小贴士', desc: tip?.sub || '', module:'知愈馆',
      action: () => { if(tip) setState({page:'knowledge',kDetail:{cat:'今日小贴士',ic:tip.ic,title:tip.title,desc:tip.sub,full:tip.content}, returnTo:'chat'}); }
    };
  };
  return {
    // ── 心情馆：放松练习 ──
    breath:    { icon:'🫁', label:'呼吸放松',     desc:'4-7-8呼吸法·3分钟',   module:'心情馆',
                 action:()=>setState({page:'mood',activeRelax:'breath', returnTo:'chat'}) },
    meditate:  { icon:'🌌', label:'冥想引导',     desc:'5分钟正念冥想',        module:'心情馆',
                 action:()=>setState({page:'mood',activeRelax:'meditate', returnTo:'chat'}) },
    gratitude: { icon:'🌸', label:'感恩日记',     desc:'记录三件好事',         module:'心情馆',
                 action:()=>setState({page:'mood',activeRelax:'gratitude', returnTo:'chat'}) },
    doodle:    { icon:'🎨', label:'涂鸦释放',     desc:'用画笔表达情绪',       module:'心情馆',
                 action:()=>setState({page:'mood',activeRelax:'doodle', returnTo:'chat'}) },
    diary:     { icon:'📝', label:'心情日记',     desc:'记录今天的心情',       module:'心情馆',
                 action:()=>setState({page:'mood',activeRelax:null, returnTo:'chat'}) },

    // ── 趣测馆：热门测试（QUIZZES）──
    quiz_mbti: quizSkill(QUIZZES,'mbti','🎭','MBTI 风格偏好探索','观察四组偏好倾向（非官方测评）'),
    quiz_stress: quizSkill(QUIZZES,'stress','🌊','近期压力与身心状态自查','自编问卷，仅作状态观察'),
    quiz_eq: quizSkill(QUIZZES,'eq','quiz-emotional-ability-watercolor','情绪能力自我观察','观察觉察、调节与沟通维度'),
    quiz_phq: quizSkill(QUIZZES,'phq','🌧️','PHQ-9 症状自评','抑郁症状筛查参考，不作诊断'),

    // ── 趣测馆：全部测试（ALL_QUIZZES）──
    quiz_love: quizSkill(ALL_QUIZZES,'attachment','💕','亲密关系模式探索','观察焦虑与回避两个维度'),
    quiz_gad7: quizSkill(ALL_QUIZZES,'gad7','😰','GAD-7 焦虑自评','焦虑症状自评 · 非诊断'),
    quiz_sleep: quizSkill(ALL_QUIZZES,'sleep','😴','睡眠习惯与困扰自查','近一个月睡眠状态观察（非PSQI）'),
    quiz_resilience: quizSkill(ALL_QUIZZES,'resilience','🌱','心理适应与恢复力','观察调整与求助方式'),
    quiz_ses: quizSkill(ALL_QUIZZES,'self-esteem','⭐','自尊感受自评','自我价值感受观察（改写版）'),
    quiz_bigfive: quizSkill(ALL_QUIZZES,'bigfive','🧬','大五人格倾向探索','基于五因素框架的自编题目'),
    quiz_holland: quizSkill(ALL_QUIZZES,'holland','🧭','霍兰德职业兴趣','RIASEC六类兴趣探索 · 非标准化'),
    quiz_16pf: quizSkill(ALL_QUIZZES,'16pf','🔬','16维人格探索','自编人格特质探索'),

    // ── 知愈馆：今日小贴士（TIPS）──
    tip_breath478: tipSkill('breath478','🫁'),
    tip_grounding: tipSkill('grounding','🌿'),
    tip_sleep: tipSkill('sleep','🌙'),
    tip_morning: tipSkill('morning','☀️'),

    // ── 知愈馆：心理科普（按稳定 ID 绑定内容元数据）──
    art_sleep: articleSkill('sleep'),
    art_roommate: articleSkill('roommate'),
    art_emotion: articleSkill('emotions'),
    art_resilience: articleSkill('resilience'),
    art_adapt: articleSkill('adapt'),
    art_procrastinate: articleSkill('procrastinate'),
    art_breakup: articleSkill('breakup'),
    art_social: articleSkill('social'),
    art_burnout: articleSkill('burnout'),
    art_anger: articleSkill('anger'),
    art_family: articleSkill('family'),
    art_lonely: articleSkill('loneliness'),
    art_self: articleSkill('self'),
    art_counseling: articleSkill('counseling'),
    art_people_pleasing: articleSkill('people_pleasing'),
    art_rumination: articleSkill('rumination'),
    art_movement: articleSkill('movement'),
  };
})();

// ── 层1：意图识别 ── 轻量 250 token，返回结构化 actions 数组 ──────────
async function agentDispatch(userText, history, signal) {
  if (signal?.aborted || !userText?.trim()) return null;
  try {
    const memorySummary = buildMemorySummary();
    const messages = [
      ...(Array.isArray(history) ? history.slice(-4) : [])
        .filter(m => m && typeof m.text === 'string')
        .map(m => ({
          role: m.role === 'ai' ? 'assistant' : 'user',
          content: m.text
        })),
      { role: 'user', content: userText.trim() }
    ];

    const res = await fetch(API_URL, {
      signal,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        task: 'agent_dispatch',
        model: MODEL,
        max_tokens: 250,
        temperature: 0.2,
        context: memorySummary,
        messages
      })
    });
    if (!res.ok) return null;

    const data = await res.json();
    const rawResult = data.choices?.[0]?.message?.content;
    const dispatch = parseAgentDispatch(rawResult, Object.keys(SKILL_REGISTRY));
    if (!dispatch) {
      console.warn('[聆心 Agent] 调度结果未通过结构校验，本轮不展示推荐卡片。');
    }
    return dispatch;
  } catch (e) {
    if (e.name !== 'AbortError') console.warn('[聆心 Agent] dispatch失败，降级:', e.message);
    return null;
  }
}

// ── 模块颜色映射 ──────────────────────────────────────────────────────
const MODULE_STYLE = {
  '心情馆': { light:'#FBF0EE', border:'#E0C8C8', tc:'#8A5050', dark:{light:'#3B2D2E',border:'#5A4143',tc:'#D7A3A0'} },
  '趣测馆': { light:'#FBF0E4', border:'#E0D0B8', tc:'#9A6030', dark:{light:'#3C342A',border:'#5B4A38',tc:'#D8B58B'} },
  '知愈馆': { light:'#E8F4EE', border:'#B8D8C8', tc:'#3A6A50', dark:{light:'#2D3B31',border:'#435B49',tc:'#A6C9AD'} },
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

// 统一重置会话级的本地对话状态（清空历史、切换/删除/新建会话时共用）
function resetAgentMemory() {
  resetLocalReplyState();
  _agentShownSkills = new Set();
  _agentMemory = {intents:[],severities:[],shownLabels:[],completedSkills:[]};
}

// 记录一次推荐
function agentMemoryRecord(dispatch, registry, shownKeys) {
  if (!dispatch) return;
  if (dispatch.intent) _agentMemory.intents.push(dispatch.intent);
  if (dispatch.severity) _agentMemory.severities.push(dispatch.severity);
  (shownKeys || []).forEach(k => { if (registry[k]) _agentMemory.shownLabels.push(registry[k].label); });
  _agentMemory.intents = _agentMemory.intents.slice(-20);
  _agentMemory.severities = _agentMemory.severities.slice(-20);
  _agentMemory.shownLabels = [...new Set(_agentMemory.shownLabels)].slice(-30);
  _agentMemory.completedSkills = [...new Set(_agentMemory.completedSkills)].slice(-20);
}

// 用户完成某个技能后调用
function agentSkillCompleted(skillLabel, resultSummary) {
  _agentMemory.completedSkills.push(skillLabel);
  _agentMemory.completedSkills=[...new Set(_agentMemory.completedSkills)].slice(-20);
  cancelBreathingTimers();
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
    const first = _agentMemory.severities[0];
    const last = _agentMemory.severities.at(-1);
    const trend = _agentMemory.severities.length < 2 || last === first ? '稳定' : last > first ? '上升' : '下降';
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
  const skillsToShow = [...new Set(actions || [])]
    .filter(a => a !== 'chat' && registry[a] && (isRestore || !_agentShownSkills.has(a)))
    .slice(0, 2);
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
    const baseMs = MODULE_STYLE[moduleName] || MODULE_STYLE['知愈馆'];
    const ms = document.body.classList.contains('dark') ? {...baseMs,...baseMs.dark} : baseMs;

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
      ico.appendChild(sk.icon?.startsWith('ui:') ? uiIcon(sk.icon.slice(3),21) : iconEl(sk.icon,28));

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

const GREETING_TEXT = '想聊聊吗？';

// ── 主函数：Agent 增强版 sendAI（流式输出）───────────────────────────────
async function sendAI(userMsg, aiCtx) {
  const t = (userMsg||state.chatInput).trim();
  if(!t||state.chatLoading) return;
  const requestSessionId = state.chatSessionId;
  // 同一会话只允许一个请求；切换会话时由导航逻辑主动取消。
  const requestController = new AbortController();
  _chatAbortController = requestController;
  const signal = requestController.signal;
  // 客户端兜底超时：首包 50s，之后每收到一块数据重置 35s 空闲计时（均略大于服务端超时，避免先于服务端报错）。
  let clientTimedOut = false;
  let clientTimer = null;
  const armClientTimeout = (ms) => {
    clearTimeout(clientTimer);
    clientTimer = setTimeout(() => { clientTimedOut = true; requestController.abort(); }, ms);
  };
  armClientTimeout(50000);
  trackAction('chat');
  const userTimestamp = Date.now();
  const assistantTimestamp = userTimestamp;
  const newMsgs = [...state.chatMsgs, {role:'user',text:t,timestamp:userTimestamp}];
  saveCurrentChat(newMsgs);
  setState({chatMsgs:newMsgs, chatInput:'', chatLoading:true});

  const presetReply = localReply(t);
  const crisisSignal = hasCrisisSignal(t) || hasCrisisSignal(aiCtx) || /PHQ-9第9题.*(死亡|自伤)|安全提醒.*自伤/.test(aiCtx || '');

  // 当前消息单独传入调度器，历史中只保留此前消息，避免重复计算。
  const dispatchPromise = crisisSignal ? Promise.resolve({intent:'危机',severity:5,actions:['chat']}) : agentDispatch(t,newMsgs.slice(0,-1).slice(-4),signal);

  try {
    // 先插入一条空的 AI 消息，流式追加内容
    const streamMsgs = [...newMsgs, {role:'ai', text:'',timestamp:assistantTimestamp}];
    setState({chatMsgs:streamMsgs, chatLoading:true});

    const memoryCtx = buildMemoryContext(requestSessionId);
    const preferenceCtx = buildAIPreferenceContext();
    // 固定角色规则由服务端 SERVER_SYSTEM_PROMPT 统一提供；客户端只发送本次请求的动态上下文。
    const contextBlocks = [memoryCtx, preferenceCtx, aiCtx].filter(Boolean);

    const chatRes = await fetch(API_URL, {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 800,
        temperature: 0.7,
        stream: true,
        messages: [
          ...(contextBlocks.length ? [{ role: 'system', content: contextBlocks.join('\n\n') }] : []),
          ...newMsgs.slice(-20)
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
    // 服务端在部分非流式路径会以 200 + {error} 返回（如上游返回无效响应），需单独识别并提示给用户
    const contentType = chatRes.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const json = await chatRes.json().catch(()=>null);
      throw new Error('SERVER_MSG:' + (json?.error || '服务暂时不可用，请稍后重试'));
    }

    // 流式读取
    const reader = chatRes.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let accumulated = '';
    let buffer = '';

    const cleanReply = (raw) => raw
      .replace(/[（(]\s*(?:先共情|共情回应|情绪确认|开放式提问|引导深入|引导探索|鼓励表达|追问|安抚情绪|提出建议|给出建议|总结回应|安全评估|确认安全|停顿|倾听|共情|引导)[^）)]{0,24}[）)]/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    let rafPending = false;
    let serverError = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      armClientTimeout(35000);

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop(); // 保留可能不完整的最后一行

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === 'data: [DONE]') continue;
        if (!trimmed.startsWith('data: ')) continue;
        try {
          const json = JSON.parse(trimmed.slice(6));
          // 服务端流内错误事件：{error: "..."}，记录后在流读取循环外统一处理
          if (json.error) { serverError = String(json.error); break; }
          const delta = json.choices?.[0]?.delta?.content || '';
          if (delta) {
            accumulated += delta;
            if (!rafPending) {
              rafPending = true;
              requestAnimationFrame(() => {
                rafPending = false;
                if (signal.aborted || state.chatSessionId !== requestSessionId) return;
                const cleaned = cleanReply(accumulated) || accumulated;
                const liveMsgs = [...newMsgs, {role:'ai', text: cleaned,timestamp:assistantTimestamp}];
                updateState({chatMsgs:liveMsgs});
                const msgsDiv = document.querySelector('.chat-msgs');
                if (msgsDiv) {
                  const bubbles = msgsDiv.querySelectorAll('.bubble.ai');
                  const last = bubbles[bubbles.length - 1];
                  if (last) {
                    last.textContent = cleaned;
                    msgsDiv.scrollTo({top: msgsDiv.scrollHeight, behavior:'smooth'});
                  }
                }
              });
            }
          }
        } catch(e) { /* 跳过解析失败的行 */ }
      }
      if (serverError) break;
    }

    // Flush trailing UTF-8 bytes and the final unterminated SSE data line.
    buffer += decoder.decode();
    for (const tailLine of buffer.split('\n')) {
      const tail = tailLine.trim();
      if (!tail.startsWith('data: ') || tail === 'data: [DONE]') continue;
      try {
        const json = JSON.parse(tail.slice(6));
        if (json.error) { serverError = serverError || String(json.error); continue; }
        const delta = json.choices?.[0]?.delta?.content || '';
        if (delta) accumulated += delta;
      } catch {}
    }
    if (serverError && !accumulated) throw new Error('SERVER_MSG:' + serverError);

    // 流结束：先等调度结果，把安全提示合并进最终回复后只保存一次
    if (state.chatSessionId !== requestSessionId) return;
    const dispatch = await dispatchPromise;
    if (state.chatSessionId !== requestSessionId) return;
    let finalReply = cleanReply(accumulated) || presetReply;
    if ((crisisSignal || dispatch?.severity>=5) && !finalReply.includes('12356')) {
      finalReply += '\n\n' + CRISIS_SAFETY_TEXT;
    }
    const finalMsgs = [...newMsgs, {role:'ai', text: finalReply,timestamp:assistantTimestamp}];
    setState({chatMsgs:finalMsgs, chatLoading:false});
    saveCurrentChat(finalMsgs);

    // 渲染技能卡片
    const registry = SKILL_REGISTRY;
    const shown = dispatch && Array.isArray(dispatch.actions) ? [...new Set(dispatch.actions)].filter(a=>a!=='chat'&&registry[a]&&!_agentShownSkills.has(a)).slice(0,2) : [];
    agentMemoryRecord(dispatch,registry,shown);
    if(shown.length)setTimeout(()=>{if(state.chatSessionId!==requestSessionId)return;const msgsDiv=document.querySelector('.chat-msgs');if(msgsDiv)appendAgentSkillCards(dispatch.actions,msgsDiv);},80);

  } catch(err) {
    if (state.chatSessionId !== requestSessionId) return;
    // 请求被用户取消时静默处理，不显示错误；若是客户端超时触发的 abort，则走下方兜底回复
    if (err.name === 'AbortError' && !clientTimedOut) {
      setState({chatLoading:false});
      return;
    }
    console.error('[聆心] 请求失败:', err.message);
    const isNetwork = err instanceof TypeError || err.message === 'Failed to fetch';
    const isServerMsg = err.message.startsWith('SERVER_MSG:');
    const isHttpErr = err.message.startsWith('HTTP_') || isServerMsg;
    let errHint = '';
    if (clientTimedOut) errHint = '（响应超时，请稍后重试）';
    else if (isNetwork) errHint = '（网络连接失败，请检查网络后重试）';
    else if (isServerMsg) errHint = `（${err.message.slice(11)}）`;
    else if (isHttpErr) errHint = err.message.includes('429') ? '（请求太频繁，请稍后重试）' : '（服务暂时不可用，请稍后重试）';
    const fallbackDispatch=await dispatchPromise;
    if(state.chatSessionId!==requestSessionId)return;
    agentMemoryRecord(fallbackDispatch,SKILL_REGISTRY,[]);
    const safetyText=(crisisSignal||fallbackDispatch?.severity>=5)?'\n\n'+CRISIS_SAFETY_TEXT:'';
    const reply=((isNetwork||isHttpErr||clientTimedOut) ? presetReply+'\n\n'+errHint : presetReply)+safetyText;
    const finalMsgs=[...newMsgs,{role:'ai',text:reply,timestamp:assistantTimestamp}];
    setState({chatMsgs:finalMsgs, chatLoading:false});
    saveCurrentChat(finalMsgs);
  } finally {
    clearTimeout(clientTimer);
    if (_chatAbortController === requestController) _chatAbortController = null;
  }
}

// 单个会话最多保留的消息条数：请求只用最近 20 条，完整历史无限增长只会撑爆 localStorage 配额
const MAX_SESSION_MSGS = 200;

// 自动定期保存当前对话（不新建session，只更新当前）
function saveCurrentChat(msgs) {
  if (!Array.isArray(msgs) || !msgs.some(message => message.role === 'user')) return;
  try {
    const capped = msgs.length > MAX_SESSION_MSGS ? msgs.slice(-MAX_SESSION_MSGS) : msgs;
    let nextHistory = upsertChatSession(state.chatHistory, state.chatSessionId, capped);
    const saved = localStorage.setItem('lx_chat_history', JSON.stringify(nextHistory));
    if (saved === false && nextHistory.length > 1) {
      // 存储已满时丢弃较旧的会话再试一次，避免历史静默写失败
      nextHistory = nextHistory.slice(-Math.max(1, Math.floor(nextHistory.length / 2)));
      localStorage.setItem('lx_chat_history', JSON.stringify(nextHistory));
    }
    updateState({chatHistory:nextHistory});
  } catch (error) {
    console.warn('[聆心] 对话历史保存失败:', error);
  }
}


// 放松/记录页面由 features/mood/relax.js 提供。

// ─── 成长系统 ───────────────────────────────────────────────────────────────
function notifyBadge(id) {
  const b = BADGES.find(x=>x.id===id);
  if (!b) return;
  const tierLabel = b.tier===2 ? '🌟 进阶徽章' : '⭐ 获得徽章';
  const toast = document.createElement('div');
  toast.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:9999;background:linear-gradient(135deg,#3D2A10,#5A3A18);color:#fff;padding:24px 32px;border-radius:18px;text-align:center;box-shadow:0 12px 48px rgba(0,0,0,.4);animation:badgePop .45s cubic-bezier(.34,1.56,.64,1) both;pointer-events:none;';
  toast.appendChild(h('div',{style:{fontSize:'48px',marginBottom:'8px'}},b.ic));
  toast.appendChild(h('div',{style:{fontSize:'12px',opacity:'.7',letterSpacing:'2px',marginBottom:'4px'}},'🏅 '+tierLabel));
  toast.appendChild(h('div',{style:{fontSize:'18px',fontWeight:'800',marginBottom:'4px'}},b.name));
  toast.appendChild(h('div',{style:{fontSize:'12px',opacity:'.8'}},b.desc));
  document.body.appendChild(toast);
  setTimeout(()=>{ toast.style.transition='opacity .4s'; toast.style.opacity='0'; setTimeout(()=>toast.remove(),400); }, 3000);
}

const {loadAchievements, getLocalDayKey, trackAction, getBadgeProgress, getTreeStage, reconcileAfterDeletion} = createAchievementService({storage:localStorage, notifyBadge});
const reconcileAchievements = (filterEvents) => reconcileAfterDeletion(filterEvents);

const { renderBreathing, renderMeditation, renderGratitude, renderDoodle, cancelBreathingTimers } = createRelaxViews({
  state, updateState, setState, h, card, btn, C, G_BROWN, G_GREEN, G_PURPLE, MED_STEPS,
  getLocalDayKey, trackAction, agentSkillCompleted
});

const {
  createResultShareCard, renderMbtiResult, renderBigFiveResult, renderHollandResult,
  render16PFResult, renderQuizResultFooter, renderExplorationResult
} = createQuizResultRenderers({
  state, setState, h, card, btn, iconEl, C, G_BROWN, MBTI_TYPES, agentSkillCompleted, clearQuizDraft
});

const {renderKnowledge} = createKnowledgeRenderer({
  h, card, btn, banner, secTitle, iconEl, C, state, setState,
  TIPS, ARTS, buildDailyCard, trackAction, createArticleIllustration
});


// 往期日记归档卡片的展开态：跨同场景重渲染保留，避免保存心情/切深浅色后自动收起
let _moodDiaryOpen = false;

// 成长树使用独立的阶段插画，不再通过通用 Emoji 图标映射取图。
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
  const todayStr = getLocalDayKey();
  const legacyTodayStr = new Date().toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'});
  const todayEntry = state.moodDiaries.find(d=>d.date===todayStr || d.date===legacyTodayStr);
  // 回显：若 state 未设值但有今日记录，则从记录恢复
  const displayMood = moodSel || (todayEntry ? todayEntry.mood : null);
  const moodRow = h('div',{class:'mood-btns'});
  MOODS.forEach(m=>{
    const moodIcon = uiIcon('mood-'+m.sc,26);
    moodIcon.style.color = m.col;
    const mb = h('button',{class:'mood-btn',style:{border:`2px solid ${displayMood?.lb===m.lb?m.col:C.border}`,background:displayMood?.lb===m.lb?m.col+'20':C.bg}},moodIcon,h('span',{style:{fontSize:'10px',color:C.sub,fontWeight:'600'}},m.lb));
    mb.onclick=()=>setState({moodSel:m});
    moodRow.appendChild(mb);
  });
  mc.appendChild(moodRow);
  // textarea：不通过 h 的 value 属性设置（部分浏览器对未挂载 textarea 设 value 不可靠），改为创建后直接赋值
  const ta = h('textarea',{rows:'3',placeholder:'今天发生了什么？有什么想说的…（选填）',style:{width:'100%',padding:'10px 12px',borderRadius:'10px',border:`1.5px solid ${C.border}`,fontSize:'13px',lineHeight:'1.7',outline:'none',background:C.bg,color:C.txt,display:'block',marginBottom:'12px'}});
  // 回显笔记：优先用 state.moodNote，为空时回退到今日已保存的笔记
  ta.value = state.moodNoteDirty ? (moodNote || '') : (moodNote || (todayEntry ? (todayEntry.note || '') : ''));
  ta.oninput = e => { updateState({moodNote:e.target.value,moodNoteDirty:true}); };
  mc.appendChild(ta);
  const btnLabel = todayEntry ? '修改今天的心情' : '保存今天的心情';
  if (moodSaved) {
    const ok = h('div',{style:{textAlign:'center',padding:'8px',marginBottom:'8px',borderRadius:'10px',background:C.brownL,color:C.brown,fontSize:'13px',fontWeight:'600'}},'心情已记录');
    mc.appendChild(ok);
  }
  mc.appendChild(btn(btnLabel,{width:'100%',padding:'14px',background:(displayMood||moodSel)?G_ROSE:C.border,color:'#fff',border:'none',borderRadius:'12px',fontSize:'14px',fontWeight:'700'},()=>{
    const selMood = state.moodSel || displayMood;
    if(!selMood) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'});
    if (todayEntry) {
      const nextNote = state.moodNoteDirty ? state.moodNote.trim() : (todayEntry.note || '');
      const updatedDiaries=state.moodDiaries.map(entry=>entry.id===todayEntry.id?{...entry,date:todayStr,mood:selMood,note:nextNote,time:timeStr}:entry);
      localStorage.setItem('lx_d',JSON.stringify(updatedDiaries));
      setState({moodDiaries:updatedDiaries,moodSaved:true,moodNote:'',moodNoteDirty:false});
    } else {
      const e={id:Date.now(),mood:selMood,note:state.moodNote.trim(),date:todayStr,time:timeStr};
      const u=[e,...state.moodDiaries].slice(0,60);
      trackAction('mood'); localStorage.setItem('lx_d',JSON.stringify(u));
      setState({moodDiaries:u,moodSaved:true,moodNote:'',moodNoteDirty:false});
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
      const dateStr = getLocalDayKey(d);
      const legacyDateStr = d.toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'});
      const entry = moodDiaries.find(e=>e.date===dateStr || e.date===legacyDateStr);
      days.push({label, dateStr, score: entry?entry.mood.sc:null});
    }
    return days;
  }

  const chartCanvas = h('canvas',{id:'trend-canvas',width:'420',height:'140',style:{width:'100%',height:'auto',display:'block'}});
  wc.appendChild(chartCanvas);

  // Legend
  const legend = h('div',{style:{display:'flex',justifyContent:'center',gap:'12px',marginTop:'10px',flexWrap:'wrap'}});
  [...MOODS].reverse().forEach(m=>{
    const marker = h('span',{style:{width:'8px',height:'8px',borderRadius:'50%',background:m.col,display:'inline-block',flexShrink:'0'}});
    legend.appendChild(h('div',{style:{display:'flex',alignItems:'center',gap:'6px',fontSize:'11px',color:C.sub}},marker,m.lb));
  });
  wc.appendChild(legend);

  // Hint if no data
  const hint = h('div',{id:'chart-hint',style:{textAlign:'center',fontSize:'12px',color:C.light,marginTop:'8px',display:'none'}},'记录几天心情后，这里会展示你的情绪变化。');
  wc.appendChild(hint);

  function drawChart() {
    const canvas = document.getElementById('trend-canvas');
    if(!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const W = Math.max(1, rect.width || 420);
    const H = W / 3;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const pixelWidth = Math.round(W * dpr);
    const pixelHeight = Math.round(H * dpr);
    if(canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,W,H);

    const padL=Math.max(16,Math.min(22,W*0.05)), padR=10, padT=16, padB=30;
    const cW=W-padL-padR, cH=H-padT-padB;
    const days = getLast7Days();
    const hasData = days.some(d=>d.score!==null);
    const hintEl = document.getElementById('chart-hint');
    if(hintEl) hintEl.style.display = hasData?'none':'block';

    const slotW = cW/(days.length-1);
    const scoreToY = score => padT + cH - ((score-1)/4)*cH;
    [1,2,3,4,5].forEach(score=>{
      const y = scoreToY(score);
      ctx.beginPath();
      ctx.strokeStyle = C.border;
      ctx.lineWidth = 1;
      ctx.moveTo(padL,y);
      ctx.lineTo(padL+cW,y);
      ctx.stroke();
    });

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
      }
      ctx.fillStyle=C.sub;
      ctx.font=`${Math.max(9,Math.min(11,W/38))}px PingFang SC,sans-serif`;
      ctx.textAlign='center';
      ctx.fillText(day.label,x,H-6);
    });
    if(segment.length) drawSegment(segment);
  }

  // Draw after mount and redraw when the chart container changes size.
  setTimeout(() => {
    drawChart();
    if(typeof ResizeObserver !== 'undefined') {
      const chartObserver = new ResizeObserver(() => {
        if(!chartCanvas.isConnected) chartObserver.disconnect();
        else drawChart();
      });
      chartObserver.observe(chartCanvas.parentElement);
    }
  }, 30);
  moodJournalColumn.appendChild(wc);

  // Relax
  moodJournalColumn.appendChild(h('div',{class:'mood-section-title',style:{fontWeight:'700',fontSize:'15px',color:C.txt,marginBottom:'10px'}},'放松练习'));
  const relaxGrid = h('div',{class:'mood-relax-grid',style:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px',marginBottom:'16px'}});
  [{ic:'🫁',title:'呼吸放松',sub:'跟随引导深呼吸',id:'breath'},{ic:'🌌',title:'冥想引导',sub:'平静内心的练习',id:'meditate'},{ic:'📝',title:'感恩日记',sub:'记录三件好事',id:'gratitude'},{ic:'🎨',title:'涂鸦释放',sub:'用画笔表达情绪',id:'doodle'}].forEach(r=>{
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

  // 往期日记以归档卡片收纳，交互方式与个人中心的“我的徽章”一致。
  if(moodDiaries.length>0) {
    const diaryArchive = card({padding:'0',marginTop:'28px',overflow:'hidden'});
    diaryArchive.classList.add('mood-diary-archive');
    const diaryToggle = h('button',{type:'button',class:'mood-diary-toggle','aria-expanded':'false','aria-controls':'mood-diary-list'});
    diaryToggle.appendChild(uiIcon('archive',19));
    diaryToggle.appendChild(h('span',{class:'mood-diary-title'},'往期日记'));
    diaryToggle.appendChild(h('span',{class:'mood-diary-count'},'共 '+moodDiaries.length+' 篇'));
    const diaryArrow = uiIcon('chevron-down',16);
    diaryArrow.classList.add('mood-diary-arrow');
    diaryToggle.appendChild(diaryArrow);
    diaryArchive.appendChild(diaryToggle);
    const diaryBody = h('div',{id:'mood-diary-list',class:'mood-diary-list',style:{display:_moodDiaryOpen?'block':'none'}});
    if (_moodDiaryOpen) {
      diaryToggle.setAttribute('aria-expanded','true');
      diaryArrow.style.transform = 'rotate(180deg)';
      diaryToggle.style.background = 'var(--lx-paper)';
    }
    moodDiaries.forEach(d=>{
      const dc = card({padding:'12px 16px',marginBottom:'8px',display:'flex',alignItems:'flex-start',gap:'12px'});
      dc.classList.add('mood-diary-card');
      const moodMeta = MOODS.find(m=>m.lb===d.mood?.lb) || MOODS[2];
      const moodIcon = uiIcon('mood-'+moodMeta.sc,22);
      moodIcon.style.color = moodMeta.col;
      dc.appendChild(moodIcon);
      const info = h('div',{style:{flex:'1',minWidth:'0'}});
      info.appendChild(h('div',{style:{fontWeight:'600',fontSize:'13px',color:C.txt}},d.mood?.lb||'已记录'));
      if(d.note) info.appendChild(h('div',{style:{fontSize:'12px',color:C.sub,marginTop:'3px',lineHeight:'1.6',wordBreak:'break-word'}},d.note));
      info.appendChild(h('div',{style:{fontSize:'11px',color:C.light,marginTop:'4px'}},d.date+' '+d.time));
      dc.appendChild(info);
      diaryBody.appendChild(dc);
    });
    diaryArchive.appendChild(diaryBody);
    diaryToggle.onclick = () => {
      _moodDiaryOpen = !_moodDiaryOpen;
      diaryBody.style.display = _moodDiaryOpen ? 'block' : 'none';
      diaryToggle.setAttribute('aria-expanded',String(_moodDiaryOpen));
      diaryArrow.style.transform = _moodDiaryOpen ? 'rotate(180deg)' : '';
      diaryToggle.style.background = _moodDiaryOpen ? 'var(--lx-paper)' : '';
    };
    inner.appendChild(diaryArchive);
  }
  wrap.appendChild(inner);
  return wrap;
}

const {renderProfile} = createProfileRenderer({
  state, setState, render, saveProfile, updateProfile, localStorage,
  cancelActiveChat:()=>{if(_chatAbortController){_chatAbortController.abort();_chatAbortController=null;}},
  h, card, btn, iconEl, uiIcon, C, G_BROWN,
  BADGES, TREE_STAGES, loadAchievements, getBadgeProgress, getTreeStage,
  reconcileAchievements, resetAgentMemory,
  buildGrowthStageIllustration
});

const renderAbout = createAboutRenderer({
  state, h, card, iconEl, C, localStorage, getLocalDayKey, getHistoricalChatSessions, showOnboarding
});

// ── DOM reconciliation: keep existing nodes during same-scene state updates ──
function syncRenderedNode(current, next) {
  if (!current || !next || current.nodeType !== next.nodeType ||
      (current.nodeType === 1 && current.tagName !== next.tagName)) {
    return next;
  }
  if (current.nodeType === 3) {
    if (current.nodeValue !== next.nodeValue) current.nodeValue = next.nodeValue;
    return current;
  }
  if (current.nodeType !== 1) return current;
  // Canvas views are drawn while the fresh tree is being built. Copy that
  // bitmap into the retained canvas so charts stay current without replacing it.
  if (current.tagName === 'CANVAS') {
    // 涂鸦画布的内容由用户绘制、不来自渲染树：保留现状，绝不用新建的空白画布覆盖
    if (current.id === 'doodle-canvas') return current;
    if (current.width !== next.width) current.width = next.width;
    if (current.height !== next.height) current.height = next.height;
    try {
      const context = current.getContext('2d');
      if (context) context.drawImage(next, 0, 0);
    } catch {}
    return current;
  }

  const active = document.activeElement === current;
  const preserveValue = active && ('value' in current);
  const oldValue = preserveValue ? current.value : undefined;
  const oldSelection = preserveValue && typeof current.selectionStart === 'number'
    ? [current.selectionStart, current.selectionEnd, current.selectionDirection] : null;

  for (const attr of Array.from(current.attributes)) {
    if (!next.hasAttribute(attr.name)) current.removeAttribute(attr.name);
  }
  for (const attr of Array.from(next.attributes)) {
    if (current.getAttribute(attr.name) !== attr.value) current.setAttribute(attr.name, attr.value);
  }

  // DOM properties assigned by the view builders are not reflected as attributes.
  const handlerNames = new Set([
    ...(current.__lxHandlers || []),
    ...(next.__lxHandlers || []),
    'onclick','oninput','onchange','onkeydown','onkeyup','onfocus','onblur',
    'onsubmit','onpointerdown','onpointerup','onpointermove','ontouchstart',
    'ontouchend','onscroll','onmouseenter','onmouseleave','onmousedown','onmouseup'
  ]);
  for (const name of handlerNames) {
    if (current[name] !== next[name]) current[name] = next[name] || null;
  }
  current.__lxHandlers = new Set(next.__lxHandlers || []);

  const nextChildren = Array.from(next.childNodes);
  const currentChildren = Array.from(current.childNodes);
  const common = Math.min(currentChildren.length, nextChildren.length);
  for (let i = 0; i < common; i++) {
    const oldChild = current.childNodes[i];
    const newChild = nextChildren[i];
    const patched = syncRenderedNode(oldChild, newChild);
    if (patched !== oldChild) current.replaceChild(patched, oldChild);
  }
  for (let i = common; i < nextChildren.length; i++) {
    current.appendChild(nextChildren[i]);
  }
  while (current.childNodes.length > nextChildren.length) {
    current.removeChild(current.lastChild);
  }

  if ('value' in current && 'value' in next && !preserveValue && current.value !== next.value) {
    current.value = next.value;
  }
  if ('checked' in current && 'checked' in next && current.checked !== next.checked) {
    current.checked = next.checked;
  }
  if (preserveValue && current.value !== oldValue) {
    current.value = oldValue;
    if (oldSelection && typeof current.setSelectionRange === 'function') {
      try { current.setSelectionRange(...oldSelection); } catch {}
    }
  }
  return current;
}

function reconcilePage(content, pageEl, sceneChanged) {
  const currentPage = content.firstElementChild;
  if (sceneChanged || !currentPage || currentPage.tagName !== pageEl.tagName) {
    content.replaceChildren(pageEl);
    return;
  }
  syncRenderedNode(currentPage, pageEl);
}

// ─── MAIN RENDER ─────────────────────────────────────────────────────────────
const PAGE_META = {
  quiz:     {title:'趣测馆',     sub:'探索真实的你'},
  chat:     {title:'暖心窝',     sub:'AI 陪伴 · 随时倾听'},
  knowledge:{title:'知愈馆',     sub:'知识治愈心灵'},
  mood:     {title:'心情馆',     sub:'记录每一刻的你'},
  about:    {title:'关于我们',   sub:''},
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
  // Leaving or switching modules is not an explicit request to save a quiz draft.
  cancelBreathingTimers();
  if (state.page !== id) {
    // All top-level modules share #content as their scroll viewport.
    // Clear the previous module's position before rendering the next one.
    const content = document.getElementById('content');
    if (content) content.scrollTop = 0;
    _returnScroll = null;
  }
  setState({page:id,quizActive:null,quizResult:null,kDetail:null,activeRelax:null,returnTo:null,breathPhase:null,breathCycle:0,medStarted:false,medStep:0});
}

// 子页面返回时的滚动位置记忆：{page, scroll}
let _returnScroll = null;

function render() {
  // ── Sidebar nav ──
  // Navigation is state-independent within a page. Rebuild only when the
  // selected top-level page changes; never tear it down for ordinary clicks.
  const sbNav = document.getElementById('sb-nav');
  if(sbNav && sbNav.dataset.renderedPage !== state.page) {
    sbNav.replaceChildren();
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
    aboutLabel.textContent = '关于我们';
    aboutBtn.appendChild(aboutIcon);
    aboutBtn.appendChild(aboutLabel);
    aboutBtn.onclick = ()=>navTo('about');
    sbNav.appendChild(aboutBtn);
    sbNav.dataset.renderedPage = state.page;
  }

  // ── Mobile nav ──
  const mNav = document.getElementById('mobile-nav');
  if(mNav) {
    const hideNav = (state.page==='mood'&&state.activeRelax) ||
      (state.page==='quiz'&&(state.quizActive||state.quizResult)) || (state.page==='knowledge'&&state.kDetail);
    const nextDisplay = hideNav ? 'none' : '';
    if(mNav.style.display !== nextDisplay) mNav.style.display = nextDisplay;
    // The active tab depends only on state.page, not on the page's inner state.
    if(mNav.dataset.renderedPage !== state.page) {
      mNav.replaceChildren();
      NAV_ITEMS.forEach(it=>{
        const b = document.createElement('button');
        if(state.page===it.id) b.className='active';
        const mi3=document.createElement('span');mi3.className='mi';mi3.appendChild(iconEl(it.ic,28));mi3.style.filter=state.page===it.id?'none':'grayscale(60%) opacity(.7)';
        const ml3=document.createElement('span');ml3.className='ml';ml3.textContent=it.lb;
        b.appendChild(mi3);b.appendChild(ml3);
        if(state.page===it.id){const dot=document.createElement('div');dot.className='mdot';b.appendChild(dot);}
        b.onclick = ()=>navTo(it.id);
        mNav.appendChild(b);
      });
      mNav.dataset.renderedPage = state.page;
    }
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
    state.activeRelax==='breath' ? '呼吸放松' :
    state.activeRelax==='meditate' ? '冥想引导' :
    state.activeRelax==='gratitude' ? '感恩日记' :
    state.activeRelax==='doodle' ? '涂鸦释放' :
    meta.title
  ) : meta.title;
  if(tbSub) {
    const subtitle = isSubPage ? '' : meta.sub;
    tbSub.textContent = subtitle;
    tbSub.style.display = subtitle ? '' : 'none';
  }

  // Back button in topbar (left side, before title)
  if(tbLeft) {
    let backB = tbLeft.querySelector('.back-btn');
    if(isSubPage) {
      // Keep the same button node while a subpage remains open.
      if(!backB) {
        backB = document.createElement('button');
        backB.className = 'back-btn';
        tbLeft.insertBefore(backB, tbLeft.firstChild);
      }
      const fromChat = state.returnTo === 'chat';
      backB.textContent = fromChat ? '← 返回对话' : '← 返回';
      backB.title = fromChat ? '回到暖心窝对话' : '返回上一页';
      backB.onclick = ()=>{
        const returnToChat = state.returnTo === 'chat';
        // Returning from a quiz does not create a draft; only its explicit leave action does.
        cancelBreathingTimers();
        if(state.activeRelax) {
          setState({page:returnToChat?'chat':state.page,activeRelax:null,breathPhase:null,breathCycle:0,medStarted:false,medStep:0,returnTo:null});
        } else if(state.kDetail) {
          setState({page:returnToChat?'chat':state.page,kDetail:null,returnTo:null});
        } else if(state.quizResult) {
          setState({page:returnToChat?'chat':state.page,quizActive:null,quizStep:0,quizAns:{},quizResult:null,returnTo:null});
        } else {
          setState({page:returnToChat?'chat':state.page,quizActive:null,quizStep:0,quizAns:{},quizResult:null,returnTo:null});
        }
      };
    } else if(backB) {
      backB.remove();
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

  // 在同一场景内更新状态时，先记录滚动位置；避免重建内容区导致页面跳回顶部。
  const previousScrollTop = content.scrollTop;
  const previousChatMsgs = content.querySelector('.chat-msgs');
  const previousChatScrollTop = previousChatMsgs ? previousChatMsgs.scrollTop : 0;
  const chatMessagesChanged = content._renderedChatMsgs !== state.chatMsgs;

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
  // 同一场景只协调更新变化的节点，保留现有 DOM、焦点和滚动容器。
  // 只有真正切换场景时才替换页面根节点并播放入场动画。
  reconcilePage(content, pageEl, sceneChanged);
  content._renderedChatMsgs = state.chatMsgs;

  // 进入任何子页面都从顶部开始，避免继承父页面（例如心情馆）的滚动位置。
  // 父页面位置已保存在 _returnScroll，返回时会在下方恢复。
  if (!prevHasSub && nowHasSub) {
    content.scrollTop = 0;
  }

  // 从子页面返回时恢复之前的滚动位置
  if (prevHasSub && !nowHasSub) {
    if (_returnScroll && _returnScroll.page === state.page) {
      content.scrollTop = _returnScroll.scroll;
    }
    _returnScroll = null;
  }

  // 只有进入聊天页或消息列表确实发生变化时才自动滚到底部；
  // 其他控件交互仅恢复原滚动位置，不打断用户正在查看的历史消息。
  if(state.page === 'chat') {
    if(sceneChanged || chatMessagesChanged) {
      setTimeout(() => {
        const msgsEl = document.querySelector('.chat-msgs');
        if (msgsEl) msgsEl.scrollTop = msgsEl.scrollHeight;
      }, 100);
    } else {
      const msgsEl = content.querySelector('.chat-msgs');
      if (msgsEl) msgsEl.scrollTop = previousChatScrollTop;
    }
  } else if (!sceneChanged && !(prevHasSub && !nowHasSub)) {
    content.scrollTop = previousScrollTop;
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
