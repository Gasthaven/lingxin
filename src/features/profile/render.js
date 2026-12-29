// Profile view composition is isolated from the application bootstrap.
export function createProfileRenderer(dependencies) {
  const {
    state, setState, render, saveProfile, localStorage, cancelActiveChat,
    h, card, btn, iconEl, uiIcon, C, G_BROWN,
    BADGES, TREE_STAGES, loadAchievements, getBadgeProgress, getTreeStage,
    buildGrowthStageIllustration
  } = dependencies;

function buildGrowthTreeCard() {
  const tree = getTreeStage();
  const cardEl = card({padding:'18px',marginBottom:'12px',textAlign:'center'});
  cardEl.classList.add('profile-growth-tree-card');
  const treeTitle = h('div',{style:{display:'flex',alignItems:'center',justifyContent:'center',gap:'7px',fontWeight:'700',fontSize:'15px',color:C.txt,marginBottom:'12px'}});
  treeTitle.appendChild(iconEl('🌳',20));
  treeTitle.appendChild(h('span',null,'我的成长树'));
  cardEl.appendChild(treeTitle);
  cardEl.appendChild(buildGrowthStageIllustration(tree,82));
  cardEl.appendChild(h('div',{style:{fontWeight:'700',fontSize:'16px',color:C.brown,marginBottom:'4px'}},tree.label));
  cardEl.appendChild(h('div',{style:{fontSize:'12px',color:C.sub,marginBottom:'12px'}},tree.hint));
  const progWrap = h('div',{style:{height:'6px',background:C.border,borderRadius:'3px',overflow:'hidden',maxWidth:'280px',margin:'0 auto 4px'}});
  const nextStage = TREE_STAGES.find(s=>s.min>tree.pts);
  const prevStage = [...TREE_STAGES].reverse().find(s=>s.min<=tree.pts) || TREE_STAGES[0];
  const pct = nextStage ? Math.min(100, ((tree.pts-prevStage.min)/(nextStage.min-prevStage.min))*100) : 100;
  progWrap.appendChild(h('div',{style:{height:'100%',width:`${pct}%`,background:'linear-gradient(90deg,#C8894A,#A06830)',borderRadius:'3px',transition:'width .5s'}}));
  cardEl.appendChild(progWrap);
  const treeMeta = h('div',{style:{display:'flex',alignItems:'center',justifyContent:'center',gap:'4px',fontSize:'10px',color:C.light}});
  treeMeta.appendChild(iconEl('🌿',12));
  treeMeta.appendChild(document.createTextNode(nextStage ? '关怀值 '+tree.pts+' · 下一阶段还需 '+(nextStage.min-tree.pts)+' 点' : '关怀值 '+tree.pts+' · 已达到最高阶段'));
  cardEl.appendChild(treeMeta);
  return cardEl;
}
function buildBadgesCard() {
  const ach = loadAchievements();
  const earnedBadges = ach.badges || [];
  const badgeCard = card({padding:'0',marginBottom:'12px',overflow:'hidden'});
  badgeCard.classList.add('profile-badges-card');

  const badgeHeader = h('div',{class:'profile-badges-header',style:{display:'flex',alignItems:'center',gap:'10px',padding:'14px 16px',cursor:'pointer',userSelect:'none',transition:'background .15s'}});
  badgeHeader.appendChild(iconEl('🏆',22));
  badgeHeader.appendChild(h('span',{style:{fontWeight:'700',fontSize:'14px',color:C.txt,flex:'1'}},'我的徽章'));
  badgeHeader.appendChild(h('span',{style:{fontSize:'11px',color:C.sub,whiteSpace:'nowrap'}},'已解锁 '+earnedBadges.length+' 枚'));
  const badgeArrow = uiIcon('chevron-down',16);
  badgeArrow.style.transition = 'transform .25s';
  badgeArrow.style.color = C.sub;
  badgeHeader.appendChild(badgeArrow);
  badgeCard.appendChild(badgeHeader);

  const badgeBody = h('div',{style:{padding:'0 16px 16px',display:'none',borderTop:`1px solid ${C.border}`}});
  badgeBody.appendChild(h('div',{style:{fontSize:'11px',color:C.sub,margin:'10px 0 4px'}},'完成对应任务即可解锁，快来看看你还差多少吧'));
  const badgeTiers = [
    {label:'基础徽章', items: BADGES.filter(b=>!b.tier || b.tier===1)},
    {label:'进阶徽章', items: BADGES.filter(b=>b.tier===2)},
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

function renderProfile() {
  const p = state.userProfile;
  // 表单使用独立草稿；只有点击“保存档案”才写入持久化存储。
  let draft = p ? {...p, concerns:[...(p.concerns||[])], testHistory:[...(p.testHistory||[])]} : null;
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
  profileIntro.appendChild(h('p',{class:'profile-page-subtitle'},'这里由你决定聆心了解多少。所有资料均可留空，不填写也能正常使用。'));
  wrap.appendChild(profileIntro);

  // AI 记忆管理中心：授权开关与真实数据源一一对应。
  const memoryCard = card({padding:'18px',marginBottom:'16px'});
  memoryCard.classList.add('profile-memory-card');
  const memoryTitle = h('div',{style:{display:'flex',alignItems:'center',gap:'8px',fontWeight:'700',fontSize:'15px',color:C.txt,marginBottom:'8px'}});
  memoryTitle.appendChild(iconEl('ai-memory-center',26));
  memoryTitle.appendChild(document.createTextNode('AI 记忆管理中心'));
  memoryCard.appendChild(memoryTitle);
  memoryCard.appendChild(h('p',{style:{fontSize:'12px',lineHeight:'1.75',color:C.sub,marginBottom:'12px'}},'你可以决定哪些内容允许聆心在后续对话中参考。关闭某一类别只会停止向 AI 提供该类内容，不会删除原始记录；如需删除，请使用对应的“删除本地记录”。'));

  const memoryEnabled=localStorage.getItem('lx_memory_enabled')!=='0';
  const memorySwitchLabel=h('label',{style:{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'12px',width:'100%',padding:'11px 13px',borderRadius:'14px',border:'1px solid '+C.border,background:C.bg,cursor:'pointer',boxSizing:'border-box'}});
  const memorySwitchText=h('span',{style:{fontSize:'13px',fontWeight:'700',color:C.txt}},memoryEnabled?'长期记忆已开启':'长期记忆已关闭');
  const memorySwitchInput=h('input',{type:'checkbox',checked:memoryEnabled,'aria-label':'开启或关闭 AI 长期记忆'});
  memorySwitchInput.style.position='absolute';
  memorySwitchInput.style.opacity='0';
  memorySwitchInput.style.width='1px';
  memorySwitchInput.style.height='1px';
  memorySwitchInput.style.margin='0';
  const memorySwitchTrack=h('span',{style:{display:'inline-flex',alignItems:'center',width:'46px',height:'27px',padding:'3px',boxSizing:'border-box',borderRadius:'999px',background:memoryEnabled?C.brown:'#B8B4AE',transition:'background .2s ease',flexShrink:'0'}});
  const memorySwitchThumb=h('span',{style:{display:'block',width:'21px',height:'21px',borderRadius:'50%',background:'#fff',boxShadow:'0 1px 3px rgba(0,0,0,.18)',transform:memoryEnabled?'translateX(19px)':'translateX(0)',transition:'transform .2s ease'}});
  memorySwitchTrack.appendChild(memorySwitchThumb);
  memorySwitchLabel.append(memorySwitchText,memorySwitchInput,memorySwitchTrack);
  memorySwitchInput.onchange=e=>{
    const next=e.target.checked;
    localStorage.setItem('lx_memory_enabled',next?'1':'0');
    if(next&&!localStorage.getItem('lx_memory_categories'))localStorage.setItem('lx_memory_categories',JSON.stringify({profile:true,tests:true,mood:true,gratitude:true,chats:true,growth:true}));
    memorySwitchTrack.style.background=next?C.brown:'#B8B4AE';
    memorySwitchThumb.style.transform=next?'translateX(19px)':'translateX(0)';
    memorySwitchText.textContent=next?'长期记忆已开启':'长期记忆已关闭';
    // 等待滑块过渡结束后重绘分类授权状态。
    setTimeout(()=>render(),220);
  };
  memoryCard.appendChild(memorySwitchLabel);
  memoryCard.appendChild(h('div',{style:{fontSize:'11px',lineHeight:'1.7',color:C.sub,marginTop:'9px'}},'默认开启 · 关闭后后续请求不再发送跨会话记忆 · 已发送的请求无法撤回。'));

  let categoryPrefs={};
  try{categoryPrefs=JSON.parse(localStorage.getItem('lx_memory_categories')||'{}')||{};}catch{}
  const categories=[
    {id:'profile',name:'个人信息',desc:'你主动填写的称呼和兴趣爱好或特长',count:()=>[p?.nickname,p?.interests].filter(Boolean).length},
    {id:'tests',name:'心理测评历史',desc:'测评名称、结果、描述及必要的安全提醒',count:()=>p?.testHistory?.length||0},
    {id:'mood',name:'心情日记',desc:'心情评分、日期及你写下的日记内容',count:()=>state.moodDiaries?.length||0},
    {id:'gratitude',name:'感恩日记',desc:'你记录的日常感恩事项',count:()=>state.gratSaved?.length||0},
    {id:'chats',name:'历史对话',desc:'仅提取历史主题摘要，不发送完整聊天原文',count:()=>state.chatHistory?.length||0},
    {id:'growth',name:'成长记录',desc:'成长积分、徽章、阅读与练习统计',count:()=>{const a=loadAchievements();return (a.points||0)+'分 · '+(a.badges||[]).length+'枚徽章';}}
  ];
  memoryCard.appendChild(h('div',{style:{fontSize:'13px',fontWeight:'700',color:C.txt,margin:'16px 0 8px'}},'记忆类别授权'));

  function deleteMemoryCategory(id){
    const labels={profile:'个人信息',tests:'心理测评历史',mood:'心情日记',gratitude:'感恩日记',chats:'历史对话',growth:'成长记录'};
    if(!confirm('确定删除「'+labels[id]+'」的本地记录吗？删除后无法恢复。'))return;
    if(id==='profile'){
      if(p)saveProfile({...p,nickname:'',interests:''});
    }else if(id==='tests'){
      if(p)saveProfile({...p,testHistory:[]});
      try{const ach=JSON.parse(localStorage.getItem('lx_ach')||'{}');ach.events=Array.isArray(ach.events)?ach.events.filter(e=>e.type!=='quiz'):[];localStorage.setItem('lx_ach',JSON.stringify(ach));}catch{}
    }else if(id==='mood'){
      localStorage.removeItem('lx_d');setState({moodDiaries:[]});
    }else if(id==='gratitude'){
      localStorage.removeItem('lx_grat');setState({gratSaved:[]});
    }else if(id==='chats'){
      if(cancelActiveChat)cancelActiveChat();
      localStorage.removeItem('lx_chat_history');setState({chatHistory:[],chatMsgs:[{role:'ai',text:'想聊聊吗？'}],showHistory:false,chatLoading:false});
    }else if(id==='growth'){
      localStorage.removeItem('lx_ach');
    }
    render();
  }

  categories.forEach(item=>{
    const row=h('div',{style:{display:'flex',alignItems:'center',gap:'10px',padding:'11px 0',borderTop:'1px solid '+C.border}});
    const textWrap=h('div',{style:{flex:'1',minWidth:'0'}});
    textWrap.appendChild(h('div',{style:{fontSize:'12px',fontWeight:'600',color:C.txt}},item.name));
    const itemCount=item.count();
    textWrap.appendChild(h('div',{style:{fontSize:'11px',lineHeight:'1.6',color:C.sub,marginTop:'3px'}},item.desc+' · '+(typeof itemCount==='number'?itemCount+' 项':itemCount)));
    row.appendChild(textWrap);
    const toggle=h('input',{type:'checkbox',checked:categoryPrefs[item.id]!==false,disabled:!memoryEnabled});
    toggle.setAttribute('aria-label','允许 AI 使用'+item.name);
    toggle.style.width='18px';toggle.style.height='18px';toggle.style.accentColor=C.brown;toggle.style.flexShrink='0';
    toggle.onchange=e=>{categoryPrefs={...categoryPrefs,[item.id]:e.target.checked};localStorage.setItem('lx_memory_categories',JSON.stringify(categoryPrefs));};
    row.appendChild(toggle);
    const details=h('div',{style:{display:'none',padding:'0 0 10px 0'}});
    const viewBtn=btn('查看内容',{padding:'5px 7px',borderRadius:'7px',border:'1px solid '+C.border,background:'none',color:C.sub,fontSize:'10px',flexShrink:'0'},()=>{
      const opening=details.style.display==='none';
      details.style.display=opening?'block':'none';
      viewBtn.textContent=opening?'收起':'查看内容';
    });
    row.appendChild(viewBtn);
    row.appendChild(btn('清空',{padding:'5px 7px',borderRadius:'7px',border:'1px solid '+C.border,background:'none',color:'#B87979',fontSize:'10px',flexShrink:'0'},()=>deleteMemoryCategory(item.id)));
    memoryCard.appendChild(row);

    function addMemoryEntry(label,onDelete){
      const entry=h('div',{style:{display:'flex',alignItems:'center',gap:'8px',padding:'8px 10px',marginTop:'6px',borderRadius:'9px',background:C.bg}});
      entry.appendChild(h('div',{style:{flex:'1',minWidth:'0',fontSize:'11px',lineHeight:'1.6',color:C.sub,overflowWrap:'anywhere'}},label));
      if(onDelete)entry.appendChild(btn('删除',{padding:'4px 7px',border:'1px solid #D9BABA',borderRadius:'7px',background:'none',color:'#B87979',fontSize:'10px',flexShrink:'0'},onDelete));
      details.appendChild(entry);
    }
    if(item.id==='profile'){
      if(p?.nickname)addMemoryEntry('昵称：'+p.nickname,()=>{if(confirm('删除保存的昵称？')){saveProfile({...p,nickname:''});render();}});
      if(p?.interests)addMemoryEntry('兴趣爱好或特长：'+p.interests,()=>{if(confirm('删除保存的兴趣爱好或特长？')){saveProfile({...p,interests:''});render();}});
      if(!p?.nickname&&!p?.interests)addMemoryEntry('目前没有保存的个人资料。',null);
    }else if(item.id==='tests'){
      (p?.testHistory||[]).forEach((t,index)=>addMemoryEntry((t.date||'')+' · '+(t.testName||'测评')+'：'+(t.resultTitle||'无结果'),()=>{
        if(!confirm('删除这条测评记录？'))return;
        const current=state.userProfile||{};
        const next=(current.testHistory||[]).filter((_,i)=>i!==index);
        saveProfile({...current,testHistory:next});
        try{const ach=JSON.parse(localStorage.getItem('lx_ach')||'{}');ach.events=Array.isArray(ach.events)?ach.events.filter(e=>!(e.type==='quiz'&&(e.key===t.testId||e.key===t.testName))):[];localStorage.setItem('lx_ach',JSON.stringify(ach));}catch{}
        render();
      }));
      if(!p?.testHistory?.length)addMemoryEntry('目前没有测评历史。',null);
    }else if(item.id==='mood'){
      (state.moodDiaries||[]).forEach((d,index)=>addMemoryEntry((d.date||'')+' · '+(d.mood?.lb||'心情记录')+(d.note?'：'+d.note.slice(0,90):''),()=>{
        if(!confirm('删除这条心情记录？'))return;
        const next=(state.moodDiaries||[]).filter((_,i)=>i!==index);
        localStorage.setItem('lx_d',JSON.stringify(next));setState({moodDiaries:next});render();
      }));
      if(!state.moodDiaries?.length)addMemoryEntry('目前没有心情日记。',null);
    }else if(item.id==='gratitude'){
      (state.gratSaved||[]).forEach((g,index)=>addMemoryEntry((g.date||'')+' · '+(g.items||[]).join('；'),()=>{
        if(!confirm('删除这篇感恩日记？'))return;
        const next=(state.gratSaved||[]).filter((_,i)=>i!==index);
        localStorage.setItem('lx_grat',JSON.stringify(next));setState({gratSaved:next});render();
      }));
      if(!state.gratSaved?.length)addMemoryEntry('目前没有感恩日记。',null);
    }else if(item.id==='chats'){
      (state.chatHistory||[]).forEach((session,index)=>{
        const first=(session.msgs||[]).find(msg=>msg.role==='user');
        addMemoryEntry((session.time||'')+' · '+(first?.text||'空对话').slice(0,90),()=>{
          if(!confirm('删除这段历史对话？'))return;
          const next=(state.chatHistory||[]).filter((_,i)=>i!==index);
          localStorage.setItem('lx_chat_history',JSON.stringify(next));
          const patch={chatHistory:next};
          if(session.id===state.chatSessionId){if(cancelActiveChat)cancelActiveChat();patch.chatMsgs=[{role:'ai',text:'想聊聊吗？'}];patch.chatLoading=false;}
          setState(patch);render();
        });
      });
      if(!state.chatHistory?.length)addMemoryEntry('目前没有历史对话。',null);
    }else if(item.id==='growth'){
      const ach=loadAchievements();
      addMemoryEntry('成长积分：'+(ach.points||0)+' · 已获得徽章：'+(ach.badges||[]).length+'枚。成长记录作为整体管理，可通过上方“清空”删除。',null);
    }
    memoryCard.appendChild(details);
  });

  memoryCard.appendChild(btn('清空全部记忆数据',{width:'100%',padding:'11px',marginTop:'12px',borderRadius:'10px',border:'1px solid #D9BABA',background:'none',color:'#B87979',fontSize:'12px',fontWeight:'700'},()=>{
    if(!confirm('这会删除本设备上的个人档案信息、测评历史、心情日记、感恩日记、历史对话和成长记录，并清除记忆类别授权设置。AI 长期记忆保持开启，交流偏好会保留。此操作无法撤销，确定继续吗？'))return;
    if(cancelActiveChat)cancelActiveChat();
    localStorage.removeItem('lx_d');localStorage.removeItem('lx_grat');localStorage.removeItem('lx_chat_history');localStorage.removeItem('lx_ach');localStorage.removeItem('lx_quiz_draft');
    localStorage.setItem('lx_memory_enabled','1');localStorage.removeItem('lx_memory_categories');
    const retainedPrefs=p?.aiPreferences;
    if(retainedPrefs)saveProfile({aiPreferences:retainedPrefs,testHistory:[]});else{localStorage.removeItem('lx_profile');}
    setState({userProfile:retainedPrefs?{aiPreferences:retainedPrefs,testHistory:[]}:null,moodDiaries:[],gratSaved:[],chatHistory:[],chatMsgs:[{role:'ai',text:'想聊聊吗？'}],showHistory:false,chatLoading:false,quizDraft:null});
    render();
  }));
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
    const emptyProfileIcon=uiIcon('user',42);
    emptyProfileIcon.style.margin='0 auto 12px';
    emptyCard.appendChild(emptyProfileIcon);
    emptyCard.appendChild(h('h2',{style:{fontWeight:'700',fontSize:'18px',color:C.txt,marginBottom:'8px'}},'保持轻松，也可以从零开始'));
    emptyCard.appendChild(h('p',{style:{fontSize:'13px',color:C.sub,marginBottom:'20px',lineHeight:'1.8'}},'你无需提供真实姓名、学校、性别或年龄。不创建档案也能使用聆心的对话、测评和放松功能。若希望 AI 更贴合你的习惯，可以自愿设置昵称和交流偏好。'));
    emptyCard.appendChild(btn('设置可选偏好',{width:'100%',padding:'14px',background:G_BROWN,color:'#fff',border:'none',borderRadius:'14px',fontSize:'15px',fontWeight:'700'},()=>{
      const initProfile = {nickname:'',interests:'',aiPreferences:{tone:'gentle',support:'listen_first'},testHistory:[],createdAt:new Date().toISOString()};
      setState({userProfile:initProfile,profileDraftNew:true});
    }));
    wrap.appendChild(emptyCard);
    wrap.appendChild(memoryCard);
    return wrap;
  }

  const formCard = card({padding:'20px',marginBottom:'12px'});
  formCard.classList.add('profile-form-card');
  const profileHeading = h('div',{style:{fontWeight:'700',fontSize:'16px',color:C.txt,marginBottom:'16px',display:'flex',alignItems:'center',gap:'8px'}});
  profileHeading.append(uiIcon('user',18),document.createTextNode('个人信息'));
  formCard.appendChild(profileHeading);

  const fields = [
    {key:'nickname',label:'希望聆心如何称呼你',placeholder:'昵称即可，不必填写真实姓名',type:'text'},
    {key:'interests',label:'我的兴趣爱好或特长（可选）',placeholder:'例如：阅读、音乐、编程、运动……',type:'text'},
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
      inp.onchange = e=>{ draft[f.key]=e.target.value; };
    } else {
      // 普通输入框
      inp = h('input',{style:{width:'100%',padding:'10px 14px',borderRadius:'10px',border:'1.5px solid '+C.border,fontSize:'14px',outline:'none',background:C.bg,color:C.txt},placeholder:f.placeholder||'',type:f.type||'text',value:p[f.key]||''});
      inp.oninput = e=>{ draft[f.key]=e.target.value.trim(); };
    }
    row.appendChild(inp);
    formCard.appendChild(row);
  });

  // AI 交流偏好：用户明确选择后才用于调整回复方式，与身份资料分开。
  const prefHeading = h('div',{style:{fontSize:'14px',fontWeight:'700',color:C.txt,margin:'18px 0 10px'}},'AI 交流偏好');
  formCard.appendChild(prefHeading);
  const prefs = {...{tone:'gentle',support:'listen_first'},...(draft.aiPreferences||{})};
  draft.aiPreferences = prefs;
  const preferenceFields = [
    {key:'tone',label:'喜欢怎样的表达风格',options:[['gentle','温柔自然'],['balanced','平和客观'],['direct','简洁直接']]},
    {key:'support',label:'遇到烦恼时，希望聆心怎样回应',options:[['listen_first','先倾听和理解'],['advice_first','倾听后给出建议'],['ask_first','通过提问帮我梳理']]}
  ];
  preferenceFields.forEach(f=>{
    const row=h('div',{class:'profile-field',style:{marginBottom:'14px'}});
    row.appendChild(h('div',{style:{fontSize:'13px',fontWeight:'600',color:C.sub,marginBottom:'5px'}},f.label));
    const select=h('select',{style:{width:'100%',padding:'10px 14px',borderRadius:'10px',border:'1.5px solid '+C.border,fontSize:'14px',outline:'none',background:C.bg,color:C.txt,fontFamily:'inherit',cursor:'pointer'}});
    f.options.forEach(([value,label])=>{
      const option=h('option',{value},label);
      if(prefs[f.key]===value) option.selected=true;
      select.appendChild(option);
    });
    select.onchange=e=>{draft.aiPreferences={...draft.aiPreferences,[f.key]:e.target.value};};
    row.appendChild(select);
    formCard.appendChild(row);
  });

  const saveBtn = btn('保存档案',{width:'100%',padding:'14px',background:G_BROWN,color:'#fff',border:'none',borderRadius:'14px',fontSize:'15px',fontWeight:'700',display:'inline-flex',alignItems:'center',justifyContent:'center',gap:'8px'},()=>{
    // 统一提交草稿，避免填写过程中的自动保存。
    // 旧版身份字段不再采集，也不再进入 AI 上下文。
    const safeDraft={...draft,lifeStage:'',age:'',gender:'',grade:'',major:'',concerns:[],bio:'',testHistory:[...(draft.testHistory||[])]};
    saveProfile(safeDraft);
    saveBtn.replaceChildren(uiIcon('check',18),document.createTextNode('已保存'));
    saveBtn.style.opacity = '0.85';
    setTimeout(()=>{
      saveBtn.replaceChildren(uiIcon('save',18),document.createTextNode('保存档案'));
      saveBtn.style.opacity='1';
    },1500);
  });
  saveBtn.prepend(uiIcon('save',18));
  formCard.appendChild(saveBtn);

  const cancelSaveBtn = btn('取消保存',{width:'100%',padding:'12px',background:'none',color:C.sub,border:'1px solid '+C.border,borderRadius:'14px',fontSize:'14px',fontWeight:'600',marginTop:'8px'},()=>{
    // 新建档案尚未保存时，取消应退出表单并回到创建入口。
    if (state.profileDraftNew) {
      setState({userProfile:null,profileDraftNew:false});
      return;
    }
    // 编辑已有档案时，重新渲染即可丢弃表单中的局部草稿。
    render();
  });
  formCard.appendChild(cancelSaveBtn);

  const deleteProfileBtn = btn('删除档案',{width:'100%',padding:'12px',background:'none',color:'#B87979',border:'1.5px solid #D9BABA',borderRadius:'14px',fontSize:'14px',fontWeight:'600',marginTop:'8px',display:'inline-flex',alignItems:'center',justifyContent:'center',gap:'7px'},()=>{
    if(confirm('确定删除个人档案吗？测试记录将一并清除。')){
      setState({userProfile:null,profileDraftNew:false});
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
    historyHeader.appendChild(uiIcon('chart',21));
    historyHeader.appendChild(h('span',{style:{fontWeight:'700',fontSize:'14px',color:C.txt,flex:'1'}},'测试历史'));
    historyHeader.appendChild(h('span',{style:{fontSize:'11px',color:C.sub,whiteSpace:'nowrap'}},p.testHistory.length+' 次测评'));
    const historyArrow = h('span',{style:{fontSize:'13px',color:C.sub,transition:'transform .25s',flexShrink:'0'}},'▼');
    historyHeader.appendChild(historyArrow);
    historyCard.appendChild(historyHeader);

    const historyBody = h('div',{style:{display:'none',padding:'0 12px 8px',borderTop:`1px solid ${C.border}`}});
    [...p.testHistory].reverse().forEach((t, reverseIndex)=>{
      const historyIndex = p.testHistory.length - 1 - reverseIndex;
      const tc = h('div',{style:{padding:'12px 4px',display:'flex',alignItems:'center',gap:'12px',borderBottom:`1px solid ${C.border}`}});
      tc.appendChild(iconEl('📋',22));
      const info = h('div',{style:{flex:'1',minWidth:'0'}});
      info.appendChild(h('div',{style:{fontWeight:'600',fontSize:'13px',color:C.txt}},t.testName));
      info.appendChild(h('div',{style:{fontSize:'11px',color:C.sub,marginTop:'2px'}},t.resultTitle+' · '+(t.resultTag||'')));
      info.appendChild(h('div',{style:{fontSize:'10px',color:C.light,marginTop:'2px'}},t.date));
      tc.appendChild(info);
      const deleteBtn = btn('删除',{padding:'6px 10px',borderRadius:'8px',border:'1px solid #D9BABA',background:'none',color:'#B87979',fontSize:'11px',fontWeight:'600',flexShrink:'0'},()=>{
        if(!confirm('确定删除这条测试记录吗？删除后，该记录及其结果描述、安全提醒等信息也会从聆心后续对话使用的记忆档案中同步移除，且无法恢复。')) return;
        const currentProfile = state.userProfile;
        const currentHistory = Array.isArray(currentProfile?.testHistory) ? currentProfile.testHistory : [];
        if(historyIndex<0 || historyIndex>=currentHistory.length) return;
        const nextHistory = currentHistory.filter((_,index)=>index!==historyIndex);
        saveProfile({...currentProfile,testHistory:nextHistory});
        render();
      });
      tc.appendChild(deleteBtn);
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

  wrap.appendChild(memoryCard);
  return wrap;
}

  return {renderProfile};
}
