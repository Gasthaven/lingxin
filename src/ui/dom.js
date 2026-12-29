import { iconEl, uiIcon } from './icons.js';

const BOOLEAN_ATTRIBUTES = new Set(['disabled','checked','selected','multiple','required','readonly','autofocus','hidden','open','novalidate']);

function appendChildValue(parent, child) {
  if (child == null) return;
  if (Array.isArray(child)) {
    child.forEach(item => appendChildValue(parent,item));
    return;
  }
  if (typeof child === 'string' || typeof child === 'number' || typeof child === 'bigint') {
    parent.appendChild(document.createTextNode(String(child)));
    return;
  }
  if (child instanceof Node) parent.appendChild(child);
}

export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (k.startsWith('on') && typeof v === 'function') {
        const eventName = k.toLowerCase();
        el[eventName] = v;
        if (!el.__lxHandlers) el.__lxHandlers = new Set();
        el.__lxHandlers.add(eventName);
      } else if (k === 'style' && v && typeof v === 'object') {
        Object.assign(el.style, v);
      } else if (k === 'class') {
        el.className = v ?? '';
      } else if (k in el && ['value','placeholder','rows','id','title','name','type','checked','disabled'].includes(k)) {
        el[k] = v;
      } else if (BOOLEAN_ATTRIBUTES.has(k.toLowerCase())) {
        if (v) el.setAttribute(k,'');
        else el.removeAttribute(k);
      } else if (v !== null && v !== undefined) {
        el.setAttribute(k, String(v));
      }
    }
  }
  children.forEach(child => appendChildValue(el,child));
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
