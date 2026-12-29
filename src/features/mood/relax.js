// 心情馆放松/记录类页面（呼吸、冥想、感恩、涂鸦）。
// 以工厂函数注入主状态与渲染依赖，避免与 main.js 形成循环依赖。
import { safeStorage as localStorage } from '../../services/storage.js';

export function createRelaxViews({ state, updateState, setState, h, card, btn, C, G_BROWN, G_GREEN, G_PURPLE, MED_STEPS, getLocalDayKey, trackAction, agentSkillCompleted }) {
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
  else if(breathPhase!=='done') body.appendChild(btn('停止',{padding:'12px 32px',background:C.card,color:C.txt,border:`1px solid ${C.border}`,borderRadius:'24px',fontSize:'14px',fontWeight:'600'},()=>{cancelBreathingTimers();setState({breathPhase:null,breathCycle:0});}));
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
function cancelBreathingTimers(){breathTimers.forEach(clearTimeout);breathTimers=[];}
function startBreathing() {
  cancelBreathingTimers();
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
    inp.oninput=e=>{const n=[...state.gratItems];n[i]=e.target.value;updateState({gratItems:n});};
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
    const saved=[{date:getLocalDayKey(),items:filled},...state.gratSaved].slice(0,30);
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

// 涂鸦调色板：工具栏高亮、颜色选择器与默认笔色共用同一份定义
const DOODLE_COLORS = ['#B07B3A','#E8A5A5','#A8C890','#88B8D0','#C4A8D8','#F0C870','#888888','#2C2C2C','#fff'];

function renderDoodle() {
  // ── 核心修复：用局部变量替代 state，切换颜色/工具不触发全局 render，Canvas 内容不丢失 ──
  const local = { tool: 'pen', color: DOODLE_COLORS[0], size: 6 };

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
      const col=DOODLE_COLORS[i];
      dot.style.border = (local.color===col&&local.tool==='pen')?`3px solid ${C.brown}`:`2px solid ${C.border}`;
      dot.style.transform = (local.color===col&&local.tool==='pen')?'scale(1.2)':'scale(1)';
    });
  }

  // ── Toolbar ──
  const tb = card({padding:'10px 14px',marginBottom:'8px',display:'flex',alignItems:'center',gap:'10px',flexWrap:'wrap'});
  const toolRow = h('div',{style:{display:'flex',gap:'6px'}});
  [{id:'pen',l:'🖊️ 画笔'},{id:'eraser',l:'🩹 橡皮'}].forEach(t=>{
    const b = btn(t.l,{padding:'6px 12px',borderRadius:'8px',border:`1.5px solid ${local.tool===t.id?C.brown:C.border}`,background:local.tool===t.id?C.brownL:C.card,fontSize:'12px',fontWeight:'600',color:C.txt},()=>{
      local.tool=t.id; refreshToolUI();
    });
    toolRow.appendChild(b);
  });
  tb.appendChild(toolRow);
  tb.appendChild(h('div',{style:{width:'1px',height:'24px',background:C.border}}));
  const sizeRow = h('div',{style:{display:'flex',gap:'6px',alignItems:'center'}});
  [{v:3,l:'细'},{v:6,l:'中'},{v:12,l:'粗'},{v:20,l:'宽'}].forEach(s=>{
    const sb = btn(s.l,{width:local.size===s.v?'30px':'24px',height:local.size===s.v?'30px':'24px',borderRadius:'50%',border:`2px solid ${local.size===s.v?C.brown:C.border}`,background:local.size===s.v?C.brownL:C.card,fontSize:'10px',fontWeight:'600',color:C.txt,transition:'all .15s'},()=>{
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
  DOODLE_COLORS.forEach((col,idx)=>{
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
    // 同一场景重渲染会保留原 canvas 节点；先解绑上一次绑定的监听，避免重复绑定泄漏
    if(typeof c.__lxDoodleCleanup==='function') c.__lxDoodleCleanup();
    const onMouseMove=(e)=>{updateCursor(e);draw(e);};
    const onMouseLeave=()=>{cursorDot.style.display='none';stopDraw();};
    const touchOpts={passive:false};
    c.addEventListener('mousedown',startDraw);
    c.addEventListener('mousemove',onMouseMove);
    c.addEventListener('mouseup',stopDraw);
    c.addEventListener('mouseenter',updateCursor);
    c.addEventListener('mouseleave',onMouseLeave);
    c.addEventListener('touchstart',startDraw,touchOpts);
    c.addEventListener('touchmove',draw,touchOpts);
    c.addEventListener('touchend',stopDraw);
    c.__lxDoodleCleanup=()=>{
      c.removeEventListener('mousedown',startDraw);
      c.removeEventListener('mousemove',onMouseMove);
      c.removeEventListener('mouseup',stopDraw);
      c.removeEventListener('mouseenter',updateCursor);
      c.removeEventListener('mouseleave',onMouseLeave);
      c.removeEventListener('touchstart',startDraw,touchOpts);
      c.removeEventListener('touchmove',draw,touchOpts);
      c.removeEventListener('touchend',stopDraw);
    };
  },50);
  return wrap;
}

  return { renderBreathing, renderMeditation, renderGratitude, renderDoodle, cancelBreathingTimers };
}
