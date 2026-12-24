import data from '../pages/pages.json';
import robotPng from '../pages/robot-dash.png';
import { h, g, svg, path, circle, C, clamp } from './dom.js';

/**
 * A browser window that shows real NUSTConnect pages: the HTML and CSS were captured from the running project (with its
 * own sample data) and live in a shadow root, so the text stays sharp at any zoom and the timeline can type, click and
 * filter. `st.cx, st.cy, st.z` is a camera over the 1280 px wide page; the pointer uses page coordinates too.
 */
const sheet = new CSSStyleSheet();
sheet.replaceSync(`${data.css}
*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}
:host{display:block;position:absolute;left:0;top:0;width:1280px}
.nc-body{position:absolute!important;left:0;top:0;width:1280px;min-height:720px;margin:0;overflow:visible!important;visibility:hidden}
.nc-root{min-height:720px}
[data-canvas]{display:block}
.caret{position:absolute;width:1.5px;background:#141414;opacity:0}
`);

const HOST = 'nustconnect.azurewebsites.net';
export const logoMark = (size = 32, bg = C.ink) => svg({ viewBox: '0 0 32 32', width: size, height: size, class: 'mark' }, [
  g({}, [path('M0 0H32V32H0Z', { fill: bg }), path('M16 9L23 21.5H9Z', { fill: 'none', stroke: C.teal, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }), circle(16, 9, 2.4, { fill: C.teal }), circle(23, 21.5, 2.4, { fill: C.teal }), circle(9, 21.5, 2.4, { fill: C.teal })]),
]);

export class App {
  constructor({ x = 0, y = 0, w = 1400, h: hh = 800, pages, bar = true, host = true }) {
    this.w = w;
    this.h = hh;
    this.pages = {};
    this.typers = [];
    this.showHost = host;
    const top = bar ? 50 : 0;
    this.viewH = hh - top;
    this.st = { cx: 640, cy: this.viewH / 2 / (w / 1280), z: w / 1280, mx: 640, my: 300, mo: 0, press: 0, ripple: 0 };
    this.host = h('div', { class: 'app-host' });
    this.shadow = this.host.attachShadow({ mode: 'open' });
    this.shadow.adoptedStyleSheets = [sheet];
    this.cam = h('div', { class: 'app-cam' }, this.host);
    this.view = h('div', { class: 'app-view', style: { top: `${top}px`, height: `${this.viewH}px` } }, this.cam);
    this.over = h('div', { class: 'app-over' });
    this.cursor = svg({ viewBox: '0 0 40 48', width: 40, height: 48, class: 'app-cursor' }, [
      path('M4 3L4 35L12.2 27.6L17.6 40.6L24 38L18.6 25.2L30 25.2Z', { fill: C.ink, stroke: C.white, 'stroke-width': 3, 'stroke-linejoin': 'round' })]);
    this.ripple = h('div', { class: 'app-ripple' });
    this.view.append(this.over, this.ripple, this.cursor);
    this.urls = h('div', { class: 'app-url' });
    this.el = h('div', { class: `app${bar ? '' : ' plain'}`, inert: '', style: { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${hh}px` } }, [
      bar && h('div', { class: 'app-bar' }, [logoMark(30, '#2b2a27'), this.urls]), this.view,
    ]);
    for (const p of pages) this.addPage(p);
    this.active = null;
  }

  addPage(name, from = name) {
    const src = data.pages[from];
    const el = h('div', { class: 'nc-body', 'data-page': name, html: `<div class="nc-root">${src.html}</div>` });
    if (from === 'dash') el.append(h('img', { src: robotPng, class: 'dash-robot', style: { position: 'absolute', left: '836.4px', top: '62px', width: '411.6px', height: '262px' } }));
    this.shadow.append(el);
    const url = h('span', {}, [this.showHost && h('i', {}, HOST), src.path.replace(/\/[0-9a-f]{24}/, '/:id')]);
    this.urls.append(url);
    this.pages[name] = { el, url };
    return el;
  }

  $(page, sel) { return this.pages[page].el.querySelector(sel); }
  $$(page, sel) { return [...this.pages[page].el.querySelectorAll(sel)]; }
  /** First element whose own text matches. */
  byText(page, str, tag = '*') {
    const all = this.$$(page, tag).filter((e) => e.textContent.trim().replace(/\s+/g, ' ').startsWith(str));
    return all.reverse().find((e) => e.textContent.trim().length < str.length + 60) || all[0];
  }
  /** Position in page pixels. */
  rect(page, target) {
    const el = typeof target === 'string' ? this.$(page, target) : target;
    const root = this.pages[page].el;
    const a = root.getBoundingClientRect(), b = el.getBoundingClientRect(), k = a.width / 1280 || 1;
    const r = { x: (b.left - a.left) / k, y: (b.top - a.top) / k, w: b.width / k, h: b.height / k };
    r.cx = r.x + r.w / 2; r.cy = r.y + r.h / 2;
    return r;
  }

  show(tl, name, at) {
    const p = this.pages[name];
    if (this.active) tl.set([this.pages[this.active].el, this.pages[this.active].url], { visibility: 'hidden' }, at);
    tl.set([p.el, p.url], { visibility: 'visible' }, at);
    this.active = name;
    return this;
  }
  /** Corner brackets around a part of the page, like the site's own active-item marker. */
  mark(page, target, pad = 10, color = '#14B8A6') {
    const r = Array.isArray(target) ? { x: target[0], y: target[1], w: target[2], h: target[3] } : this.rect(page, target);
    const el = h('div', { style: { position: 'absolute', left: `${r.x - pad}px`, top: `${r.y - pad}px`, width: `${r.w + pad * 2}px`, height: `${r.h + pad * 2}px`, opacity: 0, zIndex: 60 } },
      [['0', null, '0', null], [null, '0', '0', null], ['0', null, null, '0'], [null, '0', null, '0']].map(([l, rr, t, b]) => h('i', { style: { position: 'absolute', width: '16px', height: '16px', left: l, right: rr, top: t, bottom: b, borderStyle: 'solid', borderColor: color, borderWidth: `${t !== null ? 3 : 0}px ${rr !== null ? 3 : 0}px ${b !== null ? 3 : 0}px ${l !== null ? 3 : 0}px` } })));
    this.pages[page].el.append(el);
    el.r = r;
    return el;
  }
  showMark(tl, at, el, off) {
    tl.fromTo(el, { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }, at);
    if (off) tl.to(el, { opacity: 0, duration: 0.2 }, off);
    return this;
  }
  look(tl, at, to, dur = 1.1, ease = 'power2.inOut') { tl.to(this.st, { ...to, duration: dur, ease }, at); return this; }
  /** Moves the pointer along a slight arc to a page position (or an element's centre). */
  point(tl, at, page, target, dur = 0.7, [ox, oy] = [0, 0]) {
    const r = Array.isArray(target) ? { cx: target[0], cy: target[1] } : this.rect(page, target);
    tl.to(this.st, { mx: r.cx + ox, duration: dur, ease: 'power2.inOut' }, at);
    tl.to(this.st, { my: r.cy + oy, duration: dur, ease: 'power3.inOut' }, at);
    return this;
  }
  click(tl, at) {
    tl.to(this.st, { press: 1, duration: 0.09, ease: 'power2.out' }, at).to(this.st, { press: 0, duration: 0.2, ease: 'power2.inOut' }, at + 0.1);
    tl.fromTo(this.st, { ripple: 0 }, { ripple: 1, duration: 0.5, ease: 'power2.out', immediateRender: false }, at + 0.05);
    return this;
  }
  /** Types into a real input. Keeps the text it finds as the placeholder state until the first letter. */
  type(tl, at, page, sel, str, dur = str.length * 0.045, { mask = false, from = 0, before = '' } = {}) {
    const el = typeof sel === 'string' ? this.$(page, sel) : sel;
    let t = this.typers.find((q) => q.el === el);
    if (!t) { t = { el, parts: [], st: { n: 0 }, last: null, base: el.value ?? '' }; this.typers.push(t); }
    const state = { n: from };
    t.parts.push({ state, str, before, mask });
    const idx = t.parts.length;
    tl.set(t.st, { n: idx }, at);
    tl.fromTo(state, { n: from }, { n: str.length, duration: dur, ease: `steps(${Math.max(str.length - from, 1)})`, immediateRender: false }, at);
    tl.fromTo(el, { boxShadow: 'inset 0 0 0 0px #141414' }, { boxShadow: 'inset 0 0 0 1.5px #141414', duration: 0.12, immediateRender: false }, at - 0.1);
    tl.to(el, { boxShadow: 'inset 0 0 0 0px #141414', duration: 0.2 }, at + dur + 0.3);
    return this;
  }

  draw() {
    const t = this.st;
    this.cam.style.transform = `translate(${(this.w / 2 - t.cx * t.z).toFixed(2)}px, ${(this.viewH / 2 - t.cy * t.z).toFixed(2)}px) scale(${t.z.toFixed(5)})`;
    const vx = (t.mx - t.cx) * t.z + this.w / 2, vy = (t.my - t.cy) * t.z + this.viewH / 2;
    this.cursor.style.opacity = t.mo;
    this.cursor.style.transform = `translate(${vx.toFixed(1)}px, ${vy.toFixed(1)}px) scale(${1.15 - t.press * 0.2})`;
    this.ripple.style.transform = `translate(${vx.toFixed(1)}px, ${vy.toFixed(1)}px) scale(${(0.2 + t.ripple * 1.1).toFixed(3)})`;
    this.ripple.style.opacity = t.ripple > 0 && t.ripple < 1 ? (1 - t.ripple) * 0.9 * clamp(t.mo) : 0;
    for (const q of this.typers) {
      const p = q.parts[Math.round(q.st.n) - 1];
      let v = q.base;
      if (p) { const s = p.str.slice(0, Math.round(p.state.n)); v = p.before + (p.mask ? '•'.repeat(s.length) : s); }
      if (v !== q.last) { q.last = v; if ('value' in q.el) q.el.value = v; else q.el.textContent = v; }
    }
  }
}
