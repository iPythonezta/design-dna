// The headline that stays through the whole film: a mono kicker, one line in the gradient outline, one plain line.
// The outline never leaves; it resizes to the next words while the old words roll out.
import { gsap } from './film.js';
import { h, $ } from './dom.js';

const SIZE = 96;

export class Caption {
  constructor(film) {
    this.film = film;
    this.el = film.root('top', '', '', -1);
    this.wrap = h('<div class="cap"><div class="kick"></div><div class="gbox"><div class="slot t1"></div></div><div class="line t1"></div></div>', this.el);
    this.kick = $('.kick', this.wrap);
    this.gbox = $('.gbox', this.wrap);
    this.slot = $('.slot', this.wrap);
    this.line = $('.line', this.wrap);
    this.now = {};
    this.shown = false;
    this.width = 200;
    gsap.set(this.gbox, { width: this.width });
    gsap.set(this.wrap, { autoAlpha: 0, transformOrigin: '0 0' });
  }

  word(parent, text) {
    const s = h(`<span>${text}</span>`, parent);
    const w = s.offsetWidth;
    gsap.set(s, { yPercent: 115, autoAlpha: 0 });
    return { s, w };
  }

  /** Where the block sits for a given place. `lines` is how many big lines it has. */
  place({ at = 'bl', x = 72, y, scale = 1 }, lines) {
    const height = (56 + 124 * lines) * scale;
    const top = y ?? (at[0] === 'b' ? 1080 - 64 - height : 64);
    return { x, y: top, scale };
  }

  /** Changes the words at time `t`. Pass only what changes; `line: ''` clears the second line. */
  to(t, { k, box, line, d = 0.55, ...pos }) {
    const { film } = this;
    const swap = (key, parent, text, delay) => {
      if (text === undefined || text === this.now[key]?.text) return null;
      const old = this.now[key];
      if (old) film.to(old.s, { yPercent: -115, duration: 0.32, ease: 'power2.in' }, t).set(old.s, { autoAlpha: 0 }, t + 0.33);
      if (!text) { this.now[key] = null; return { w: 0 }; }
      const next = this.word(parent, text);
      film.set(next.s, { autoAlpha: 1 }, t + delay).to(next.s, { yPercent: 0, duration: 0.5, ease: 'nc' }, t + delay);
      this.now[key] = { ...next, text };
      return next;
    };
    const lines = (line === undefined ? this.now.line : line) ? 2 : 1;
    const p = this.place({ ...this.pos, ...pos }, lines);
    this.pos = { ...this.pos, ...pos };
    if (!this.shown) {
      gsap.set(this.wrap, { ...p });
      film.set(this.wrap, { ...p, autoAlpha: 1 }, t);
      film.set(this.gbox, { scaleX: 0, transformOrigin: '0 50%' }, t);
      film.to(this.gbox, { scaleX: 1, duration: 0.55, ease: 'nc' }, t);
      this.shown = true;
    } else {
      film.to(this.wrap, { ...p, duration: d, ease: 'cam' }, t);
    }
    swap('k', this.kick, k, 0.1);
    const b = swap('box', this.slot, box, 0.16);
    if (b) film.to(this.gbox, { width: b.w + 46, duration: 0.55, ease: 'nc' }, t + 0.08);
    swap('line', this.line, line ? `<u>${line}</u>` : line, 0.24);
    return this;
  }

  /** The words roll out and the outline closes to its left edge. */
  hide(t) {
    const { film } = this;
    for (const key of ['k', 'box', 'line']) {
      const cur = this.now[key];
      if (cur) film.to(cur.s, { yPercent: -115, duration: 0.3, ease: 'power2.in' }, t).set(cur.s, { autoAlpha: 0 }, t + 0.31);
      this.now[key] = null;
    }
    film.to(this.gbox, { scaleX: 0, duration: 0.35, ease: 'power2.in' }, t + 0.12);
    film.set(this.wrap, { autoAlpha: 0 }, t + 0.5);
    this.shown = false;
    return this;
  }
}
