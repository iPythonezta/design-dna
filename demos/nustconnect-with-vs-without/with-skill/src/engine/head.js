// The name of the service on stage, top left. It starts as one entry of the index and then rolls from service to service.
import { gsap } from './film.js';
import { h, $, icon } from './dom.js';

export class Head {
  constructor(film) {
    this.film = film;
    const root = film.root('top', '', '', -1);
    this.el = h('<div class="svc head"><i class="sq"></i><div class="si"></div><div class="sn"></div><div class="sd"></div></div>', root);
    gsap.set(this.el, { x: 72, y: 56, scale: 1.18, autoAlpha: 0 });
    this.now = null;
  }

  parts({ icon: ic, name, text }) {
    return [h(`<span>${icon(ic, 34)}</span>`, $('.si', this.el)), h(`<span>${name}</span>`, $('.sn', this.el)), h(`<span>${text}</span>`, $('.sd', this.el))];
  }

  /** Appears complete, exactly where the index entry has just arrived. */
  take(t, service) {
    const p = this.parts(service);
    gsap.set(p, { autoAlpha: 0 });
    this.film.set(p, { autoAlpha: 1 }, t).set(this.el, { autoAlpha: 1 }, t);
    this.now = p;
  }

  to(t, service) {
    const { film } = this;
    const next = this.parts(service);
    gsap.set(next, { yPercent: 115 });
    if (!this.now) {
      film.set($('.sq', this.el), { scale: 0 }, t).set(this.el, { autoAlpha: 1 }, t);
      film.to($('.sq', this.el), { scale: 1, duration: 0.4, ease: 'settle' }, t);
    }
    if (this.now) film.to(this.now, { yPercent: -115, duration: 0.32, stagger: 0.04, ease: 'power2.in' }, t);
    film.to(next, { yPercent: 0, duration: 0.5, stagger: 0.05 }, t + 0.2);
    this.now = next;
  }

  hide(t) {
    if (this.now) this.film.to(this.now, { yPercent: -115, duration: 0.3, stagger: 0.03, ease: 'power2.in' }, t);
    this.film.to($('.sq', this.el), { scale: 0, duration: 0.3, ease: 'power2.in' }, t + 0.1);
    this.film.set(this.el, { autoAlpha: 0 }, t + 0.45);
    this.now = null;
  }
}
