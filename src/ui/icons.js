const LX_ICON_DATA = {
  // 自我探索：面具与镜像
  "🎭": "./assets/embedded/49a5f9176d51.webp",
  "🪞": "./assets/embedded/0825b396645f.webp",

  // 对话与关系：只保留真正呈现对话/情感连接的图
  "💬": "./assets/embedded/02c16d2589e8.webp",
  "💕": "./assets/embedded/6cfc912acd98.webp",

  // 阅读与书写
  "📚": "./assets/embedded/1425e4aea572.webp",
  "📖": "./assets/embedded/1425e4aea572.webp",
  "📝": "./assets/embedded/dc20cfca3753.webp",

  // 自然、生长与情绪意象
  "🌿": "./assets/embedded/0345d62ebfca.webp",
  "🌸": "./assets/embedded/5db48c2d48b6.webp",
  "🌱": "./assets/embedded/05abf03c69dd.webp",
  "🪴": "./assets/embedded/05abf03c69dd.webp",
  "🌧️": "./assets/embedded/128042af05e0.webp",

  // 呼吸、昼夜与放松
  "🌬️": "./assets/embedded/94649d4b3f64.webp",
  "🌙": "./assets/embedded/31ed7caf5aa5.webp",
  "🌌": "./assets/embedded/31ed7caf5aa5.webp",
  "😴": "./assets/embedded/31ed7caf5aa5.webp",
  "☀️": "./assets/embedded/2c5b6c5f853c.webp",
  "🌅": "./assets/embedded/2c5b6c5f853c.webp",
  "🧘": "./assets/embedded/f905a2077ab9.webp",

  // 创作、方向与居所
  "🎨": "./assets/embedded/d922dfa82e9b.webp",
  "🧭": "./assets/embedded/18ff4adfcba2.webp",
  "🦉": "./assets/embedded/67b0d4ab8cec.webp",

  // AI 记忆管理中心：手绘日记与心形记忆意象
  "ai-memory-center": "./assets/illustrations/ai-memory-center.svg",

  // 2026-12 watercolor illustrations: explicit semantic matches
  "quiz-emotional-ability-watercolor": "./assets/illustrations/quiz-emotional-ability-watercolor.webp",
  "🫁": "./assets/embedded/breathing-lungs.webp",
  "🌊": "./assets/embedded/pressure-waves.webp",
  "😰": "./assets/embedded/emotional-cloud.webp",
  "🧬": "./assets/embedded/neural-brain.webp",
  "🔬": "./assets/embedded/neural-brain.webp",
  "👥": "./assets/embedded/peer-support.webp",
  "🤝": "./assets/embedded/peer-support.webp",
  "🏆": "./assets/embedded/achievement-trophy.webp",
  "⭐": "./assets/embedded/achievement-trophy.webp",
  "🌳": "./assets/embedded/growth-tree.webp",
  "🆘": "./assets/embedded/crisis-support.webp",
};
export function iconEl(icon, size=24, extraStyle={}) {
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
const UI_ICON_PATHS = {
  'clipboard-list': '<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M9 4V2h6v2M8 10h8M8 14h8M8 18h5"/>',
  sparkles: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14ZM5 2l.7 1.8L7.5 4.5l-1.8.7L5 7l-.7-1.8L2.5 4.5l1.8-.7L5 2Z"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>',
  lightbulb: '<path d="M9 18h6m-5 4h4m-5-7.5a6 6 0 1 1 6 0c-.8.6-1 1.3-1 2.5h-4c0-1.2-.2-1.9-1-2.5Z"/>',
  'book-open': '<path d="M12 6.6C10.3 5.2 8.3 4.5 5.7 4.5H3v13h2.7c2.6 0 4.6.7 6.3 2.1 1.7-1.4 3.7-2.1 6.3-2.1H21v-13h-2.7c-2.6 0-4.6.7-6.3 2.1Z"/><path d="M12 6.6v13M6.5 8.7h2.7M6.5 12h2.7M14.8 8.7h2.7M14.8 12h2.7"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  history: '<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5m4-1v5l3 2"/>',
  trash: '<path d="M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6"/>',
  send: '<path d="M12 19V5m-7 7 7-7 7 7"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8V3"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  archive: '<path d="M3 7h18v13H3z"/><path d="M2 4h20v3H2zM9 11h6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  chart: '<path d="M3 3v18h18"/><path d="m8 14 4-4 3 3 5-6"/>',
  'mood-1': '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="9.5" r=".7" fill="currentColor" stroke="none"/><circle cx="15.5" cy="9.5" r=".7" fill="currentColor" stroke="none"/><path d="M8 17c1.1-1.6 2.4-2.4 4-2.4s2.9.8 4 2.4"/>',
  'mood-2': '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="9.5" r=".7" fill="currentColor" stroke="none"/><circle cx="15.5" cy="9.5" r=".7" fill="currentColor" stroke="none"/><path d="M8.5 16.5c1-.9 2.2-1.4 3.5-1.4s2.5.5 3.5 1.4"/>',
  'mood-3': '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="9.5" r=".7" fill="currentColor" stroke="none"/><circle cx="15.5" cy="9.5" r=".7" fill="currentColor" stroke="none"/><path d="M8.5 16h7"/>',
  'mood-4': '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="9.5" r=".7" fill="currentColor" stroke="none"/><circle cx="15.5" cy="9.5" r=".7" fill="currentColor" stroke="none"/><path d="M8.5 15c1 1.2 2.2 1.8 3.5 1.8s2.5-.6 3.5-1.8"/>',
  'mood-5': '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="9.5" r=".7" fill="currentColor" stroke="none"/><circle cx="15.5" cy="9.5" r=".7" fill="currentColor" stroke="none"/><path d="M8 14.5c1.1 1.8 2.4 2.7 4 2.7s2.9-.9 4-2.7"/>',
};
export function uiIcon(name, size=18) {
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
  svg.innerHTML = UI_ICON_PATHS[name] || '';
  return svg;
}
