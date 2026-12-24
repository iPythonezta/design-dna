/** Small DOM / SVG helpers and the colour tokens (same values as the site's tokens.css, plus a few illustration tones). */
export const W = 1920;
export const H = 1080;

export const C = {
  paper: '#EFECE6', surface: '#F7F5F1', tint: '#E3DFD6', border: '#D2CDC2', stone: '#B9B2A4',
  ink: '#141414', ink6: '#2E2D2A', text: '#1D1C1A', text2: '#5D5952',
  teal: '#14B8A6', teal7: '#0C6A62', teal8: '#0A4F49', teal2: '#5FE3D3', tealL: '#CDECE6',
  amber: '#F59E0B', amberL: '#F9E3B8', amberInk: '#6B4100', sand: '#FDE3AE',
  danger: '#AB2A1C', dangerL: '#F5D9D2',
  brick: '#C4694A', brickD: '#9C4F36', brickL: '#DD9274',
  night: '#16211F', night2: '#1F302D',
  skin1: '#E3AE82', skin2: '#C98F62', skin3: '#A9724A', skin4: '#8A5836',
  hair: '#231B17', white: '#FFFFFF',
};
export const RING = ['#14B8A6', '#5FE3D3', '#FDE3AE', '#F59E0B'];

const NS = 'http://www.w3.org/2000/svg';

function fill(el, attrs, kids) {
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'text') el.textContent = v;
    else el.setAttribute(k, v);
  }
  for (const kid of [].concat(kids ?? [])) {
    if (kid === null || kid === undefined || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

/** HTML element. */
export const h = (tag, attrs, kids) => fill(document.createElement(tag), attrs, kids);
/** SVG element. */
export const s = (tag, attrs, kids) => fill(document.createElementNS(NS, tag), attrs, kids);
export const g = (attrs, kids) => s('g', attrs, kids);
export const path = (d, attrs) => s('path', { d, ...attrs });
export const rect = (x, y, w, hh, attrs) => s('rect', { x, y, width: w, height: hh, ...attrs });
export const circle = (cx, cy, r, attrs) => s('circle', { cx, cy, r, ...attrs });
export const ellipse = (cx, cy, rx, ry, attrs) => s('ellipse', { cx, cy, rx, ry, ...attrs });
export const line = (x1, y1, x2, y2, attrs) => s('line', { x1, y1, x2, y2, ...attrs });
export const text = (x, y, str, attrs) => s('text', { x, y, ...attrs }, str);

/** Full-stage SVG layer. */
export function svg(attrs = {}, kids) {
  return s('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'layer', ...attrs }, kids);
}

/** Absolutely positioned div. */
export function box(x, y, w, hh, attrs = {}, kids) {
  const { style, ...rest } = attrs;
  return h('div', { ...rest, style: { position: 'absolute', left: `${x}px`, top: `${y}px`, width: w === null ? 'auto' : `${w}px`, height: hh === null ? 'auto' : `${hh}px`, ...style } }, kids);
}

export const clamp = (v, lo = 0, hi = 1) => Math.min(Math.max(v, lo), hi);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
/** Deterministic pseudo random numbers, so every rewind shows the same picture. */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Rounded polyline through points, used for roads and wires. */
export function roundPath(pts, r = 24) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1], [x, y] = pts[i], [nx, ny] = pts[i + 1];
    const a = Math.hypot(px - x, py - y), b = Math.hypot(nx - x, ny - y);
    const k = Math.min(r, a / 2, b / 2);
    d += ` L${x + ((px - x) / a) * k} ${y + ((py - y) / a) * k} Q${x} ${y} ${x + ((nx - x) / b) * k} ${y + ((ny - y) / b) * k}`;
  }
  const l = pts[pts.length - 1];
  return `${d} L${l[0]} ${l[1]}`;
}
/** Smooth curve through points (Catmull-Rom converted to cubic Béziers). */
export function curve(pts, closed = false, k = 0.5) {
  const n = pts.length;
  const at = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1 = [p1[0] + ((p2[0] - p0[0]) * k) / 3, p1[1] + ((p2[1] - p0[1]) * k) / 3];
    const c2 = [p2[0] - ((p3[0] - p1[0]) * k) / 3, p2[1] - ((p3[1] - p1[1]) * k) / 3];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + (closed ? 'Z' : '');
}
