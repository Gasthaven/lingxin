// 测评结果页渲染：MBTI、大五、霍兰德、16PF、通用探索画像与结果分享卡。
// 三套维度画像共用 createDimensionBarCard，只为各维度保留定义、分值与解释文案。

export const HOLLAND_KEYS = ['R', 'I', 'A', 'S', 'E', 'C'];
export function getHollandCode(dims) {
  const d = dims || {};
  return [...HOLLAND_KEYS].sort((a, b) => (Number(d[b]) || 0) - (Number(d[a]) || 0)).slice(0, 3).join('');
}
export const BIGFIVE_LABELS = { O: '开放性', C: '尽责性', E: '外向性', A: '宜人性', N: '情绪不稳定性' };

export function createQuizResultRenderers({
  state, setState, h, card, btn, iconEl, C, G_BROWN, MBTI_TYPES,
  agentSkillCompleted, clearQuizDraft
}) {
  // ── 结果分享卡片（MBTI 与通用结果页共用）──────────────────────────────────
  function createResultShareCard({ gradient, desc, descFont = '15px PingFang SC,sans-serif', descLineH = 24, descStartY = 252, descMaxLines = 3, dividerY = 340, footerY = 364, fileName, drawHead }) {
    const shareCard = card({ padding: '16px', marginBottom: '12px' });
    shareCard.appendChild(h('div', { style: { fontWeight: '700', fontSize: '14px', color: C.txt, marginBottom: '12px' } }, '📸 生成结果卡片'));
    shareCard.appendChild(h('div', { style: { fontSize: '12px', color: C.sub, marginBottom: '12px' } }, '生成精美卡片，截图保存或分享给朋友 ✨'));
    const cardCanvas = h('canvas', { id: 'result-card-canvas', width: '600', height: '400', style: { display: 'none' } });
    shareCard.appendChild(cardCanvas);
    const preview = h('div', { id: 'card-preview', style: { borderRadius: '14px', overflow: 'hidden', marginBottom: '12px', display: 'none' } });
    const previewImg = h('img', { style: { width: '100%', display: 'block' } });
    preview.appendChild(previewImg);
    shareCard.appendChild(preview);
    const btnRow = h('div', { style: { display: 'flex', gap: '8px' } });
    const dlBtn = btn('⬇ 保存图片', { flex: '1', padding: '12px', background: C.green, color: '#fff', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700', display: 'none', alignItems: 'center', justifyContent: 'center' }, () => {
      if (!dlBtn._dataURL) return;
      const a = document.createElement('a');
      a.href = dlBtn._dataURL;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
    const genBtn = btn('✨ 生成卡片', { flex: '1', padding: '12px', background: G_BROWN, color: '#fff', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700' }, () => {
      const canvas = document.getElementById('result-card-canvas');
      const ctx = canvas?.getContext('2d');
      if (!ctx) return;
      const W = 600, H = 400;
      ctx.clearRect(0, 0, W, H);
      const bg = ctx.createLinearGradient(0, 0, W, H);
      if (gradient.length >= 3) bg.addColorStop(0, gradient[0]), bg.addColorStop(0.5, gradient[1]), bg.addColorStop(1, gradient[2]);
      else bg.addColorStop(0, gradient[0]), bg.addColorStop(1, gradient[1]);
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.beginPath(); ctx.arc(W - 60, 60, 120, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill();
      ctx.beginPath(); ctx.arc(60, H - 40, 80, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.roundRect(32, 28, 90, 32, [8]); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px PingFang SC,sans-serif';
      ctx.textAlign = 'left'; ctx.fillText('✿ 聆心 LINGXIN', 40, 49);
      drawHead(ctx, W, H);
      // Desc (wrap text)
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = descFont;
      ctx.textAlign = 'center';
      const words = String(desc || ''), lines = []; let cur = '';
      for (let i = 0; i < words.length; i++) {
        cur += words[i];
        if (ctx.measureText(cur).width > 480 || i === words.length - 1) { lines.push(cur); cur = ''; }
      }
      lines.slice(0, descMaxLines).forEach((l, i) => ctx.fillText(l, W / 2, descStartY + i * descLineH));
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(32, dividerY); ctx.lineTo(W - 32, dividerY); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = '12px PingFang SC,sans-serif';
      ctx.textAlign = 'left'; ctx.fillText('聆心 · 大学生情绪陪伴平台', 32, footerY);
      ctx.textAlign = 'right'; ctx.fillText(new Date().toLocaleDateString('zh-CN'), W - 32, footerY);
      const dataURL = canvas.toDataURL('image/png');
      previewImg.src = dataURL;
      preview.style.display = 'block';
      dlBtn.style.display = 'flex';
      dlBtn._dataURL = dataURL;
    });
    btnRow.appendChild(genBtn);
    btnRow.appendChild(dlBtn);
    shareCard.appendChild(btnRow);
    shareCard.appendChild(h('div', { style: { fontSize: '11px', color: C.light, textAlign: 'center', marginTop: '8px' } }, '💡 手机端可长按图片保存，电脑端点击「保存图片」下载'));
    return shareCard;
  }

  // ── 通用维度条卡片：大五 / 霍兰德 / 16PF 共用 ─────────────────────────────
  function createDimensionBarCard({
    title, valueText, pct, color, note = '',
    barHeight = 8, barRadius = 4, barTransition = 'width 0.4s',
    padding = '12px 14px', marginBottom = '6px',
    titleSize = 13, valueSize = 15, noteSize = 10, noteMarginTop = '2px'
  }) {
    const cardEl = card({ padding, marginBottom });
    const header = h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: barHeight >= 8 ? '6px' : '4px' } });
    header.appendChild(h('div', { style: { fontWeight: '700', fontSize: titleSize + 'px', color: C.txt } }, title));
    header.appendChild(h('div', { style: { fontWeight: '800', fontSize: valueSize + 'px', color } }, valueText));
    cardEl.appendChild(header);
    const barBg = h('div', { style: { height: barHeight + 'px', background: C.bg, borderRadius: barRadius + 'px', overflow: 'hidden' } });
    const barFill = h('div', { style: { height: '100%', width: Math.max(0, Math.min(100, pct)) + '%', background: color, borderRadius: barRadius + 'px', transition: barTransition } });
    barBg.appendChild(barFill);
    cardEl.appendChild(barBg);
    if (note) cardEl.appendChild(h('div', { style: { fontSize: noteSize + 'px', color: C.sub, marginTop: noteMarginTop } }, note));
    return cardEl;
  }

  // ── 共用结果底部（返回 + 告诉AI）──
  function renderQuizResultFooter() {
    const foot = h('div', { style: { marginTop: '16px' } });
    const backBtn = btn('← 返回测试列表', { width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid ' + C.border, background: C.card, color: C.txt, fontSize: '14px', fontWeight: '600' }, () => { clearQuizDraft(); setState({ quizActive: null, quizStep: 0, quizAns: {}, quizResult: null }); });
    foot.appendChild(backBtn);
    const fbBtn = btn('💬 告诉 AI 我的结果', { width: '100%', padding: '14px', background: G_BROWN, color: '#fff', border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: '700', marginTop: '10px' }, () => {
      const result = state.quizResult || {};
      const dimensions = result.dimScores ? '；维度得分：' + Object.entries(result.dimScores).map(([k, v]) => k + ' ' + v).join('、') : '';
      const safetyContext = result.safetyFlag ? '；重要安全信息：用户在PHQ-9第9题报告过去两周出现过死亡或伤害自己的想法，请优先确认其当前安全，鼓励联系可信任的人及专业支持' : '';
      const summary = (state.quizActive ? state.quizActive.title : '心理测评') + '结果：' + (result.title || '已完成') + '；' + (result.tag || '') + '；' + (result.desc || '') + dimensions + safetyContext + '。请将其作为用户自我报告的信息参考，不要据此作诊断。';
      agentSkillCompleted(state.quizActive ? state.quizActive.title : '心理测评', summary);
    });
    foot.appendChild(fbBtn);
    return foot;
  }

  // ── MBTI 结果渲染 ──
  function renderMbtiResult() {
    const { quizResult } = state;
    const scores = quizResult.dimScores || {};
    const type = quizResult.mbtiType || '????';
    const ti = MBTI_TYPES[type] || { emoji: '🌈', name: '未知', desc: '' };
    const wrap = h('div', { class: 'page' });

    const res = h('div', { class: 'g-purple', style: { borderRadius: '20px', padding: '28px 24px', textAlign: 'center', marginBottom: '16px' } });
    res.appendChild(iconEl(ti.emoji, 72, { margin: '0 auto 8px' }));
    res.appendChild(h('div', { style: { fontSize: '28px', fontWeight: '900', color: '#fff', letterSpacing: '4px', marginBottom: '4px' } }, type));
    res.appendChild(h('h2', { style: { color: '#fff', fontWeight: '800', fontSize: '20px', margin: '0 0 12px' } }, ti.name));
    res.appendChild(h('p', { style: { color: 'rgba(255,255,255,.9)', lineHeight: '1.8', fontSize: '14px', margin: '0', padding: '0 8px' } }, ti.desc));
    wrap.appendChild(res);

    const dimDefs = [
      { pair: ['E', 'I'], label: '外向(E) vs 内向(I)', left: '外向', right: '内向', leftDesc: '从社交获取能量', rightDesc: '从独处获取能量' },
      { pair: ['S', 'N'], label: '感觉(S) vs 直觉(N)', left: '感觉', right: '直觉', leftDesc: '关注具体事实', rightDesc: '关注可能未来' },
      { pair: ['T', 'F'], label: '思考(T) vs 情感(F)', left: '思考', right: '情感', leftDesc: '逻辑分析决策', rightDesc: '价值感受决策' },
      { pair: ['J', 'P'], label: '判断(J) vs 知觉(P)', left: '判断', right: '知觉', leftDesc: '计划有序执行', rightDesc: '灵活随机应变' },
    ];
    dimDefs.forEach(d => {
      const lv = scores[d.pair[0]] || 0;
      const rv = scores[d.pair[1]] || 0;
      const total = lv + rv || 1;
      const lpct = Math.round(lv / total * 100);
      const rpct = 100 - lpct;
      const winner = lpct >= rpct ? 0 : 1;
      const isBalanced = Math.abs(lpct - rpct) <= 10;
      const barEl = h('div', { style: { marginBottom: '14px' } });
      barEl.appendChild(h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '700', marginBottom: '4px', color: C.txt } }, d.label));
      const barRow = h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } });
      barRow.appendChild(h('span', { style: { width: '50px', textAlign: 'center', fontSize: '13px', fontWeight: winner === 0 ? '800' : '500', color: winner === 0 ? C.brown : C.sub } }, d.left + ' ' + lpct + '%'));
      const barBg = h('div', { style: { flex: '1', height: '8px', borderRadius: '4px', background: C.bg, overflow: 'hidden', display: 'flex' } });
      const leftBar = h('div', { style: { width: lpct + '%', background: winner === 0 ? C.brown : '#8090A0', borderRadius: '4px 0 0 4px', transition: 'width .5s' } });
      const rightBar = h('div', { style: { width: rpct + '%', background: winner === 1 ? C.brown : '#8090A0', borderRadius: '0 4px 4px 0', transition: 'width .5s' } });
      barBg.appendChild(leftBar);
      barBg.appendChild(rightBar);
      barRow.appendChild(barBg);
      barRow.appendChild(h('span', { style: { width: '50px', textAlign: 'center', fontSize: '13px', fontWeight: winner === 1 ? '800' : '500', color: winner === 1 ? C.brown : C.sub } }, rpct + '% ' + d.right));
      barEl.appendChild(barRow);
      barEl.appendChild(h('div', { style: { fontSize: '10px', color: C.light, marginTop: '2px', textAlign: 'center' } }, (isBalanced ? '两侧偏好接近 · ' : '') + d.leftDesc + ' · ' + d.rightDesc));
      wrap.appendChild(barEl);
    });

    const note = card({ padding: '14px', marginBottom: '16px', textAlign: 'center' });
    note.appendChild(h('p', { style: { margin: '0', fontSize: '12px', color: C.sub, lineHeight: '1.7' } },
      '🌿 四组偏好帮助你描述自己常见的选择方式。类型是认识自己的一个入口，也可以随着经历与环境不断丰富。'));
    wrap.appendChild(note);

    wrap.appendChild(createResultShareCard({
      gradient: ['#8870A8', '#6858A0', '#483878'],
      desc: ti.desc,
      descFont: '14px PingFang SC,sans-serif',
      descLineH: 22,
      descStartY: 240,
      dividerY: 350,
      footerY: 372,
      fileName: `聆心MBTI-${type}.png`,
      drawHead(ctx, W) {
        ctx.font = '56px serif'; ctx.textAlign = 'center';
        ctx.fillText(ti.emoji, W / 2, 120);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 42px PingFang SC,sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(type, W / 2, 175);
        ctx.font = 'bold 18px PingFang SC,sans-serif';
        ctx.fillText(ti.name, W / 2, 205);
      }
    }));
    wrap.appendChild(renderQuizResultFooter());
    return wrap;
  }

  // ── Big Five 结果渲染 ──
  function renderBigFiveResult() {
    const { quizResult } = state;
    const dims = quizResult.dimScores || {};
    const wrap = h('div', { class: 'page' });
    const res = h('div', { class: 'g-brown', style: { borderRadius: '20px', padding: '24px', textAlign: 'center', marginBottom: '16px' } });
    res.appendChild(h('div', { style: { fontSize: '40px', marginBottom: '8px' } }, '🧬'));
    res.appendChild(h('h2', { style: { color: '#fff', fontWeight: '800', fontSize: '20px', margin: '0 0 6px' } }, '大五人格剖析'));
    res.appendChild(h('p', { style: { color: 'rgba(255,255,255,.8)', fontSize: '13px', margin: '0' } }, '基于大五人格框架的自编探索 · 非BFI-44标准量表'));
    wrap.appendChild(res);
    wrap.appendChild(h('p', { style: { fontSize: '11px', color: C.sub, lineHeight: '1.7', margin: '0 0 12px' } }, '这份探索从五个维度呈现你本次的自我评价。每种倾向都有它的优势，具体表现也会随环境和经历变化。'));

    const dimDefs = [
      { key: 'O', name: '开放性', desc: '好奇开放，喜欢新体验和创意', low: '务实传统，偏好熟悉', high: '好奇开放，喜爱新体验', color: '#E8A030' },
      { key: 'C', name: '尽责性', desc: '自律有条理，重视责任和秩序', low: '灵活随性，不喜严格计划', high: '自律有序，重视责任', color: '#4A7A68' },
      { key: 'E', name: '外向性', desc: '外向活跃，喜欢社交和人群', low: '内向安静，享受独处', high: '外向活跃，热衷社交', color: '#C8894A' },
      { key: 'A', name: '宜人性', desc: '合作友善，重视和谐与信任', low: '独立直接，优先自身利益', high: '合作友善，重视和谐', color: '#8870A8' },
      { key: 'N', name: '情绪不稳定性', desc: '负性情绪体验倾向', low: '负性情绪体验较少', high: '更容易体验焦虑或情绪波动', color: '#6888B0' },
    ];
    dimDefs.forEach(d => {
      const score = Math.max(0, Math.min(4, Number(dims[d.key] ?? 2)));
      const interpText = score >= 2.5 ? '较突出：' + d.high : score <= 1.5 ? '相对较少：' + d.low : '处于中间范围，具体表现会随情境变化';
      wrap.appendChild(createDimensionBarCard({
        title: d.name + ' (' + d.desc + ')',
        valueText: score.toFixed(1) + '/4',
        pct: score / 4 * 100,
        color: d.color,
        note: interpText,
        barHeight: 8,
        barRadius: 4,
        padding: '14px',
        marginBottom: '8px',
        titleSize: 14,
        valueSize: 16,
        noteSize: 11,
        noteMarginTop: '4px'
      }));
    });
    wrap.appendChild(renderQuizResultFooter());
    return wrap;
  }

  // ── Holland 结果渲染 ──
  function renderHollandResult() {
    const { quizResult } = state;
    const dims = quizResult.dimScores || {};
    const wrap = h('div', { class: 'page' });
    const res = h('div', { class: 'g-brown', style: { borderRadius: '20px', padding: '24px', textAlign: 'center', marginBottom: '16px' } });
    res.appendChild(h('div', { style: { fontSize: '40px', marginBottom: '8px' } }, '🧭'));
    res.appendChild(h('h2', { style: { color: '#fff', fontWeight: '800', fontSize: '20px', margin: '0 0 6px' } }, '霍兰德职业兴趣'));
    res.appendChild(h('p', { style: { color: 'rgba(255,255,255,.8)', fontSize: '13px', margin: '0' } }, '职业兴趣自我探索 · 非标准化职业测验'));
    wrap.appendChild(res);
    wrap.appendChild(h('p', { style: { fontSize: '11px', color: C.sub, lineHeight: '1.7', margin: '0 0 12px' } }, '兴趣代码呈现你更愿意投入的活动类型。它可以为专业探索和职业了解提供线索，之后再结合能力、价值观与现实机会作判断。'));

    const typeDefs = [
      { key: 'R', name: '现实型 (R)', desc: '动手操作、工具机械', jobs: '工程师、技术员、建筑师、飞行员', color: '#C07040' },
      { key: 'I', name: '研究型 (I)', desc: '思考分析、探索规律', jobs: '科学家、医生、数据分析师、研究员', color: '#4A7A8A' },
      { key: 'A', name: '艺术型 (A)', desc: '创意表达、审美设计', jobs: '设计师、作家、音乐家、摄影师', color: '#B05080' },
      { key: 'S', name: '社会型 (S)', desc: '助人服务、教育培训', jobs: '教师、心理咨询师、社工、护士', color: '#6080A0' },
      { key: 'E', name: '企业型 (E)', desc: '领导说服、创业管理', jobs: '企业家、销售经理、律师、政治家', color: '#C0A040' },
      { key: 'C', name: '常规型 (C)', desc: '组织规范、数据处理', jobs: '会计师、行政主管、银行职员、档案管理', color: '#6A9070' },
    ];
    const codeCard = card({ padding: '14px', textAlign: 'center', marginBottom: '12px', background: C.brownL });
    codeCard.appendChild(h('div', { style: { fontSize: '12px', color: C.sub, marginBottom: '4px' } }, '你的霍兰德代码'));
    codeCard.appendChild(h('div', { style: { fontWeight: '800', fontSize: '24px', color: C.brown, letterSpacing: '4px' } }, getHollandCode(dims)));
    wrap.appendChild(codeCard);

    typeDefs.forEach(d => {
      const score = dims[d.key] || 0;
      wrap.appendChild(createDimensionBarCard({
        title: d.name + ' · ' + d.desc,
        valueText: score.toFixed(1),
        pct: score / 3 * 100,
        color: d.color,
        note: d.jobs,
        barHeight: 6,
        barRadius: 3,
        barTransition: 'none',
        padding: '12px 14px',
        marginBottom: '6px',
        titleSize: 13,
        valueSize: 15,
        noteSize: 10,
        noteMarginTop: '2px'
      }));
    });
    wrap.appendChild(renderQuizResultFooter());
    return wrap;
  }

  // ── 16PF 结果渲染 ──
  function render16PFResult() {
    const { quizResult } = state;
    const dims = quizResult.dimScores || {};
    const wrap = h('div', { class: 'page' });
    const res = h('div', { class: 'g-brown', style: { borderRadius: '20px', padding: '24px', textAlign: 'center', marginBottom: '16px' } });
    res.appendChild(h('div', { style: { fontSize: '40px', marginBottom: '8px' } }, '🔬'));
    res.appendChild(h('h2', { style: { color: '#fff', fontWeight: '800', fontSize: '20px', margin: '0 0 6px' } }, '16维人格特质画像'));
    res.appendChild(h('p', { style: { color: 'rgba(255,255,255,.8)', fontSize: '13px', margin: '0' } }, '自编16维特质探索 · 非标准化量表'));
    wrap.appendChild(res);
    wrap.appendChild(h('p', { style: { fontSize: '11px', color: C.sub, lineHeight: '1.7', margin: '0 0 12px' } }, '这份画像从16个特质角度整理你的自我感受。分数越高，越接近该维度的高分倾向；不同情境下，你也可能展现出不同的一面。'));

    const factorDefs = [
      { key: 'A', name: '乐群性', low: '孤独缄默', high: '热情乐群' },
      { key: 'B', name: '抽象分析偏好', low: '偏好具体直观', high: '偏好抽象分析' },
      { key: 'C', name: '情绪稳定性', low: '情绪易扰', high: '成熟稳定' },
      { key: 'E', name: '支配性', low: '谦逊顺从', high: '独立支配' },
      { key: 'F', name: '活泼性', low: '严肃谨慎', high: '轻松活泼' },
      { key: 'G', name: '规范意识', low: '权宜变通', high: '遵纪守规' },
      { key: 'H', name: '敢为性', low: '羞怯退缩', high: '冒险敢为' },
      { key: 'I', name: '敏感性', low: '理智客观', high: '敏感感性' },
      { key: 'L', name: '怀疑性', low: '信赖随和', high: '怀疑警觉' },
      { key: 'M', name: '幻想性', low: '现实务实', high: '幻想抽象' },
      { key: 'N', name: '世故性', low: '直率坦诚', high: '精明世故' },
      { key: 'O', name: '忧虑性', low: '沉着自信', high: '忧虑不安' },
      { key: 'Q1', name: '变革性', low: '保守传统', high: '开放变革' },
      { key: 'Q2', name: '独立性', low: '依赖群体', high: '独立自主' },
      { key: 'Q3', name: '自律性', low: '随性随意', high: '自律严谨' },
      { key: 'Q4', name: '紧张性', low: '放松平静', high: '紧张焦虑' },
    ];
    factorDefs.forEach(d => {
      const score = Math.max(0, Math.min(3, Number(dims[d.key] ?? 1.5)));
      const isHigh = score >= 2, isLow = score <= 1;
      const tendency = isHigh ? d.high : isLow ? d.low : '两侧特点较均衡';
      const color = isHigh ? C.brown : isLow ? '#8090A0' : C.green;
      wrap.appendChild(createDimensionBarCard({
        title: d.name,
        valueText: score.toFixed(1) + '/3',
        pct: score / 3 * 100,
        color,
        note: tendency,
        barHeight: 7,
        barRadius: 4,
        barTransition: 'none',
        padding: '8px 12px',
        marginBottom: '6px',
        titleSize: 12,
        valueSize: 11,
        noteSize: 10,
        noteMarginTop: '2px'
      }));
    });
    wrap.appendChild(renderQuizResultFooter());
    return wrap;
  }

  function renderExplorationResult() {
    const result = state.quizResult || {};
    const dims = result.dimScores || {};
    const isAttachment = result.type === 'attachment';
    const labels = {
      awareness: '情绪觉察', regulation: '情绪调节', empathy: '共情理解', relationship: '关系沟通',
      anxiety: '依恋焦虑倾向', avoidance: '依恋回避倾向',
      recovery: '恢复与行动', flexibility: '灵活适应', support: '支持与边界'
    };
    const hints = (key, value) => {
      if (isAttachment) {
        if (key === 'anxiety') return value >= 1.5 ? '关系回应不确定时，你可能更容易担心或反复确认。清楚表达需要、建立稳定沟通，会让你更安心。' : value <= 1 ? '你通常能给关系留出空间，不容易因短暂未回应而陷入担忧。' : '你的关系安全感会随对象和情境变化，可以留意哪些时刻最容易触发担心。';
        if (key === 'avoidance') return value >= 1.5 ? '亲近或表达脆弱时，你可能更倾向于保留空间。可以从分享一个小感受、表达一个小需要开始。' : value <= 1 ? '你通常较愿意在关系中表达需要，也能接受适度依靠。' : '你对亲密和独立的需要可能因关系阶段而变化，留意自己何时想靠近、何时想退开。';
      }
      const high = value >= 2.1, low = value <= 1.2;
      const map = {
        awareness: ['你较能辨认情绪的名称、来源和身体信号。继续保持觉察，会帮助你更早理解自己的需要。', '可以每天用一两个词记录心情，再问问自己“这份感受可能在提醒我什么？”'],
        regulation: ['你已经有一些让自己平复、恢复行动的办法。压力来临时，记得优先使用真正适合自己的方法。', '情绪强烈时，先给自己一点缓冲：慢慢呼吸、暂时离开刺激源，再决定下一步。'],
        empathy: ['你较愿意理解他人的处境，也能留意对方没有直接说出的感受。记得共情他人时也照顾自己。', '倾听时可以先复述对方的感受，再问一句“你现在更希望我听你说，还是一起想办法？”'],
        relationship: ['你较能表达需要、处理分歧并修复关系。继续保持坦诚与尊重，也允许沟通有磨合的过程。', '可以从清楚表达一个具体需要开始，例如“我希望……，因为……”，减少猜测和积累。'],
        recovery: ['遇到挫折后，你通常能逐步恢复节奏并采取行动。记住，恢复不必很快，能一点点往前走就很重要。', '把眼前难题拆成一个今天能完成的小步骤；完成之后，再决定下一步。'],
        flexibility: ['面对变化时，你较能调整方法、接纳不确定性。保持开放，也给自己留出试错空间。', '当原计划行不通时，试着列出两个替代方案，先选一个成本最低的小尝试。'],
        support: ['你较能识别支持资源，也愿意在需要时求助、设定边界。继续维护这些可靠的连接。', '想一想身边哪位可信任的人可以提供支持；求助可以从说出“我最近有点难”开始。']
      };
      const pair = map[key];
      if (!pair) return '这项得分呈现了你本次的自我感受，可以结合近期具体经历继续观察。';
      return high ? pair[0] : low ? pair[1] : '你在这方面有一定基础，也会受到情境影响。可以留意哪些做法对你有效，并在需要时继续练习。';
    };
    const wrap = h('div', { class: 'page' });
    const head = card({ padding: '22px', marginBottom: '14px', textAlign: 'center' });
    head.appendChild(h('div', { style: { fontSize: '34px', marginBottom: '8px' } }, isAttachment ? '💞' : '🌿'));
    head.appendChild(h('h2', { style: { fontSize: '20px', fontWeight: '800', color: C.txt, margin: '0 0 8px' } }, result.title || '自我观察画像'));
    head.appendChild(h('p', { style: { fontSize: '13px', lineHeight: '1.8', color: C.sub, margin: 0 } }, result.desc || '这份结果可以帮助你更了解自己的特点，也为接下来的调整提供一些线索。'));
    wrap.appendChild(head);
    Object.entries(dims).forEach(([key, value]) => {
      const label = labels[key] || key;
      const numeric = Math.max(0, Math.min(3, Number(value)));
      wrap.appendChild(createDimensionBarCard({
        title: label,
        valueText: numeric.toFixed(1) + '/3',
        pct: numeric / 3 * 100,
        color: C.green,
        note: hints(key, numeric),
        barHeight: 7,
        barRadius: 5,
        barTransition: 'none',
        padding: '14px',
        marginBottom: '9px',
        titleSize: 13,
        valueSize: 12,
        noteSize: 11,
        noteMarginTop: '8px'
      }));
    });
    const note = card({ padding: '13px', marginTop: '6px', marginBottom: '14px' });
    note.appendChild(h('p', { style: { fontSize: '11px', lineHeight: '1.7', color: C.sub, margin: 0 } }, isAttachment ? '关系模式会因对象、阶段和相处经历而变化。把这份画像当作理解自己需要的一把钥匙，而不是给自己下定义。' : '分数呈现的是你此刻对自己的感受。已经做得好的地方值得肯定，想继续提升的部分也可以从小练习开始。'));
    wrap.appendChild(note);
    wrap.appendChild(renderQuizResultFooter());
    return wrap;
  }

  return {
    createResultShareCard,
    renderMbtiResult,
    renderBigFiveResult,
    renderHollandResult,
    render16PFResult,
    renderQuizResultFooter,
    renderExplorationResult
  };
}
