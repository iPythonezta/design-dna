// The three thin vertical lines of the product's grid. They move with the story: page columns, split screen, sidebar edge.
import { gsap } from './film.js';
import { $$ } from './dom.js';

export const HOME = [326, 960, 1593];

export class Guides {
  constructor(film) {
    this.film = film;
    this.els = $$('#bg i');
    this.els.forEach((el, i) => gsap.set(el, { left: 0, x: HOME[i] }));
  }

  /** Moves the lines to new places; `strong` darkens the ones that become a real border. */
  to(t, xs = HOME, { d = 0.95, strong = [] } = {}) {
    this.els.forEach((el, i) => this.film.to(el, { x: xs[i], backgroundColor: strong.includes(i) ? 'rgba(20,20,20,.22)' : 'rgba(20,20,20,.09)', duration: d, ease: 'cam' }, t + i * 0.05));
    return this;
  }
}
