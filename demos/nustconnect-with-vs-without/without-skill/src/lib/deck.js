import { gsap } from 'gsap';
import { h, W, H, C, clamp, smooth } from './dom.js';

/**
 * The deck is one long, seekable GSAP timeline. Every scene owns a local timeline cut into segments; the end of a
 * segment is a "hold", which is where the right and left arrow keys stop. Nothing in the timeline has side effects,
 * so playing, rewinding and jumping always give the same picture. Idle life (blinking, breathing) runs on a separate
 * clock and is drawn by the scenes' frame functions.
 */
class Scene {
  constructor(deck, id, opts) {
    this.deck = deck;
    this.id = id;
    this.opts = opts;
    this.theme = opts.theme || 'paper';
    this.root = h('section', { class: 'scene', id: `s-${id}`, 'data-theme': this.theme });
    if (opts.bg) this.root.style.background = opts.bg;
    if (opts.z) this.root.style.zIndex = opts.z;
    this.tl = gsap.timeline();
    this.frames = [];
    this.segs = [];
    this.cursor = 0;
    this.outEnd = 0;
  }

  /** Adds elements to the scene and returns the first one. */
  add(...els) {
    this.root.append(...els);
    return els[0];
  }

  /**
   * One step of the presentation. `fn(at)` places tweens on `this.tl` starting at local time `at`; the hold comes when
   * the last of them ends (or after `dur` seconds).
   */
  seg(opts, fn) {
    const at = this.cursor;
    fn?.(at, this.tl);
    const end = at + (opts.dur ?? Math.max(this.tl.duration() - at, 0.4));
    this.segs.push({ at, end, ...opts });
    this.cursor = end;
    return this;
  }

  /** Leaving animation: plays after the last hold while the next scene starts. */
  out(fn) {
    fn(this.cursor, this.tl);
    this.outEnd = this.tl.duration();
    return this;
  }

  /** Called on every drawn frame while the scene is visible: fn(localTime, idleClock, dt). */
  frame(fn) {
    this.frames.push(fn);
    return this;
  }
}

export class Deck {
  constructor(stage) {
    this.stage = stage;
    this.scenes = [];
    this.steps = [];
    this.master = gsap.timeline({ paused: true });
    this.t = 0;
    this.clock = 0;
    this.goal = 0;
    this.motion = null;
    this.frozen = false;
    this.world = h('div', { class: 'world' });
    this.strip = h('header', { class: 'strip' });
    this.bar = h('div', { class: 'bar' });
    stage.append(this.world, this.strip, this.bar);
  }

  scene(id, opts, build) {
    const sc = new Scene(this, id, opts || {});
    this.world.append(sc.root);
    build(sc);
    this.scenes.push(sc);
    return sc;
  }

  /** Joins the scenes, writes the captions, and prepares every tween once. */
  finish() {
    let start = 0;
    let prevCap = null;
    let prevStamp = null;
    let theme = null;
    const m = this.master;
    const stepList = [];
    this.scenes.forEach((sc, i) => {
      if (i > 0) start += 0.02 + (sc.opts.enter ?? 0);
      sc.start = start;
      sc.end = start + Math.max(sc.outEnd, sc.cursor);
      m.add(sc.tl, start);
      sc.segs.forEach((sg) => stepList.push({ scene: sc, sg, from: start + sg.at, t: start + sg.end, id: sg.id || `${sc.id}` }));
      start += sc.cursor;
    });
    this.length = start;

    const capWrap = h('div', { class: 'cap-wrap' });
    const stampWrap = h('div', { class: 'stamp-wrap' });
    this.strip.append(capWrap, stampWrap);
    const swap = (wrap, prev, html, at, cls, leave) => {
      if (prev) m.to(prev.firstChild, { yPercent: -115, duration: 0.32, ease: 'power2.in' }, Math.min(leave, at));
      if (!html) return null;
      const el = h('div', { class: cls }, h('div', { class: 'in', html }));
      wrap.append(el);
      m.fromTo(el.firstChild, { yPercent: 115 }, { yPercent: 0, duration: 0.55, ease: 'power3.out', immediateRender: true }, at + (prev ? 0.24 : 0.05));
      return el;
    };
    stepList.forEach((st, i) => {
      const { sg, from } = st;
      const capAt = from + (sg.capAt ?? 0);
      const leave = from - (sg === st.scene.segs[0] ? st.scene.opts.enter ?? 0 : 0); // old words go before a long transition
      const th = sg.theme || st.scene.theme;
      if (th !== theme) {
        const col = th === 'ink' ? C.paper : C.text;
        if (theme === null) gsap.set(this.strip, { color: col });
        else m.to(this.strip, { color: col, duration: 0.4 }, from + (sg.themeAt ?? 0));
        theme = th;
      }
      if (sg.cap !== undefined && sg.cap !== prevCap?.text) {
        const el = swap(capWrap, prevCap?.el, sg.cap, capAt, 'cap', leave);
        prevCap = { text: sg.cap, el };
      }
      if (sg.stamp !== undefined && sg.stamp !== prevStamp?.text) {
        const el = swap(stampWrap, prevStamp?.el, sg.stamp, capAt, 'stamp', leave);
        prevStamp = { text: sg.stamp, el };
      }
      m.fromTo(this.bar, { scaleX: i / stepList.length }, { scaleX: (i + 1) / stepList.length, duration: Math.max(st.t - from, 0.2), ease: 'none', immediateRender: i === 0 }, from);
      this.steps.push({ i, id: st.id, scene: st.scene.id, t: st.t, from, cap: sg.cap });
    });

    // Prepare every tween while all scenes have layout, in timeline order. After this, seeking is exact both ways.
    this.scenes.forEach((sc) => { sc.root.style.display = 'block'; });
    m.progress(1, true);
    m.progress(0, true);
    this.draw(0, 0);
  }

  draw(t, dt) {
    this.t = t;
    for (const sc of this.scenes) {
      const on = t >= sc.start - 1e-4 && t <= sc.end + 1e-4;
      if (sc.on !== on) {
        sc.on = on;
        sc.root.style.display = on ? 'block' : 'none';
        sc.opts.toggle?.(on);
      }
    }
    this.master.time(t, true);
    for (const sc of this.scenes) if (sc.on) for (const fn of sc.frames) fn(t - sc.start, this.clock, dt);
    this.after?.(t, this.clock, dt);
  }

  /* ---------------------------------------------------------------- player */
  start(first = 0) {
    this.goal = clamp(first, 0, this.steps.length - 1);
    if (first > 0) this.draw(this.steps[this.goal].t, 0);
    else this.motion = { dir: 1 };
    let last = performance.now();
    const loop = (now) => {
      requestAnimationFrame(loop);
      const dt = clamp((now - last) / 1000, 0, 0.05);
      last = now;
      if (!this.frozen) this.tick(dt);
    };
    requestAnimationFrame(loop);
  }

  tick(dt) {
    this.clock += dt;
    let t = this.t;
    const mo = this.motion;
    if (mo?.dir > 0) {
      const goalT = this.steps[this.goal].t;
      // A second press finishes what is on screen quickly, then plays the next step at normal speed.
      const speed = t < (mo.rushTo ?? -1) ? mo.rush : 1;
      t = Math.min(t + dt * speed, goalT);
      if (speed > 1 && t > mo.rushTo) t = mo.rushTo;
      if (t >= goalT) this.motion = null;
    } else if (mo?.dir < 0) {
      mo.p = Math.min(1, mo.p + dt / mo.dur);
      t = mo.from + (mo.to - mo.from) * smooth(mo.p);
      if (mo.p >= 1) { t = mo.to; this.motion = null; }
    }
    this.stage.classList.toggle('moving', !!this.motion);
    this.draw(t, dt);
  }

  remember() {
    try { history.replaceState(null, '', `#${this.goal + 1}`); } catch { /* some viewers forbid it */ }
  }

  next() {
    if (this.goal >= this.steps.length - 1) {
      if (this.motion?.dir > 0) this.motion = { dir: 1, rushTo: this.steps[this.goal].t, rush: Math.max((this.steps[this.goal].t - this.t) / 0.25, 1) };
      return;
    }
    if (this.motion?.dir > 0) {
      const here = this.steps[this.goal].t;
      this.motion = { dir: 1, rushTo: here, rush: Math.max((here - this.t) / 0.22, 1) };
    } else if (this.motion?.dir < 0) {
      // Pressed forward during a rewind: play on from the hold we were heading to.
      this.motion = { dir: 1 };
    } else this.motion = { dir: 1 };
    this.goal += 1;
    this.remember();
  }

  prev() {
    if (this.goal === 0 && !(this.motion?.dir > 0 && this.t > 0)) return;
    const back = Math.max(this.goal - 1, 0);
    this.goal = back;
    const to = this.steps[back].t;
    if (to >= this.t) { this.motion = { dir: 1 }; this.remember(); return; }
    this.motion = { dir: -1, from: this.t, to, p: 0, dur: clamp(0.35 + (this.t - to) * 0.06, 0.45, 0.9) };
    this.remember();
  }

  jump(i) {
    this.goal = clamp(i, 0, this.steps.length - 1);
    this.motion = null;
    this.draw(this.steps[this.goal].t, 0);
    this.remember();
  }

  /** For checks: draw one exact moment with a fixed idle clock. */
  seek(t, clock = 0) {
    this.frozen = true;
    this.motion = null;
    this.clock = clock;
    this.draw(t, 0);
  }
}

export function fitStage(stage) {
  const fit = () => {
    const k = Math.min(innerWidth / W, innerHeight / H);
    stage.style.transform = `translate(${(innerWidth - W * k) / 2}px, ${(innerHeight - H * k) / 2}px) scale(${k})`;
    stage.dataset.scale = k;
  };
  addEventListener('resize', fit);
  fit();
}
