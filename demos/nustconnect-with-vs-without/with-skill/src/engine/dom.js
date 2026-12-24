// Small DOM helpers for the scenes.
import { ICONS } from './icons.js';

export const STAGE_W = 1920;
export const STAGE_H = 1080;
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function h(html, parent) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  const el = t.content.firstElementChild;
  if (parent) parent.append(el);
  return el;
}

/** Box of an element in stage pixels, whatever the window size is. */
export function box(el) {
  const s = document.getElementById('stage').getBoundingClientRect();
  const k = STAGE_W / s.width;
  const r = el.getBoundingClientRect();
  const b = { x: (r.left - s.left) * k, y: (r.top - s.top) * k, w: r.width * k, h: r.height * k };
  return { ...b, cx: b.x + b.w / 2, cy: b.y + b.h / 2, r: b.x + b.w, b: b.y + b.h };
}

/** Lucide icon, the set the product uses. */
export function icon(name, size = 32, stroke = 1.6, style = '') {
  const inner = ICONS[name];
  if (!inner) throw new Error(`icon not bundled: ${name}`);
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" style="flex:none;${style}">${inner}</svg>`;
}

/** Text that types itself. Tween `.n` between 0 and `.length`; works in both directions. */
export function typed(el, text, start = 0) {
  let n = start;
  const draw = () => { el.textContent = text.slice(0, Math.round(n)); };
  draw();
  return { length: text.length, get n() { return n; }, set n(v) { n = v; draw(); } };
}

/** A number that can be tweened: `format(value)` returns the text to show. */
export function counter(el, value, format = (v) => String(Math.round(v))) {
  let v = value;
  let last;
  const draw = () => { const s = format(v); if (s !== last) { last = s; el.textContent = s; } };
  draw();
  return { get v() { return v; }, set v(x) { v = x; draw(); } };
}

/** Calls `fn(value)` whenever the tweened value changes. For anything GSAP cannot set by itself. */
export function driven(value, fn) {
  let v = value;
  fn(v);
  return { get v() { return v; }, set v(x) { v = x; fn(x); } };
}

export const LOGO = (size, id = '') => `<svg ${id ? `id="${id}"` : ''} width="${size}" height="${size}" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="6" fill="#141414"/><path d="M14 33 24 14 34 33Z" stroke="#f7f5f1" stroke-width="3" stroke-linejoin="round"/><circle cx="14" cy="33" r="5" fill="#14b8a6"/><circle cx="34" cy="33" r="5" fill="#14b8a6"/><circle cx="24" cy="14" r="5" fill="#14b8a6"/></svg>`;

/** Repeatable pseudo-random numbers, so the scenery is the same every time. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
