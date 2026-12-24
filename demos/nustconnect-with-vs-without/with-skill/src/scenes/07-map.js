// The pop-up book folds flat: the road bends into the campus loop, the sun lies down as the round lawn, the car becomes the
// marker at the gate and the other markers spring from it.
import { $, $$, h } from '../engine/dom.js';
import { stand } from '../engine/world.js';
import { SERVICES } from './shared.js';

// Positions were read from the app's own map page and enlarged. Road shapes follow OpenStreetMap.
const at = (x, y) => [Math.round((x - 897) * 3.2 + 1270), Math.round((y - 573) * 3.2 + 500)];
const PLACES = [
  ['Main Gate', 816, 633, 'gate'], ['Admin Block', 848, 616, 'admin'], ['Central Library', 881, 599, 'academic'], ['Concordia Food Court', 779, 565, 'food'], ['Girls Hostel', 821, 498, 'hostel'],
  ['Sports Complex', 903, 481, 'sport'], ['NBS', 923, 543, 'academic'], ['Boys Hostel', 1016, 521, 'hostel'], ['Medical Centre', 979, 644, 'med'], ['SEECS', 951, 666, 'academic'],
];
const smooth = (pts) => {
  const p = pts.map(([x, y]) => at(x, y));
  let d = `M${p[0]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, e] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]];
    d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
  }
  return d;
};
const LOOP = smooth([[601, 465], [640, 420], [700, 385], [790, 362], [850, 372], [903, 402], [950, 446], [982, 492], [1001, 545], [1004, 595], [994, 645], [968, 682], [930, 699], [885, 703], [838, 692], [790, 664], [720, 640], [640, 620], [595, 585], [576, 545], [580, 500], [601, 465]]);
const AVENUE = smooth([[601, 465], [700, 512], [800, 560], [884, 600]]);
const ROUTE = smooth([[816, 633], [822, 662], [842, 690], [885, 702], [925, 698], [951, 668]]);
const SIDE = [smooth([[950, 446], [1040, 390], [1140, 320]]), smooth([[1001, 545], [1080, 590], [1110, 600]]), smooth([[850, 372], [815, 440], [800, 560]]), smooth([[884, 600], [860, 650], [842, 690]])];
const BLOCKS = [[705, 412, 34, 24, 20], [748, 432, 36, 30, 28], [815, 398, 24, 20, 25], [862, 424, 30, 22, 25], [768, 462, 40, 24, 25], [845, 455, 38, 26, 25], [690, 452, 30, 18, 25], [735, 500, 26, 20, 25], [862, 500, 26, 22, 25], [880, 540, 30, 24, 25], [958, 500, 30, 24, 60], [968, 560, 20, 60, 4], [905, 566, 26, 18, 25], [838, 586, 34, 22, 25], [745, 590, 40, 24, 25], [775, 616, 30, 24, 25], [690, 560, 40, 26, 25], [1030, 555, 34, 26, 60], [1060, 500, 40, 22, 60], [905, 668, 36, 20, -8], [1025, 640, 40, 44, 30], [1050, 690, 50, 30, 30], [1000, 720, 34, 26, 30], [650, 500, 30, 20, 25]];
const GREEN = [[790, 410, 64, 34, 25], [1100, 440, 90, 60, 30], [930, 430, 40, 26, 25], [740, 545, 34, 22, 25], [1080, 640, 60, 40, 30], [945, 740, 120, 40, -8]];
const rect = ([x, y, w, hh, r], cls) => { const [cx, cy] = at(x, y); return `<rect class="${cls}" x="${cx - w * 1.6}" y="${cy - hh * 1.6}" width="${w * 3.2}" height="${hh * 3.2}" transform="rotate(${r} ${cx} ${cy})"/>`; };

export default function map(ctx) {
  const { film, S, cap, head, gsap, book, facts } = ctx;
  const { bot, ak, car } = S;
  let t = film.scene('map');

  film.to(facts, { x: '+=720', duration: 0.5, ease: 'power2.in' }, t);
  ctx.ridePage.until(t + 0.55);
  ctx.rideFront.until(t);
  // Noor gets out.
  film.to(bot, { armL: 0.9, armR: 0.9, hy: 0, duration: 0.2 }, t);
  film.set(bot, { x: 1120, y: stand(640, 0.6) }, t + 0.02);
  film.to(bot, { seat: 0, duration: 0.55, ease: 'power1.inOut' }, t + 0.1);
  film.to(bot, { air: 230, duration: 0.28, ease: 'power2.out' }, t + 0.1).to(bot, { air: 0, duration: 0.28, ease: 'power2.in' }, t + 0.38);
  film.to(bot, { armL: 0, armR: 0, duration: 0.25 }, t + 0.45);

  // The book closes, page by page.
  const q = (s) => $(s, book);
  film.to(q('.gate'), { scaleY: 0, duration: 0.45, ease: 'cam' }, t + 0.35).set(q('.gate'), { autoAlpha: 0 }, t + 0.8);
  ['.l2', '.l1', '.l0'].forEach((l, i) => film.to(q(l), { scaleY: 0, duration: 0.5, ease: 'cam' }, t + 0.42 + i * 0.09).set(q(l), { autoAlpha: 0 }, t + 0.9 + i * 0.09));
  film.to(q('.cl'), { x: '+=900', autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, t + 0.25);
  film.to(q('.dash'), { opacity: 0, duration: 0.25 }, t + 0.5);

  const g = h('<svg class="abs map" width="1920" height="1080" fill="none"></svg>');
  book.append(g);
  g.innerHTML = `<defs><radialGradient id="patch"><stop offset=".62" stop-color="#efece6"/><stop offset="1" stop-color="#efece6" stop-opacity="0"/></radialGradient></defs>${GREEN.map((b) => rect(b, 'gr')).join('')}${BLOCKS.map((b) => rect(b, 'bl')).join('')}
    <g class="rd0">${[LOOP, AVENUE, ...SIDE].map((d) => `<path d="${d}"/>`).join('')}</g><g class="rd1">${[AVENUE, ...SIDE].map((d) => `<path d="${d}"/>`).join('')}</g>`;
  gsap.set($$('.rd0 path, .rd1 path', g), { drawSVG: '0%' });
  // The road itself is drawn above the town blocks from here on.
  const road = q('.road');
  const band = q('.band');
  const sun = q('.sun');
  g.append(road);
  $('svg', book).append(g);
  const patch = h('<svg><ellipse cx="230" cy="100" rx="390" ry="150" fill="url(#patch)"/></svg>').firstElementChild;
  g.append(patch);
  gsap.set(patch, { opacity: 0 });
  film.to(patch, { opacity: 1, duration: 0.4, ease: 'none' }, t + 1.4);
  const [lx, ly] = at(912, 613);
  film.to(sun, { attr: { cx: lx, cy: ly, r: 78 }, fill: '#f3e3c0', strokeOpacity: 0.35, duration: 0.95, ease: 'cam' }, t + 0.5);
  film.to(band, { morphSVG: LOOP, strokeWidth: 38, duration: 1.05, ease: 'cam' }, t + 0.75);
  film.to(band, { stroke: '#f7f5f1', duration: 0.5, ease: 'power1.inOut' }, t + 1.55);
  const cases = $$('.rd0 path', g);
  gsap.set(cases[0], { drawSVG: '0% 100%', opacity: 0 });
  film.to(cases[0], { opacity: 1, duration: 0.3, ease: 'none' }, t + 1.55);
  film.draw(cases.slice(1), t + 1.25, 0.8, { stagger: 0.06 });
  film.draw($$('.rd1 path', g), t + 1.4, 0.7, { stagger: 0.06 });
  const blocks = $$('.bl, .gr', g);
  gsap.set(blocks, { scale: 0, transformOrigin: '50% 50%' });
  film.to(blocks, { scale: 1, duration: 0.45, stagger: 0.018, ease: 'settle' }, t + 1.2);

  // The car, seen from above, shrinks into the marker at the gate.
  const [gx, gy] = at(816, 633);
  film.to(car, { rx: 1.2, ry: -0.5, s: 0.16, x: gx, y: gy, shadow: 0, duration: 0.95, ease: 'cam' }, t + 0.7);
  film.set([car, ak], { on: 0 }, t + 1.66);

  const pins = film.root('front', `<div class="chips">${['All', 'Gates', 'Academic', 'Food', 'Hostels', 'Admin', 'Sports', 'Medical'].map((c) => `<span>${c}</span>`).join('')}</div>
    <p class="osm">Road shapes © OpenStreetMap contributors. Places are approximate sample points.</p>`, 'pins', t);
  const route = h(`<svg class="abs" width="1920" height="1080" fill="none"><defs><mask id="rm"><path class="rmp" d="${ROUTE}" stroke="#fff" stroke-width="20"/></mask></defs><path d="${ROUTE}" stroke="#0c6a62" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round" mask="url(#rm)"/></svg>`, pins);
  ctx.pins = PLACES.map(([name, px, py, kind], i) => {
    const [x, y] = at(px, py);
    const el = h(`<div class="pin ${kind}"><i></i><span class="${px > 1000 ? 'lf' : ''}">${name}</span></div>`, pins);
    gsap.set(el, { x: gx, y: gy, scale: 0 });
    film.to(el, { scale: 1, duration: 0.3, ease: 'settle' }, t + 1.58 + i * 0.05);
    if (i) film.to(el, { x, y, duration: 0.65, ease: 'nc' }, t + 1.66 + i * 0.05);
    gsap.set($('span', el), { autoAlpha: 0, x: px > 1000 ? 16 : -16 });
    film.to($('span', el), { autoAlpha: 1, x: 0, duration: 0.35 }, t + 1.95 + i * 0.05);
    return { el, x, y, kind, name };
  });
  const chips = $$('.chips span', pins);
  film.rise(chips, t + 1.5, { y: -30, scale: 1, stagger: 0.03 });
  film.rise($('.osm', pins), t + 2.2, { y: 16, scale: 1 });
  gsap.set(chips[0], { backgroundColor: '#141414', color: '#f7f5f1' });

  head.to(t + 0.5, SERVICES[2]);
  cap.to(t + 0.6, { k: 'Monday, 8:40 AM', box: 'Where is SEECS?', line: 'No login needed.' });

  // Noor walks the loop road to the right building.
  film.to(bot, { x: gx, y: stand(gy, 0.34), s: 0.34, ry: 0, duration: 0.9, ease: 'cam' }, t + 0.85);
  const w = t + 2.75;
  film.to(chips[0], { backgroundColor: '#efece6', color: '#5d5952', duration: 0.2 }, w - 0.3).to(chips[2], { backgroundColor: '#141414', color: '#f7f5f1', duration: 0.2 }, w - 0.3);
  ctx.pins.forEach((p) => { if (p.kind !== 'academic') film.to(p.el, { opacity: 0.28, duration: 0.3 }, w - 0.25); });
  gsap.set($('.rmp', route), { drawSVG: '0%' });
  film.to($('.rmp', route), { drawSVG: '100%', duration: 1.35, ease: 'none' }, w);
  film.to(bot, { ry: 0.7, gait: 0.75, duration: 0.2 }, w);
  const walk = [[822, 662], [842, 690], [885, 702], [925, 698], [951, 668]].map(([x, y]) => at(x, y));
  const span = [0.2, 0.26, 0.38, 0.32, 0.24];
  let when = w;
  walk.forEach(([x, y], i) => { film.to(bot, { x, y: stand(y, 0.34), duration: span[i], ease: 'none' }, when); when += span[i]; });
  film.to(bot, { stride: 26, duration: when - w, ease: 'none' }, w);
  film.to(bot, { gait: 0, ry: -0.1, hy: 0, duration: 0.25 }, when);
  film.to(bot, { smile: 1, hz: 0.1, duration: 0.3 }, when + 0.1);
  const seecs = ctx.pins[9];
  film.to($('span', seecs.el), { backgroundColor: '#141414', color: '#f7f5f1', scale: 1.5, transformOrigin: '0 50%', duration: 0.35, ease: 'settle' }, when);
  film.to($('i', seecs.el), { scale: 1.35, duration: 0.35, ease: 'settle' }, when);
  Object.assign(ctx, { pinsRoot: pins, mapSvg: g, chips, route });
  film.stop(when + 0.8);
}
