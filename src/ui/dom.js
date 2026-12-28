import { iconEl, uiIcon } from './icons.js';

export function h(tag, attrs, ...children) {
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

export function card(style, ...children) {
  return h('div', {class:'card', style}, ...children);
}
export function banner(bgClass, label, title, lines, icon) {
  return h('div', {class:`banner lx-banner ${bgClass}`},
    h('div', {class:'lx-banner-copy'},
      h('div', {class:'label'}, label),
      h('h2', null, title),
      ...lines.map(l => h('div', {class:'sub'}, l))
    ),
    h('div', {class:'icon lx-banner-art'}, iconEl(icon,64))
  );
}
export function secTitle(icon, text, extra) {
  const marker = typeof icon === 'string' && icon.startsWith('ui:') ? uiIcon(icon.slice(3),21) : iconEl(icon,21);
  const el = h('div', {class:'sec-title'}, marker, text);
  if (extra) el.appendChild(extra);
  return el;
}
export function btn(text, style, onclick) {
  return h('button', {style, onclick}, text);
}
