import { gsap } from 'gsap';
import { g, s, path as mkPath, rect, text, C, clamp } from './dom.js';

/** Motion helpers. All of them only add tweens, so they work forwards and backwards. */
export const EASE = 'power3.out';

/** Prepares a path so it can be drawn: lengths become 0..1000. */
export function wire(d, attrs = {}) {
  return mkPath(d, { fill: 'none', stroke: C.teal, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1000, 'stroke-dasharray': '0 1000', visibility: 'hidden', ...attrs });
}
export function draw(tl, el, at, dur = 1, ease = 'power2.inOut', from = 0, to = 1) {
  tl.set(el, { attr: { visibility: 'visible' } }, at);
  tl.fromTo(el, { attr: { 'stroke-dasharray': `${from * 1000} 1000` } }, { attr: { 'stroke-dasharray': `${to * 1000} ${to >= 1 ? 0 : 1000}` }, duration: dur, ease, immediateRender: from === 0 }, at);
  return tl;
}
/** Removes a drawn line from its start (the tail follows the head). */
export function undraw(tl, el, at, dur = 0.8, ease = 'power2.inOut') {
  tl.fromTo(el, { attr: { 'stroke-dasharray': '0 0 1000 1000' } }, { attr: { 'stroke-dasharray': '0 1000 0 1000' }, duration: dur, ease, immediateRender: false }, at);
  tl.set(el, { attr: { visibility: 'hidden' } }, at + dur);
  return tl;
}

/** A group whose inner part can be scaled and rotated around its own 0,0. */
export function node(x, y, kids, attrs = {}) {
  const inner = g({}, kids);
  const outer = g({ transform: `translate(${x} ${y})`, ...attrs }, inner);
  outer.inner = inner;
  gsap.set([inner, outer], { svgOrigin: '0 0' }); // once, before any motion: changing the origin later shifts things
  return outer;
}
export function pop(tl, n, at, { dur = 0.5, from = 0, ease = 'back.out(1.7)', rot = 0 } = {}) {
  const el = n.inner || n;
  tl.fromTo(el, { scale: from, rotation: rot, svgOrigin: '0 0' }, { scale: 1, rotation: 0, svgOrigin: '0 0', duration: dur, ease }, at);
  tl.fromTo(n, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: 'none' }, at);
  return tl;
}
export function unpop(tl, n, at, { dur = 0.35, ease = 'back.in(1.5)', to = 0 } = {}) {
  tl.to(n.inner || n, { scale: to, svgOrigin: '0 0', duration: dur, ease }, at);
  tl.to(n, { opacity: 0, duration: 0.1, ease: 'none' }, at + dur - 0.1);
  return tl;
}
export function rise(tl, els, at, { y = 40, dur = 0.6, stagger = 0.06, ease = EASE } = {}) {
  tl.fromTo(els, { y, opacity: 0 }, { y: 0, opacity: 1, duration: dur, ease, stagger }, at);
  return tl;
}
export function fadeTo(tl, els, at, v, dur = 0.35) {
  tl.to(els, { opacity: v, duration: dur, ease: 'none' }, at);
  return tl;
}

/** Inline icon from lucide (same icon set as the site). `src` is the svg text. */
export function icon(src, size = 48, color = C.ink, width = 1.8, x = 0, y = 0) {
  const inner = src.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>[\s\S]*$/, '');
  const k = size / 24;
  return g({ transform: `translate(${x - size / 2} ${y - size / 2}) scale(${k})`, fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', html: inner });
}

/** Mono label on a filled strip, like the site's badges. */
export function tag(str, { fill = C.ink, color = C.paper, size = 26, pad = 16, mono = true, anchor = 'middle' } = {}) {
  const w = str.length * size * (mono ? 0.622 : 0.54) + pad * 2, hh = size * 1.75;
  const x0 = anchor === 'middle' ? -w / 2 : 0;
  const el = g({}, [rect(x0, -hh / 2, w, hh, { fill }), text(x0 + w / 2, size * 0.345, str, { class: mono ? 'mono' : '', 'text-anchor': 'middle', 'font-size': size, 'font-weight': 500, style: `fill:${color}` })]);
  el.w = w;
  el.h = hh;
  return el;
}

/** Counts a number through the timeline: returns a state object to draw from. */
export function counter(el, fmt = (v) => Math.round(v).toLocaleString('en-US')) {
  const st = { v: 0 };
  let last = null;
  return { st, draw() { const v = fmt(st.v); if (v !== last) { last = v; el.textContent = v; } } };
}
export const along = (p, k) => { const len = p.__len ?? (p.__len = p.getTotalLength()); const a = p.getPointAtLength(clamp(k) * len); return [a.x, a.y]; };
export const heading = (p, k) => { const a = along(p, k - 0.004), b = along(p, k + 0.004); return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI; };
export { s };

/** Camera through keyframes {x,y,z}; tween one number p from 0 to n. Zooms about the fixed point, so the picture never swims. */
export function cameraPath(keys) {
  return (p) => {
    const i = Math.max(0, Math.min(keys.length - 2, Math.floor(p)));
    const f = Math.max(0, Math.min(1, p - i));
    const a = keys[i], b = keys[i + 1];
    const z = a.z * (b.z / a.z) ** f;
    const u = Math.abs(a.z - b.z) < 0.001 ? f : (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z);
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z };
  };
}
