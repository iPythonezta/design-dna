// One entry of the index becomes the header of its page -> eight rides fold into one -> the row grows into the ride's page and
// its avatar becomes the driver -> the seat request travels as the teal dot -> the arrow of the route becomes the road.
import { $, $$, h, icon, box, typed, counter } from '../engine/dom.js';
import { stand, K } from '../engine/world.js';
import { SERVICES } from './shared.js';
import { ridge, tree, block, mosque, cloud } from '../engine/scenery.js';

const RIDES = [
  ['AK', 'Ahmed Khan', 'Islamabad F-10', 'NUST H-12', '8:00 AM', '250'],
  ['UA', 'Usman Ali', 'Rawalpindi Saddar', 'NUST H-12', '8:30 AM', '200'],
  ['HA', 'Hassan Ahmed', 'Islamabad G-11', 'NUST H-12', '9:00 AM', '180'],
  ['SK', 'Sara Khan', 'NUST H-12', 'Islamabad F-10', '5:30 PM', '250'],
  ['BR', 'Bilal Raza', 'NUST H-12', 'Lahore', '7:00 AM', '2,500'],
  ['AM', 'Ayesha Malik', 'Islamabad I-8', 'NUST H-12', '8:15 AM', '200'],
  ['ZA', 'Zain Ali', 'NUST H-12', 'Murree', '10:00 AM', '800'],
  ['HM', 'Hamza Malik', 'Rawalpindi Bahria Town', 'NUST H-12', '7:45 AM', '300'],
];
const PX = 700;
const PW = 1148;
export const ROAD = 634;

export default function ride(ctx) {
  const { film, S, ptr, cap, head, gsap, guides, svc, cells, heads } = ctx;
  const { bot, ak, car } = S;
  let t = film.scene('ride');

  /* ---------- step: search */
  ptr.enter(250, 210, t, 0.55);
  ptr.click(t + 0.58);
  t += 0.72;
  cells.slice(1).forEach((el, i) => film.to(el, { x: `+=${60 + (i % 4) * 14}`, y: `+=${26}`, autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, t + (i % 7) * 0.02));
  film.leave(heads, t, { y: 0, x: 50 });
  film.to(cells[0], { x: 72, y: 56, scale: 1.18, duration: 0.6, ease: 'cam' }, t);
  head.take(t + 0.62, SERVICES[0]);
  svc.until(t + 0.62);
  guides.to(t);
  cap.to(t + 0.15, { k: 'Monday, 7:20 AM', box: 'Class at nine.', line: 'No car.', at: 'bl' });
  film.to(bot, { x: 330, y: stand(676, 0.7), s: 0.7, ry: 0.36, hy: 0.45, hx: 0.06, gx: 20, wander: 0, duration: 0.95, ease: 'cam' }, t + 0.05);
  ptr.move(PX + 150, 176, t + 0.35, 0.55);

  const page = film.root('back', `
    <div class="find-ride" style="left:${PX}px;top:72px;width:${PW}px">
      <div style="width:290px"><p class="lab">From</p><div class="field f1"><span></span></div></div>
      <div style="width:290px"><p class="lab">Destination</p><div class="field f2"><span></span></div></div>
      <div style="width:170px"><p class="lab">Passengers</p><div class="field"><span>1</span></div></div>
      <div class="btn">${icon('search', 30)}Search rides</div>
    </div>
    <p class="t4 abs cnt" style="left:${PX}px;top:290px"></p><span class="sample abs" style="right:72px;top:282px">Sample data</span>
    <div class="rides" style="left:${PX}px;top:346px;width:${PW}px">${RIDES.map(([a, n, f, to, tm, p], i) => `<div class="rd" style="top:${i * 74}px"><i class="av">${a}</i><b>${n}</b><span class="rt"><em>${f}</em>${icon('arrow', 26, 2)}<em>${to}</em></span><span class="tm">${tm}</span><span class="pr">PKR ${p}</span></div>`).join('')}</div>`, '', t);
  film.rise($('.find-ride', page), t + 0.3, { y: 60, scale: 1 });
  const cnt = counter($('.cnt', page), 8, (v) => { const n = Math.round(v); return `${n} ride${n === 1 ? '' : 's'} available`; });
  film.rise($$('.cnt, .sample', page), t + 0.45, { y: 30, scale: 1 });
  const rows = $$('.rd', page);
  film.rise(rows, t + 0.5, { y: 70, scale: 1, stagger: 0.04 });
  const a = t + 1.25;
  const from = typed($('.f1 span', page), 'Islamabad F-10');
  const dest = typed($('.f2 span', page), 'NUST H-12');
  film.to(from, { n: from.length, duration: 0.45, ease: 'none' }, a);
  film.to(dest, { n: dest.length, duration: 0.35, ease: 'none' }, a + 0.55);
  ptr.move(PX + 480, 180, a + 0.3, 0.35);
  ptr.move(PX + 960, 188, a + 0.85, 0.45);
  ptr.click(a + 1.32);
  const b = a + 1.45;
  rows.slice(1).reverse().forEach((r, i) => {
    film.to(r, { y: -74 * (7 - i), autoAlpha: 0, duration: 0.42, ease: 'power2.inOut' }, b + i * 0.045);
  });
  film.to(cnt, { v: 1, duration: 0.6, ease: 'none' }, b);
  film.to(rows[0], { height: 132, duration: 0.55, ease: 'cam' }, b + 0.3);
  film.to($$('.av', rows[0]), { width: 92, height: 92, top: 18, fontSize: 34, duration: 0.55, ease: 'cam' }, b + 0.3);
  film.to($('b', rows[0]), { x: 48, y: 4, duration: 0.55, ease: 'cam' }, b + 0.3);
  const vb = h(`<span class="badge ok" style="left:330px;top:20px">${icon('check', 22, 3)}Verified student</span>`, rows[0]);
  film.rise(vb, b + 0.65, { y: 0, x: -20, scale: 1 });
  film.to($('.rt', rows[0]), { x: -176, y: 52, scale: 1.12, duration: 0.55, ease: 'cam' }, b + 0.3);
  film.to($$('.tm, .pr', rows[0]), { y: 28, duration: 0.55, ease: 'cam' }, b + 0.3);
  film.to(bot, { smile: 1, hz: 0.08, duration: 0.35 }, b + 0.6);
  film.stop(b + 1.5);

  /* ---------- step: ask for a seat */
  t = film.T;
  ptr.move(PX + 640, 420, t, 0.4);
  ptr.click(t + 0.42);
  t += 0.55;
  const CX = 640;
  const CW = 660;
  cap.to(t + 0.2, { k: 'RideShare', box: 'Request a seat.', line: 'The driver decides.' });
  film.leave($$('.find-ride, .cnt, .sample', page), t, { y: -40 });
  const list = $('.rides', page);
  film.to(list, { left: CX, top: 96, width: CW, duration: 0.8, ease: 'cam' }, t);
  film.to(rows[0], { height: 580, duration: 0.8, ease: 'cam' }, t);
  film.to($('.rt', rows[0]), { x: -308 + 36, y: 34, scale: 1.52, duration: 0.8, ease: 'cam' }, t);
  film.to($('b', rows[0]), { x: -76 + 36, y: 92, duration: 0.8, ease: 'cam' }, t);
  film.to(vb, { left: 218, top: 107, duration: 0.8, ease: 'cam' }, t);
  film.to($$('.tm, .pr', rows[0]), { autoAlpha: 0, duration: 0.2 }, t);
  const facts = h(`<div class="facts" style="visibility:hidden">${[['clock', 'Departure', '8:00 AM'], ['users', 'Available seats', '<span class="seats"><i></i><i></i><i class="t"></i></span><u>2</u> of 3'], ['wallet', 'Price', 'PKR 250'], ['pin', 'Pickup', 'F-10 Markaz']].map(([ic, l, v]) => `<div><p class="lab">${icon(ic, 24)}${l}</p><p class="v">${v}</p></div>`).join('')}</div>`, rows[0]);
  gsap.set(facts, { autoAlpha: 0 });
  film.to(facts, { autoAlpha: 1, duration: 0.3 }, t + 0.42);
  film.rise($$('div', facts), t + 0.45, { y: 40, scale: 1, stagger: 0.06 });
  const req = h('<div class="req"><span class="q1">Request seat</span><span class="q2">Waiting for the driver</span><span class="q3">Accepted</span></div>', rows[0]);
  gsap.set($$('.q2, .q3', req), { yPercent: 120 });
  film.rise(req, t + 0.65, { y: 40, scale: 1 });

  // The avatar leaves the card and turns out to be the driver's face.
  const av = $('.av', rows[0]);
  const faceY = (y, s) => y - 1.56 * s * K;
  const s0 = 92 / (0.9 * K);
  const start = { x: PX + 14 + 46, y: 346 + 18 + 46 };
  film.set(ak, { on: 1, s: s0, x: start.x, y: start.y + 1.56 * s0 * K, ry: 0, rx: 0, shadow: 0, text: 'AK', eyes: 0 }, t + 0.02);
  film.set(av, { autoAlpha: 0 }, t + 0.05);
  film.to(ak, { x: 1590, y: stand(676, 0.7), s: 0.7, ry: -0.36, rx: 0.05, hy: -0.3, duration: 1.0, ease: 'cam' }, t + 0.05);
  film.to(ak, { air: 80, duration: 0.5, ease: 'power2.out' }, t + 0.05).to(ak, { air: 0, duration: 0.5, ease: 'power2.in' }, t + 0.55);
  film.to(ak, { shadow: 1, duration: 0.3 }, t + 0.8);
  film.to(bot, { smile: 0, hz: 0, hy: 0.4, duration: 0.4 }, t + 0.2);

  const c = t + 1.5;
  const bx = CX + CW / 2;
  const by = 96 + 524;
  ptr.move(bx + 40, by + 6, c - 0.6, 0.5);
  ptr.click(c);
  const front = film.root('front', '<div class="dot"></div>', '', c - 0.1);
  const dot = $('.dot', front);
  gsap.set(dot, { x: bx + 40, y: by + 6, scale: 0 });
  film.to(dot, { scale: 1, duration: 0.2, ease: 'settle' }, c + 0.1);
  film.to($('.q1', req), { yPercent: -120, duration: 0.28, ease: 'power2.in' }, c + 0.12);
  film.to($('.q2', req), { yPercent: 0, duration: 0.45 }, c + 0.35);
  film.to(req, { backgroundColor: '#cdece6', color: '#0c6a62', borderColor: '#14b8a6', duration: 0.35 }, c + 0.2);
  ptr.leave(c + 0.3);
  const led = { x: 1580, y: stand(676, 0.7) - 0.3 * 0.7 * K };
  film.to(dot, { motionPath: { path: [{ x: bx + 40, y: by + 6 }, { x: 1330, y: 330 }, { x: led.x, y: led.y }], curviness: 1.3 }, duration: 0.85, ease: 'power2.inOut' }, c + 0.3);
  film.to(dot, { scale: 0.4, autoAlpha: 0, duration: 0.15 }, c + 1.1);
  film.to(ak, { hy: -0.5, hx: 0.1, duration: 0.3 }, c + 0.5).to(ak, { hy: -0.2, hx: 0.3, glow: 0.7, duration: 0.3 }, c + 1.1).to(ak, { glow: 0.22, duration: 0.5 }, c + 1.4);
  film.to(bot, { hy: 0.7, hx: 0, duration: 0.4 }, c + 0.5);
  const n1 = h(`<div class="toast" style="left:1376px;top:72px;width:472px"><i>${icon('bell', 30)}</i><p><b>New seat request</b><small>Noor Chaudhry asked for 1 seat</small></p></div>`, front);
  film.rise(n1, c + 1.2, { y: 40, scale: 0.9 });
  film.stop(c + 2.0);

  /* ---------- step: accepted */
  t = film.T;
  cap.to(t + 0.9, { k: 'RideShare', box: 'Accepted.', line: 'One seat fewer.' });
  film.to(ak, { hx: 0.34, hy: -0.3, duration: 0.18, ease: 'sine.inOut' }, t).to(ak, { hx: 0, duration: 0.18, ease: 'sine.inOut' }, t + 0.18).to(ak, { hx: 0.3, duration: 0.18, ease: 'sine.inOut' }, t + 0.36).to(ak, { hx: 0.02, duration: 0.25, ease: 'sine.inOut' }, t + 0.54);
  film.to(ak, { armL: 1.9, foreL: 0.2, duration: 0.4, ease: 'power2.out' }, t + 0.3);
  film.to(ak, { armL: 0, foreL: 0, duration: 0.5, ease: 'power2.inOut' }, t + 1.3);
  film.set(dot, { x: led.x - 50, y: led.y - 60, scale: 0.4 }, t + 0.45);
  film.to(dot, { autoAlpha: 1, scale: 1, duration: 0.2 }, t + 0.5);
  const seat = $('.seats .t', facts);
  const seatAt = { x: CX + 36 + 310 + 14 + 68 + 13, y: 96 + 312 };
  film.to(dot, { motionPath: { path: [{ x: led.x - 50, y: led.y - 60 }, { x: 1330, y: 250 }, seatAt], curviness: 1.3 }, duration: 0.8, ease: 'power2.inOut' }, t + 0.55);
  film.to(dot, { autoAlpha: 0, duration: 0.1 }, t + 1.32);
  film.to(seat, { backgroundColor: '#14b8a6', borderColor: '#141414', duration: 0.15 }, t + 1.3);
  film.to(seat, { scale: 1.5, duration: 0.15, ease: 'power2.out' }, t + 1.3).to(seat, { scale: 1, duration: 0.3 }, t + 1.45);
  const left = counter($('u', facts), 2);
  film.to(left, { v: 1, duration: 0.2, ease: 'none' }, t + 1.35);
  film.to($('.q2', req), { yPercent: -120, duration: 0.28, ease: 'power2.in' }, t + 1.3);
  film.to($('.q3', req), { yPercent: 0, duration: 0.45 }, t + 1.5);
  film.to(req, { backgroundColor: '#14b8a6', color: '#141414', duration: 0.3 }, t + 1.35);
  // The driver's notification flies over the card and becomes Noor's.
  const n1t = $('p', n1);
  const n2 = h('<p style="position:absolute;left:98px;top:20px"><b>Seat request accepted</b><small>Ahmed Khan accepted your request</small></p>', n1);
  gsap.set(n2, { autoAlpha: 0, y: 30 });
  film.to(n1t, { autoAlpha: 0, y: -30, duration: 0.25 }, t + 0.9);
  film.to(n2, { autoAlpha: 1, y: 0, duration: 0.4 }, t + 1.25);
  film.to(n1, { left: 72, top: 178, width: 500, duration: 0.8, ease: 'cam' }, t + 0.85);
  film.to(bot, { hy: 0.1, hx: -0.12, smile: 1, duration: 0.35 }, t + 1.3);
  film.to(bot, { y: stand(686, 0.6), s: 0.6, duration: 0.7, ease: 'cam' }, t + 0.85);
  film.to(bot, { air: 36, duration: 0.18, ease: 'power2.out' }, t + 1.75).to(bot, { air: 0, duration: 0.2, ease: 'power2.in' }, t + 1.93);
  film.stop(t + 2.5);

  /* ---------- step: the route becomes the road */
  t = film.T;
  const card = rows[0];
  film.to(n1, { autoAlpha: 0, y: -40, duration: 0.3, ease: 'power2.in' }, t);
  film.leave([vb, $('b', card), req], t, { y: -16 });
  film.to(card, { backgroundColor: 'rgba(247,245,241,0)', borderColor: 'rgba(210,205,194,0)', duration: 0.3 }, t);
  film.to($('.rt', card), { autoAlpha: 0, duration: 0.25 }, t + 0.05);
  cap.to(t + 0.35, { k: 'Monday, 8:00 AM', box: 'Same road,', line: 'one car.' });
  // The facts stay useful: they move to the lower right while everything else turns into the trip.
  film.to(facts, { x: 1260 - CX - 38, y: 756 - 96 - 172, duration: 0.85, ease: 'cam' }, t + 0.05);

  const scene = film.root('back', `<svg class="abs" width="1920" height="1080" style="overflow:hidden" fill="none">
      <circle class="sun" cx="1500" cy="196" r="74" fill="#f9e3b8" stroke="#2e2d2a" stroke-width="3"/>
      <g class="cl">${cloud(1130, 168, 0.85)}${cloud(1740, 250, 1.1)}${cloud(2380, 180, 0.9)}</g>
      <g transform="translate(0 600)"><g class="ly l0"><path d="${ridge(5, 2900, 190, 380, 210)}" fill="#cdece6" stroke="#2e2d2a" stroke-opacity=".45" stroke-width="3"/></g></g>
      <g transform="translate(0 600)"><g class="ly l1"><path d="${ridge(12, 3400, 80, 215, 190)}" fill="#a5dcd2" stroke="#2e2d2a" stroke-opacity=".6" stroke-width="3"/>${mosque(1180, 0.95)}</g></g>
      <g transform="translate(0 600)"><g class="ly l2">
        ${block(40, 190, 190, '#f7f5f1', { cols: 4, rows: 3, sign: 'F-10 MARKAZ' })}${block(236, 130, 240, '#efece6', { cols: 3, rows: 5 })}${tree(402, 0.95)}${tree(470, 0.72, '#8fd8cc')}
        ${tree(980, 0.8)}${tree(1060, 1)}${block(1130, 150, 170, '#f7f5f1')}${block(1286, 110, 230, '#e3dfd6', { cols: 2, rows: 5 })}${tree(1440, 0.9, '#8fd8cc')}
        ${tree(1900, 1)}${tree(1980, 0.75, '#8fd8cc')}${block(2050, 170, 150, '#efece6', { cols: 4, rows: 2 })}${tree(2280, 0.9)}${tree(2420, 1)}${tree(2510, 0.7, '#8fd8cc')}${tree(2700, 0.95)}${tree(2790, 0.8, '#8fd8cc')}
        ${block(3480, 320, 190, '#f7f5f1', { cols: 7, rows: 3, sign: 'NUST' })}${block(3806, 180, 240, '#efece6', { cols: 4, rows: 5 })}${tree(3420, 1)}${tree(4040, 0.95)}
      </g></g>
      <g class="road"><path class="band" d="M-60 ${ROAD}H1980" stroke="#2e2d2a" stroke-width="74"/><path class="dash" d="M-160 ${ROAD}H5400" stroke="#f7f5f1" stroke-width="5" stroke-dasharray="70 60"/></g>
      <path class="route" d="M0 ${ROAD}H1920" stroke="#141414" stroke-width="5"/>
      <g transform="translate(0 600)"><g class="ly gate"><path d="M0 0V-300H40V0ZM470 0V-300H510V0Z" fill="#f7f5f1" stroke="#2e2d2a" stroke-width="3"/><path d="M-20 -300H530V-232H-20Z" fill="#141414"/><text x="255" y="-252" text-anchor="middle" fill="#f7f5f1" font-family="IBM Plex Mono" font-weight="500" font-size="38" letter-spacing="2">NUST H-12</text></g></g>
    </svg>`, '', t);

  // Arrow -> line across the stage -> road.
  const arrow = $('.route', scene);
  gsap.set(arrow, { attr: { d: 'M1010 158H1050' } });
  film.to(arrow, { attr: { d: `M0 ${ROAD}H1920` }, duration: 0.7, ease: 'cam' }, t + 0.1);
  const road = $('.road', scene);
  gsap.set(road, { scaleY: 0, transformOrigin: '50% 50%' });
  film.to(road, { scaleY: 1, duration: 0.45, ease: 'settle' }, t + 0.72);
  film.to(arrow, { opacity: 0, duration: 0.2 }, t + 0.95);
  const layers = $$('.ly', scene);
  gsap.set(layers, { scaleY: 0, transformOrigin: '50% 100%' });
  layers.slice(0, 3).forEach((l, i) => film.to(l, { scaleY: 1, duration: 0.7, ease: 'settle' }, t + 0.85 + i * 0.12));
  gsap.set($('.sun', scene), { attr: { cy: 560 }, autoAlpha: 0 });
  film.set($('.sun', scene), { autoAlpha: 1 }, t + 1.15);
  film.to($('.sun', scene), { attr: { cy: 190 }, duration: 1.0, ease: 'nc' }, t + 1.15);
  gsap.set($('.cl', scene), { x: 500, autoAlpha: 0 });
  film.to($('.cl', scene), { x: 0, autoAlpha: 1, duration: 1.0 }, t + 1.0);

  // The driver goes for the car and comes back with it.
  film.to(ak, { ry: 0.9, hy: 0.2, hx: 0, gait: 0.7, duration: 0.25 }, t);
  film.to(ak, { stride: 11, x: 2120, y: stand(610, 0.6), s: 0.6, duration: 0.8, ease: 'power1.in' }, t + 0.1);
  const CY = 652;
  film.set(car, { on: 1, x: -560, y: CY, s: 0.92, ry: -0.26, roll: 0 }, t + 0.9);
  film.set(ak, { seat: 1, seatNo: 0, gait: 0, stride: 0, ry: 0, hy: -0.35, x: 0 }, t + 0.92);
  film.to(car, { x: 700, roll: 1260 / (0.44 * 0.92 * K), duration: 1.15, ease: 'power2.out' }, t + 0.95);
  film.to(bot, { x: 1190, y: stand(612, 0.6), s: 0.6, ry: -0.3, hy: -0.3, hx: 0.05, smile: 0, duration: 0.9, ease: 'cam' }, t + 0.1);
  film.to(bot, { gait: 0.6, stride: 12, duration: 0.8, ease: 'none' }, t + 0.1).to(bot, { gait: 0, duration: 0.15 }, t + 0.9);
  // Noor hops in behind the driver.
  const j = t + 2.1;
  film.set(bot, { seatNo: 2 }, j - 0.05);
  film.to(bot, { hy: 0.1, armL: 0.9, armR: 0.9, smile: 1, duration: 0.25 }, j - 0.1);
  film.to(bot, { seat: 1, duration: 0.6, ease: 'power1.inOut' }, j);
  film.to(bot, { air: 260, duration: 0.3, ease: 'power2.out' }, j).to(bot, { air: 0, duration: 0.3, ease: 'power2.in' }, j + 0.3);
  film.to(bot, { armL: 0, armR: 0, hy: -0.3, shadow: 0, duration: 0.3 }, j + 0.35);
  film.to(car, { y: CY + 9, duration: 0.09, ease: 'power2.out' }, j + 0.56).to(car, { y: CY, duration: 0.25, ease: 'settle' }, j + 0.65);
  // Drive: the pages of the book slide past at different speeds.
  const g = j + 0.85;
  const D = 2.7;
  const far = 2900;
  const move = (el, f) => film.to(el, { x: -far * f, duration: D, ease: 'power2.inOut' }, g);
  move($('.l0', scene), 0.13); move($('.l1', scene), 0.3); move($('.l2', scene), 1); move($('.dash', scene), 1); move($('.cl', scene), 0.2);
  film.set($('.gate', scene), { scaleY: 1 }, g);
  gsap.set($('.gate', scene), { x: 1240 + far });
  film.to($('.gate', scene), { x: 1240, duration: D, ease: 'power2.inOut' }, g);
  film.to(car, { roll: `+=${far / (0.44 * 0.92 * K)}`, duration: D, ease: 'power2.inOut' }, g);
  film.to(car, { x: 640, duration: 0.8, ease: 'power2.inOut' }, g).to(car, { x: 700, duration: 1.2, ease: 'power2.inOut' }, g + 1.4);
  film.to([bot, ak], { hz: 0.09, duration: 0.5 }, g + 0.1).to([bot, ak], { hz: 0, duration: 0.7 }, g + 1.8);
  film.to(bot, { hy: -0.75, duration: 0.5 }, g + 0.8).to(bot, { hy: 0.15, duration: 0.6 }, g + 1.9);
  Object.assign(ctx, { book: scene, facts, ridePage: page, rideFront: front });
  film.stop(g + D + 0.35);
}
