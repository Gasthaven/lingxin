// Knowledge catalogue and article detail view.
export function createKnowledgeRenderer(dependencies) {
  const {
    h, card, btn, banner, secTitle, iconEl, C, state, setState,
    TIPS, ARTS, buildDailyCard, trackAction, createArticleIllustration
  } = dependencies;

function renderArticleDetail(article, onBack) {
  const wrap = h('div',{class:'lx-page lx-page--article-detail',style:{padding:'0',background:C.bg,minHeight:'100%'}});
  const inner = h('div',{class:'article-reading-column',style:{padding:'0 4px 24px'}});
  if (typeof onBack === 'function') inner.appendChild(btn('← 返回知愈馆',{background:'none',border:'none',color:C.brown,fontSize:'13px',fontWeight:'600',padding:'8px 0',marginBottom:'8px'},onBack));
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
  inner.appendChild(note);
  wrap.appendChild(inner);
  // 只有真正滚动到文章末尾才计入阅读，打开卡片本身不再解锁阅读徽章。
  const viewport = document.getElementById('content');
  if (article.id && viewport) {
    const markRead = () => {
      if (!viewport.contains(wrap)) { viewport.removeEventListener('scroll',markRead); return; }
      if (viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 24) {
        trackAction('knowledge',article.id);
        viewport.removeEventListener('scroll',markRead);
      }
    };
    viewport.addEventListener('scroll',markRead,{passive:true});
    requestAnimationFrame(markRead);
  }
  return wrap;
}

function renderKnowledge() {
  const {kDetail, kShowAll} = state;
  if(kDetail) return renderArticleDetail(kDetail, ()=>setState({kDetail:null,page:state.returnTo||state.page,returnTo:null}));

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
    el.onclick=()=>setState({kDetail:a});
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

  return {renderKnowledge};
}
