// 关于我们页面。
export function createAboutRenderer({ state, h, card, iconEl, C, localStorage, getLocalDayKey, getHistoricalChatSessions, showOnboarding }) {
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
  pill.textContent = '非医疗 · 公益';
  banner2.appendChild(pill);
  wrap.appendChild(banner2);

  const inner = h('div',{style:{margin:'0 16px'}});

  // Stats - 实时数据
  const stats = card({display:'flex',overflow:'hidden',marginBottom:'12px'});
  function getStats() {
    const previousSessions = getHistoricalChatSessions(state.chatHistory, state.chatSessionId);
    const previousChatCount = previousSessions.reduce((sum,session)=>sum+(Array.isArray(session.msgs)?session.msgs.filter(m=>m.role==='user').length:0),0);
    const activeChatCount = Array.isArray(state.chatMsgs)?state.chatMsgs.filter(m=>m.role==='user').length:0;
    const chatCount = previousChatCount + activeChatCount;
    const moodCount = Array.isArray(state.moodDiaries)?state.moodDiaries.length:0;
    let days = 1;
    try {
      let first = localStorage.getItem('lx_first_use');
      if(!first){ first = getLocalDayKey(); localStorage.setItem('lx_first_use', first); }
      const firstDate = new Date(first + 'T12:00:00');
      const today = new Date(); today.setHours(12,0,0,0);
      if (!Number.isNaN(firstDate.getTime())) days = Math.max(1, Math.round((today.getTime()-firstDate.getTime())/86400000)+1);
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
    {ic:'💕',lb:'特别鸣谢',sub:'感谢每一位关注、使用和支持聆心的人。'},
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
    borderLeft:'none',borderRight:'none',borderTop:'none',
    cursor:'pointer',textAlign:'left',fontFamily:'inherit',
    transition:'background .18s'
  }});
  guideBtn.appendChild(iconEl('📖',20));
  guideBtn.appendChild(h('span',{style:{flex:'1',fontSize:'14px',color:C.brown,fontWeight:'600'}},'使用指南'));
  guideBtn.appendChild(h('span',{style:{fontSize:'12px',color:C.sub}},'›'));
  guideBtn.onclick = () => showOnboarding();
  guideBtn.onmouseenter = () => { guideBtn.style.background = C.brownL; };
  guideBtn.onmouseleave = () => { guideBtn.style.background = ''; };
  verCard.appendChild(guideBtn);

  [{ic:'🧭',lb:'当前版本',r:'2.0.0'}].forEach((it,i)=>{
    const row = h('div',{style:{display:'flex',alignItems:'center',gap:'12px',padding:'14px 16px',borderBottom:i<1?`1px solid ${C.border}`:'none'}});
    row.appendChild(iconEl('🧭',28));
    row.appendChild(h('span',{style:{flex:'1',fontSize:'14px',color:C.txt,fontWeight:'500'}},it.lb));
    row.appendChild(h('span',{style:{fontSize:'12px',color:C.sub}},it.r));
    verCard.appendChild(row);
  });
  inner.appendChild(verCard);

  // 全国统一心理援助热线
  const hotCard = card({overflow:'hidden',marginBottom:'12px'});
  [{ic:'🆘',lb:'全国心理援助热线',r:'12356'}].forEach(it=>{
    const row = h('div',{style:{display:'flex',alignItems:'center',gap:'12px',padding:'14px 16px'}});
    row.appendChild(iconEl(it.ic,24));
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

  return renderAbout;
}
