// Ten markers grow into ten tiles -> the calculator's tile opens and the real thing comes out of it.
import { $, $$, h, icon } from '../engine/dom.js';
import { stand } from '../engine/world.js';
import { SERVICES } from './shared.js';

const ITEMS = [
  ['Scientific Calculator', '2,500', 'laptop', 'a'], ['Mechanical Keyboard', '4,500', 'laptop', 'a'], ['Data Structures Book', '1,200', 'bookOpen', 'b'], ['Study Table', '3,000', 'bed', 'c'], ['Arduino Starter Kit', '2,800', 'cpu', 'a'],
  ['Computer Mouse', '900', 'laptop', 'a'], ['Electric Kettle', '1,500', 'bed', 'c'], ['ESP32 Boards (x2)', '3,200', 'cpu', 'b'], ['Drawing Kit', '700', 'shapes', 'c'], ['Post an item', '', 'plus', 'd'],
];
const X0 = 640;
const Y0 = 72;
const TW = 226;
const TH = 296;
const GAP = 19.5;

export default function market(ctx) {
  const { film, S, ptr, cap, head, gsap, pins, pinsRoot, book, mapSvg, chips, route } = ctx;
  const { bot, calc } = S;
  let t = film.scene('market');

  /* ---------- step: markers become goods */
  film.leave([...chips, $('.osm', pinsRoot)], t, { y: -20, stagger: 0.01 });
  film.to(route, { opacity: 0, duration: 0.25 }, t);
  film.to($$('.bl, .gr', mapSvg), { scale: 0, duration: 0.35, stagger: 0.006, ease: 'power2.in' }, t);
  film.to($$('.rd0 path, .rd1 path, .band', mapSvg), { drawSVG: '100% 100%', duration: 0.6, ease: 'power2.inOut' }, t + 0.05);
  film.to($('.sun', book), { attr: { r: 0 }, duration: 0.4, ease: 'power2.in' }, t);
  book.until(t + 0.75);
  head.to(t + 0.1, SERVICES[4]);
  cap.to(t + 0.15, { k: 'Tuesday', box: 'A used calculator,', line: 'a verified seller.' });
  film.to(bot, { x: 330, y: stand(676, 0.7), s: 0.7, ry: 0.36, hy: 0.42, hx: 0.02, hz: 0, smile: 0, gait: 0, duration: 0.95, ease: 'cam' }, t + 0.05);
  film.to(bot, { air: 120, duration: 0.45, ease: 'power2.out' }, t + 0.05).to(bot, { air: 0, duration: 0.45, ease: 'power2.in' }, t + 0.5);

  const shop = film.root('back', '<span class="sample abs" style="right:72px;top:712px">Sample data</span>', '', t);
  // Nearest marker to nearest tile keeps the paths short.
  const slots = ITEMS.map((_, i) => ({ i, x: X0 + (i % 5) * (TW + GAP), y: Y0 + Math.floor(i / 5) * (TH + GAP) }));
  const free = [...pins];
  const tiles = slots.map((s) => {
    free.sort((a, b) => Math.hypot(a.x - s.x - TW / 2, a.y - s.y - TH / 2) - Math.hypot(b.x - s.x - TW / 2, b.y - s.y - TH / 2));
    const p = free.shift();
    const [name, price, ic, tone] = ITEMS[s.i];
    const el = h(`<div class="tile ${tone}"><div class="pic">${ic === 'plus' ? '<svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' : icon(ic, 66, 1.3)}</div><p class="tn">${name}</p><p class="tp">${price ? `PKR ${price}` : 'Sell yours too'}</p></div>`, shop);
    gsap.set(el, { x: p.x - 17, y: p.y - 17, width: 34, height: 34, borderRadius: 17, autoAlpha: 0, backgroundColor: '#14b8a6', borderColor: '#141414' });
    gsap.set($$('.pic, p', el), { autoAlpha: 0 });
    const w = t + 0.12 + s.i * 0.035;
    film.set(el, { autoAlpha: 1 }, w).set(p.el, { autoAlpha: 0 }, w + 0.02);
    film.to(el, { x: s.x, y: s.y, width: TW, height: TH, borderRadius: 0, backgroundColor: '#f7f5f1', borderColor: '#d2cdc2', duration: 0.8, ease: 'cam' }, w);
    film.to($('.pic', el), { autoAlpha: 1, duration: 0.25 }, w + 0.5);
    gsap.set($('.pic svg', el), { scale: 0.4 });
    film.to($('.pic svg', el), { scale: 1, duration: 0.45, ease: 'settle' }, w + 0.55);
    gsap.set($$('p', el), { y: 18 });
    film.to($$('p', el), { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.05 }, w + 0.6);
    return { el, ...s };
  });
  pinsRoot.until(t + 0.8);
  film.rise($('.sample', shop), t + 1.1, { y: 20, scale: 1 });
  [[0.35, -0.05], [0.7, 0.05], [0.4, 0.16]].forEach(([hy, hx], i) => film.to(bot, { hy, hx, gx: hy * 24, duration: 0.3, ease: 'power2.inOut' }, t + 1.1 + i * 0.4));
  film.stop(t + 2.4);

  /* ---------- step: one item, one verified seller */
  t = film.T;
  ptr.enter(X0 + 130, Y0 + 190, t, 0.55);
  ptr.click(t + 0.58);
  t += 0.72;
  film.to(bot, { hy: 0.42, hx: 0, gx: 16, duration: 0.3 }, t);
  const one = tiles[0].el;
  tiles.slice(1).forEach(({ el, i }) => film.to(el, { y: `+=${120}`, autoAlpha: 0, duration: 0.35, ease: 'power2.in' }, t + (i % 5) * 0.03 + (i > 4 ? 0 : 0.06)));
  film.leave($('.sample', shop), t, { y: 30 });
  film.to(one, { width: 1208, height: 612, duration: 0.85, ease: 'cam' }, t + 0.05);
  film.to($('.pic', one), { width: 520, height: 584, duration: 0.85, ease: 'cam' }, t + 0.05);
  film.to($$('p', one), { autoAlpha: 0, duration: 0.15 }, t);
  film.to($('.pic svg', one), { scale: 0, duration: 0.3, ease: 'power2.in' }, t + 0.05);
  const info = film.root('back', `<div class="item"><p class="lab">Electronics</p><p class="t2" style="margin-top:8px">Scientific Calculator</p><p class="t3" style="margin-top:14px">PKR 2,500 <span class="badge new" style="margin-left:18px;vertical-align:6px">Condition: good</span></p>
    <div class="seller"><i class="av">MA</i><div><p class="t4">Muhammad Ahmed <span class="badge ok">${icon('check', 22, 3)}Verified student</span></p><p class="body" style="font-size:25px">BEE, batch 2023</p></div></div>
    <div class="cta"><span class="q1">Contact seller</span><span class="q2">Seller notified</span></div><p class="body fine">No payment or chat in the app: meet on campus to complete the sale.</p></div>`, '', t);
  film.rise($$('.item > *', info), t + 0.5, { y: 50, scale: 1, stagger: 0.06 });
  // The drawing on the tile becomes the thing itself.
  const cx = X0 + 14 + 260;
  film.set(calc, { on: 1, x: cx, y: Y0 + 300, s: 0.05, rx: 0.1, ry: -2.4, rz: 0.1, z: 0.8, expr: '', res: '0' }, t + 0.25);
  film.to(calc, { s: 1.12, duration: 0.8, ease: 'settle' }, t + 0.3);
  film.to(calc, { ry: -0.35, rx: 0.14, duration: 1.25, ease: 'nc' }, t + 0.3);
  film.to(calc, { ry: 0.3, rz: -0.06, duration: 1.2, ease: 'sine.inOut' }, t + 1.55);
  const cta = $('.cta', info);
  gsap.set($('.q2', cta), { yPercent: 120 });
  ptr.move(1500, 492, t + 0.9, 0.6);
  const c = t + 1.75;
  ptr.click(c);
  film.to($('.q1', cta), { yPercent: -120, duration: 0.28, ease: 'power2.in' }, c + 0.12);
  film.to($('.q2', cta), { yPercent: 0, duration: 0.45 }, c + 0.3);
  film.to(cta, { backgroundColor: '#14b8a6', borderColor: '#14b8a6', color: '#141414', duration: 0.3 }, c + 0.15);
  ptr.leave(c + 0.35);
  // Sold: it hops into Noor's hands and leaves its outline on the tile.
  const d = c + 0.85;
  const ghost = h(`<div class="ghost">${icon('calculator', 240, 0.8)}</div>`, $('.pic', one));
  gsap.set(ghost, { autoAlpha: 0 });
  film.to(ghost, { autoAlpha: 0.45, duration: 0.35, ease: 'none' }, d + 0.05);
  film.to(calc, { motionPath: { path: [{ x: cx, y: Y0 + 300 }, { x: 600, y: 170 }, { x: 384, y: 520 }], curviness: 1.2 }, duration: 0.8, ease: 'power2.inOut' }, d);
  film.to(calc, { s: 0.42, rx: -0.12, ry: 0.36 + Math.PI * 2, rz: 0.05, z: 1.0, duration: 0.8, ease: 'power2.inOut' }, d);
  film.to(bot, { armLx: -0.95, armRx: -0.95, foreL: -0.45, foreR: -0.45, duration: 0.45, ease: 'power2.out' }, d + 0.3);
  film.to(bot, { hx: 0.3, hy: 0.12, gx: 0, gy: 14, smile: 1, duration: 0.4 }, d + 0.55);
  film.to(bot, { air: 26, duration: 0.14, ease: 'power2.out' }, d + 0.82).to(bot, { air: 0, duration: 0.16, ease: 'power2.in' }, d + 0.96);
  film.to(calc, { y: 494, duration: 0.14, ease: 'power2.out' }, d + 0.82).to(calc, { y: 520, duration: 0.16, ease: 'power2.in' }, d + 0.96);
  Object.assign(ctx, { shop, item: one, info });
  film.stop(d + 1.5);
}
