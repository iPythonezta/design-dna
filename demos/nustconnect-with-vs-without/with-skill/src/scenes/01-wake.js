// Black screen with two eyes -> the camera pulls back and it was the robot's face all along.
import { h, $, $$ } from '../engine/dom.js';
import { K } from '../engine/world.js';

/** Stage y of the robot's body so that the middle of its screen sits on `cy`. */
export const faceAt = (cy, s) => cy + 1.56 * s * K;
export const LETTERS = (text, bold) => [...text].map((c, i) => `<span class="l"><i>${i < bold ? `<b>${c}</b>` : c}</i></span>`).join('');

export default function wake(ctx) {
  const { film, S, gsap } = ctx;
  const { bot } = S;
  film.scene('wake');
  Object.assign(bot, { x: 960, y: faceAt(540, 8.3), s: 8.3, rx: 0, wander: 1, shadow: 0, idle: 0.3 });

  const note = film.root('front', '<div class="wake-note"><span>NUSTConnect</span><span>CS344 Web Engineering</span></div>');
  film.stop(0);

  let t = film.T;
  // A blink, a look around, then the pull-back.
  film.to(bot, { wander: 0, duration: 0.2 }, t);
  film.to($$('span', note), { autoAlpha: 0, duration: 0.3 }, t + 0.35);
  film.to(bot, { gx: -46, duration: 0.18 }, t + 0.1).to(bot, { gx: 50, duration: 0.22 }, t + 0.5).to(bot, { gx: 0, duration: 0.2 }, t + 0.92);
  film.to(bot, { open: 0.06, duration: 0.09 }, t + 0.95).to(bot, { open: 1, duration: 0.14 }, t + 1.05);
  const s = 1.46;
  film.to(bot, { idle: 1, s, x: 1512, y: faceAt(446, s), duration: 1.9, ease: 'power3.inOut' }, t + 0.95);
  film.to(bot, { ry: -0.24, hy: -0.12, hx: 0.05, rx: 0.04, duration: 1.4, ease: 'power2.inOut' }, t + 1.45);
  note.until(t + 1.2);

  const root = film.root('front', `
    <div class="mask abs" style="left:72px;top:150px"><p class="k" style="color:var(--ink)">CS344 Web Engineering&ensp;/&ensp;Semester project</p></div>
    <div class="word abs" style="left:64px;top:214px;font-size:168px">${LETTERS('NUSTConnect', 4)}</div>
    <div class="qs"></div>
    <div class="abs team" style="left:72px;top:900px"><p class="t4"></p><p class="body" style="font-size:25px;margin-top:4px"></p></div>`);
  const qs = $('.qs', root);
  const lines = ['One campus.', 'One community.', 'Everything connected.'];
  let y = 508;
  const tags = lines.map((text) => {
    const el = h(`<div class="qbox"><div class="clip"><span class="was">${text}</span></div></div>`, qs);
    const w = $('.was', el).offsetWidth + 34;
    gsap.set(el, { x: 72, y, width: w, height: 80 });
    y += 77;
    return { el, was: $('.was', el), w };
  });
  ctx.tags = tags;
  ctx.titleRoot = root;

  const a = t + 2.0;
  film.rise($$('.mask p', root), a - 0.1, { y: 40, scale: 1 });
  gsap.set($$('.word .l > i', root), { yPercent: 112 });
  film.to($$('.word .l > i', root), { yPercent: 0, duration: 0.7, stagger: 0.035 }, a);
  tags.forEach(({ el, was }, i) => {
    gsap.set(el, { clipPath: 'inset(0% 100% 0% 0%)' });
    gsap.set(was, { yPercent: 110 });
    film.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6 }, a + 0.45 + i * 0.13);
    film.to(was, { yPercent: 0, duration: 0.5 }, a + 0.6 + i * 0.13);
  });
  film.rise($$('.team p', root), a + 1.05, { y: 24, scale: 1, stagger: 0.08 });
  // Hello.
  film.to(bot, { armR: 2.2, foreR: 0.2, smile: 1, duration: 0.5, ease: 'power2.out' }, a + 0.7);
  film.to(bot, { foreRz: 0.55, duration: 0.2, ease: 'sine.inOut', repeat: 5, yoyo: true }, a + 1.1);
  film.to(bot, { hz: 0.09, duration: 0.5 }, a + 0.8).to(bot, { hz: 0, duration: 0.5 }, a + 2.1);
  film.to(bot, { armR: 0, foreR: 0, smile: 0, duration: 0.55, ease: 'power2.inOut' }, a + 2.25);
  film.set(bot, { wander: 0.6 }, a + 2.75);
  film.railFrom = a + 0.4;
  film.stop(a + 2.8);
}
