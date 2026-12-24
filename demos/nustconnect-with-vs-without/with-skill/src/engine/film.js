// The deck is one film: a single GSAP timeline with stops. The player only moves the playhead between stops,
// so every change runs forwards, backwards and at any speed from the same description.
import { gsap } from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(DrawSVGPlugin, MorphSVGPlugin, MotionPathPlugin, CustomEase);
CustomEase.create('nc', '.2,.7,.2,1'); // the product's own easing token
CustomEase.create('cam', '.65,0,.2,1'); // the landing page's track easing, used for camera moves
CustomEase.create('settle', 'M0,0 C.2,.7 .3,1.035 .56,1.018 .74,1.006 .84,1 1,1'); // slight settle, no bounce

export { gsap };

const LAYERS = ['back', 'front', 'top'];

export class Film {
  constructor() {
    this.tl = gsap.timeline({ paused: true, defaults: { duration: 0.6, ease: 'nc' } });
    this.T = 0; // build cursor: where the next step starts
    this.stops = [];
    this.scenes = [];
    this.spans = []; // DOM that only exists between two moments
  }

  scene(id) {
    this.scenes.push({ id, start: this.T, firstStop: this.stops.length });
    return this.T;
  }

  /** The presenter waits here until the next key press. */
  stop(at) {
    this.T = at;
    this.stops.push({ t: at, scene: this.scenes.length - 1 });
    this.T += 0.01;
    return this.T;
  }

  /** A full-stage layer. It is only displayed from `from` until `until()` is called. */
  root(layer, html = '', cls = '', from = this.T) {
    if (!LAYERS.includes(layer)) throw new Error(`unknown layer ${layer}`);
    const el = document.createElement('div');
    el.className = `root ${cls}`;
    el.innerHTML = html;
    document.getElementById(layer).append(el);
    const span = { el, from: Math.max(0, from - 0.005), to: Infinity, on: true };
    this.spans.push(span);
    el.until = (t) => { span.to = t; return el; };
    return el;
  }

  /** Any element that should only be displayed between two moments. */
  span(el, from, to = Infinity) {
    const span = { el, from, to, on: true };
    this.spans.push(span);
    return span;
  }

  to(target, vars, at) { this.tl.to(target, vars, at); return this; }
  set(target, vars, at) { this.tl.set(target, vars, at); return this; }

  /** Staggered entrance: 40px up, a touch smaller, then in place. Call `hide` state first (done here, after measuring). */
  rise(els, at, { y = 40, x = 0, scale = 0.96, d = 0.5, stagger = 0.045, ease = 'nc' } = {}) {
    gsap.set(els, { autoAlpha: 0, y, x, scale });
    this.tl.to(els, { autoAlpha: 1, y: 0, x: 0, scale: 1, duration: d, stagger, ease }, at);
    return this;
  }

  /** Quick exit of secondary content. */
  leave(els, at, { y = -24, x = 0, scale = 1, d = 0.28, stagger = 0.02, ease = 'power2.in' } = {}) {
    this.tl.to(els, { autoAlpha: 0, y: `+=${y}`, x: `+=${x}`, scale, duration: d, stagger, ease }, at);
    return this;
  }

  draw(paths, at, d = 0.8, { stagger = 0, ease = 'power2.inOut' } = {}) {
    gsap.set(paths, { drawSVG: '0%' });
    this.tl.to(paths, { drawSVG: '100%', duration: d, stagger, ease }, at);
    return this;
  }

  /** Renders the timeline and shows only the layers that exist at time t. */
  render(t) {
    for (const s of this.spans) {
      const on = t >= s.from && t <= s.to;
      if (on !== s.on) { s.on = on; s.el.style.display = on ? '' : 'none'; }
    }
    this.tl.time(t);
  }

  /** Plays the whole film once, invisibly, so every tween records its start values in the right order. */
  prime() {
    this.tl.progress(1).progress(0);
    this.duration = this.stops[this.stops.length - 1].t;
    this.render(0);
  }
}

const REWIND = 2.4; // slowest rewind speed
const HURRY = 6; // speed used to finish a step when the next one is already asked for

export class Player {
  constructor(film) {
    this.film = film;
    this.stops = film.stops;
    this.t = this.stops[0].t;
    this.target = 0;
    this.v = 0;
  }

  next() { this.target = Math.min(this.stops.length - 1, this.target + 1); }
  prev() { this.target = Math.max(0, this.target - 1); }
  jump(i) { this.target = Math.min(this.stops.length - 1, Math.max(0, i)); this.t = this.stops[this.target].t; this.v = 0; }
  get moving() { return this.t !== this.stops[this.target].t; }

  /** Moves the playhead towards the target stop. Returns true when the time changed. */
  tick(dt) {
    const goal = this.stops[this.target].t;
    const left = goal - this.t;
    if (left === 0) { this.v = 0; return false; }
    let want;
    if (left > 0) {
      const queued = this.stops.reduce((n, s) => n + (s.t > this.t + 1e-6 && s.t <= goal + 1e-6 ? 1 : 0), 0);
      want = queued > 1 ? HURRY * (queued - 1) : 1;
      if (this.v < 0) this.v = 0;
    } else {
      want = -Math.max(REWIND, Math.abs(left) / 0.8);
      if (this.v > 0) this.v = 0;
    }
    this.v += (want - this.v) * Math.min(1, dt * 14);
    const step = this.v * dt;
    this.t = Math.abs(step) >= Math.abs(left) ? goal : this.t + step;
    return true;
  }
}
