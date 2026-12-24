// The student's pointer. A click leaves the teal dot that later becomes the request.
import { gsap } from './film.js';
import { h, $ } from './dom.js';

export class Pointer {
  constructor(film) {
    this.film = film;
    const root = film.root('top', '', '', -1);
    this.el = h('<div id="ptr"><div id="tap"></div><svg width="44" height="44" viewBox="0 0 24 24"><path d="M4.5 2.6 19.6 12l-6.9 1.5-3.5 6.4z" fill="#141414" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg></div>', root);
    this.tapEl = $('#tap', this.el);
    gsap.set(this.el, { x: 2000, y: 1120, autoAlpha: 0 });
    gsap.set(this.tapEl, { scale: 0, opacity: 0 });
  }

  /** Comes in from off stage and goes to a point. */
  enter(x, y, t, d = 0.7, from = { x: x + 260, y: y + 320 }) {
    this.film.set(this.el, { ...from, autoAlpha: 0 }, t - 0.02);
    this.film.to(this.el, { autoAlpha: 1, duration: 0.15, ease: 'none' }, t);
    this.film.to(this.el, { x, y, duration: d, ease: 'power3.inOut' }, t);
    return t + d;
  }

  move(x, y, t, d = 0.6) {
    this.film.to(this.el, { x, y, duration: d, ease: 'power3.inOut' }, t);
    return t + d;
  }

  click(t) {
    const { film } = this;
    film.to(this.el, { scale: 0.86, duration: 0.09, ease: 'power2.out' }, t);
    film.to(this.el, { scale: 1, duration: 0.2, ease: 'power2.out' }, t + 0.09);
    film.set(this.tapEl, { scale: 0.1, opacity: 1 }, t + 0.05);
    film.to(this.tapEl, { scale: 1, duration: 0.45, ease: 'power2.out' }, t + 0.05);
    film.to(this.tapEl, { opacity: 0, duration: 0.25, ease: 'power1.in' }, t + 0.25);
    return t + 0.12;
  }

  leave(t, dx = 120, dy = 200) {
    this.film.to(this.el, { x: `+=${dx}`, y: `+=${dy}`, duration: 0.5, ease: 'power2.in' }, t);
    this.film.to(this.el, { autoAlpha: 0, duration: 0.2, ease: 'none' }, t + 0.3);
  }
}
