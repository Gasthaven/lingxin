export const LX_ICON_DATA = {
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
export function uiIcon(name, size=18) {
  const paths = {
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
