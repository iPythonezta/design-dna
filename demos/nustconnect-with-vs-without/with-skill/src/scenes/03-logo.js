// The problem columns shrink to loose dots -> they fall into the robot's screen -> its two eyes become two of the logo's
// three nodes, the third joins, lines connect them -> the black screen shrinks into the logo mark.
import { h, $, $$ } from '../engine/dom.js';
import { faceAt, LETTERS } from './01-wake.js';
import { hl } from './shared.js';

const BIG = 40; // logo units to pixels when the mark covers the whole stage
export const MARK = { x: 398, y: 398, size: 204 };

export default function logo(ctx) {
  const { film, S, cap, gsap, columns, columnsRoot } = ctx;
  const { bot } = S;
  const t = film.scene('logo');
  cap.hide(t);

  columns.forEach((el, i) => {
    const x = 72 + i * 355.2 + 177;
    film.to($$('p, svg, .hd', el), { opacity: 0, duration: 0.18, ease: 'none' }, t);
    film.to(el, { x: x - 20, y: 470, width: 40, height: 40, borderRadius: 20, backgroundColor: '#14b8a6', borderColor: '#141414', borderWidth: 5, duration: 0.5, ease: 'cam' }, t + 0.05 + i * 0.03);
    film.to($('.prob', el), { backgroundColor: '#14b8a6', duration: 0.3 }, t + 0.12);
    film.to(el, { motionPath: { path: [{ x: x - 20, y: 470 }, { x: x - 20 + (i - 2) * 40, y: 250 - (i % 2) * 90 }, { x: 940, y: 520 }], curviness: 1.4 }, duration: 0.7, ease: 'power2.in' }, t + 0.55 + i * 0.05);
    film.to(el, { scale: 0.2, autoAlpha: 0, duration: 0.18, ease: 'power1.in' }, t + 1.08 + i * 0.05);
  });
  film.to(bot, { size: 1.25, hz: 0, hx: 0, armL: 0, armR: 0, duration: 0.4 }, t + 0.3);
  film.to(bot, { s: 7.6, y: faceAt(540, 7.6), rx: 0, size: 1, duration: 1.15, ease: 'power3.in' }, t + 0.4);
  columnsRoot.until(t + 1.6);

  // The eyes, drawn exactly where the 3D eyes are at this moment.
  const eyes = ctx.measure3d('bot', { x: 960, y: faceAt(540, 7.6), s: 7.6, rx: 0, ry: 0, hx: 0, hy: 0, hz: 0 }, (r) => {
    const at = (px, py) => ctx.world.project(r.screen, (px / 512 - 0.5) * 0.9, (0.5 - py / 512) * 0.84, 0);
    const l = at(196, 262);
    const rt = at(316, 252);
    return { l, r: rt, rx: at(226, 262).x - l.x, ry: at(196, 300).y - l.y };
  });
  const swap = t + 1.56;
  const root = film.root('front', `<svg class="abs mark" width="1920" height="1920" style="left:0;top:-420px" viewBox="0 0 48 48" fill="none">
      <rect width="48" height="48" rx="6" fill="#141414"/>
      <path class="tri" d="M14 33 24 14 34 33Z" stroke="#f7f5f1" stroke-width="3" stroke-linejoin="round"/>
      <ellipse class="e1"/><ellipse class="e2"/><ellipse class="e3" cx="24" cy="-8" rx="5" ry="5" fill="#14b8a6"/></svg>
    <div class="word lock-word" style="left:${MARK.x + MARK.size + 40}px;top:${MARK.y + 20}px">${LETTERS('NUSTConnect', 4)}</div>`, '', swap);
  const mark = $('.mark', root);
  const u = (p) => ({ cx: p.x / BIG, cy: (p.y + 420) / BIG });
  gsap.set($('rect', root), { fill: '#000' });
  [['.e1', eyes.l], ['.e2', eyes.r]].forEach(([sel, p]) => gsap.set($(sel, root), { attr: { ...u(p), rx: eyes.rx / BIG, ry: eyes.ry / BIG }, fill: '#fff' }));
  film.set(bot, { on: 0 }, swap + 0.03);

  const a = swap + 0.1;
  const pair = $$('.e1, .e2', root);
  film.to(pair, { attr: { ry: 0.12 }, duration: 0.1, ease: 'power2.in' }, a);
  film.to(pair, { attr: { rx: 5, ry: 5 }, fill: '#14b8a6', duration: 0.5, ease: 'settle' }, a + 0.12);
  film.to($('.e1', root), { attr: { cx: 14, cy: 33 }, duration: 0.75, ease: 'cam' }, a + 0.12);
  film.to($('.e2', root), { attr: { cx: 34, cy: 33 }, duration: 0.75, ease: 'cam' }, a + 0.12);
  film.to($('.e3', root), { attr: { cy: 14 }, duration: 0.7, ease: 'settle' }, a + 0.45);
  film.draw($('.tri', root), a + 0.8, 0.6);
  film.to($('rect', root), { fill: '#141414', duration: 0.5 }, a + 1.0);
  // The screen shrinks: it was the logo's square.
  film.to(mark, { x: MARK.x, y: MARK.y + 420, scale: MARK.size / 1920, transformOrigin: '0 0', duration: 1.05, ease: 'cam' }, a + 1.35);
  const letters = $$('.lock-word .l > i', root);
  gsap.set(letters, { yPercent: 112 });
  film.to(letters, { yPercent: 0, duration: 0.6, stagger: 0.03 }, a + 2.05);

  // The promise. Each phrase is needed again on the landing page.
  const row = film.root('front', '', '', swap);
  const k = 46 / 96;
  let x = MARK.x + 2;
  ctx.phrases = ['One campus', 'One community', 'Everything connected'].map((text, i) => {
    const el = h(hl(`${text}<i>.</i>`, i === 1), row);
    const span = $('span', el);
    const w = span.offsetWidth;
    gsap.set(el, { width: w + 46, scale: k });
    const o = { el, span, x: x - 20 * k, w };
    x += w * k + 26;
    return o;
  });
  ctx.phrases.forEach((p, i) => { gsap.set(p.el, { x: p.x, y: 696, autoAlpha: 0 }); film.to(p.el, { y: 656, autoAlpha: 1, duration: 0.5 }, a + 2.45 + i * 0.14); });
  ctx.logoRoot = root;
  ctx.phraseRoot = row;
  ctx.mark = mark;
  ctx.markWord = $('.lock-word', root);
  film.stop(a + 3.3);
}
