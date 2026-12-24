import { gsap } from 'gsap';
import { svg, g, rect, circle, path, line, text, C, clamp } from '../lib/dom.js';
import { Car } from '../lib/car.js';
import { cast } from '../lib/person.js';
import { node, pop, icon } from '../lib/fx.js';
import { hills, cloud, tree, mosque, shop, lamp, handPhone } from '../lib/world.js';
import { shade } from '../lib/person.js';
import { GROUND } from './title.js';
import iSeat from 'lucide-static/icons/armchair.svg';

const DIST = 7165;
/** The shared ride: from F-10 Markaz past the Margalla Hills to the campus gate. */
export default function drive(deck) {
  deck.scene('drive', { enter: 0.45 }, (sc) => {
    const sky = sc.add(svg());
    const dawn = rect(0, 0, 1920, 1080, { fill: '#FBECCB' });
    const sun = circle(1290, 420, 170, { fill: '#FFF7E2' });
    sky.append(dawn, sun);
    const L = (f) => { const el = svg(); sc.add(el); const inner = g(); el.append(inner); return { el, inner, f }; };
    const far = L(0.05), mid = L(0.12), town = L(0.42), near = L(1);
    far.inner.append(hills(-100, 2700, 700, 260, 5, '#D5E3D3', 170));
    mid.inner.append(hills(-100, 3200, 780, 200, 12, '#B4D3C6', 160), mosque(1500, 716, 1.15, '#8FBDB2'));
    for (let i = 0; i < 9; i++) town.inner.append(cloud(260 + i * 610, 210 + (i % 3) * 46, 0.8 + (i % 2) * 0.35));
    for (let i = 0; i < 40; i++) town.inner.append(tree(-60 + i * 135 + ((i * 53) % 70), GROUND - 6, 0.95 + ((i * 7) % 5) * 0.13, i % 3 === 1 ? 'cypress' : 'round', ['#8CC0B0', '#7DB6A5', '#9BCBBB'][i % 3]));

    /* roadside, left to right */
    const n = near.inner;
    n.append(shop(-40, GROUND, 250, 420, { wall: '#F1CF88', awning: C.brick, floors: 2, seed: 2 }), shop(232, GROUND, 330, 330, { wall: '#EBC07A', awning: C.teal, seed: 5 }), shop(1560, GROUND, 420, 450, { wall: '#E9BA72', awning: C.brick, floors: 2, seed: 3 }), shop(2010, GROUND, 300, 340, { wall: '#F1CF88', awning: C.teal7, seed: 8 }),
      g({ transform: 'translate(396 560)' }, [rect(-112, -28, 224, 56, { fill: C.teal8 }), text(0, 12, 'F-10 Markaz', { 'text-anchor': 'middle', 'font-size': 33, 'font-weight': 600, style: `fill:${C.paper}` })]));
    for (const [x, k, kind] of [[660, 1.5, 'round'], [2460, 1.7, 'round'], [2640, 1.2, 'cypress'], [2900, 1.5, 'round'], [3180, 1.35, 'cypress'], [3290, 1.5, 'cypress'], [3720, 1.7, 'round'], [4550, 1.45, 'cypress'], [4680, 1.3, 'cypress'], [4990, 1.8, 'round'], [5400, 1.5, 'round'], [5760, 1.3, 'cypress'], [6020, 1.7, 'round'], [6330, 1.4, 'round'], [8560, 1.7, 'round'], [8800, 1.5, 'cypress']]) n.append(tree(x, GROUND, k, kind, ['#3E9384', '#2F8375'][x % 2]));
    for (const x of [1330, 2780, 3500, 4300, 5180, 5920, 6560]) n.append(lamp(x, GROUND, 1.35, '#8f8468'));
    // road sign
    n.append(rect(4030, GROUND - 330, 14, 330, { fill: '#6f6a5e' }), rect(4236, GROUND - 330, 14, 330, { fill: '#6f6a5e' }), rect(3930, GROUND - 470, 420, 170, { rx: 12, fill: C.teal7 }), rect(3940, GROUND - 460, 400, 150, { rx: 8, fill: 'none', stroke: C.paper, 'stroke-width': 4 }),
      text(3974, GROUND - 372, 'H-12', { 'font-size': 66, 'font-weight': 600, style: `fill:${C.paper}` }), text(4146, GROUND - 372, 'NUST', { 'font-size': 66, 'font-weight': 400, style: `fill:${C.paper}` }));
    // campus gate
    const GX = 7560, br = C.brick;
    n.append(rect(GX + 330, GROUND - 250, 700, 250, { fill: '#D9A083' }), ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => [0, 1].map((r) => rect(GX + 366 + i * 92, GROUND - 214 + r * 92, 50, 56, { fill: '#F2D9BF' }))), tree(GX + 230, GROUND, 1.6, 'round', '#2F8375'),
      rect(GX - 330, GROUND - 440, 96, 440, { fill: br }), rect(GX + 60, GROUND - 440, 96, 440, { fill: br }), rect(GX - 342, GROUND - 452, 120, 22, { fill: shade(br, -0.25) }), rect(GX + 48, GROUND - 452, 120, 22, { fill: shade(br, -0.25) }),
      rect(GX - 330, GROUND - 560, 486, 120, { fill: C.surface, stroke: C.ink, 'stroke-width': 6 }), text(GX - 87, GROUND - 478, 'NUST H-12', { 'text-anchor': 'middle', 'font-size': 68, 'font-weight': 600 }));
    const arm = g({}, [rect(-18, -16, 300, 24, { rx: 12, fill: C.surface, stroke: C.ink, 'stroke-width': 4 }), ...[0, 1, 2].map((i) => rect(40 + i * 86, -14, 42, 20, { fill: C.danger }))]);
    const armN = node(GX - 214, GROUND - 120, arm);
    n.append(rect(GX - 236, GROUND - 150, 44, 150, { fill: C.ink6 }), armN);

    /* road */
    const roadL = L(1);
    roadL.el.insertBefore(rect(0, GROUND, 1920, 150, { fill: '#57524A' }), roadL.inner);
    roadL.el.insertBefore(rect(0, GROUND - 6, 1920, 12, { fill: '#E6DCC4' }), roadL.inner);
    for (let i = 0; i < 80; i++) roadL.inner.append(rect(-100 + i * 200, GROUND + 92, 100, 9, { fill: '#C9BE9F' }));

    const act = sc.add(svg());
    const hania = cast.hania({ x: 1190, y: GROUND + 14, s: 1.3, face: -1, turn: 0.75, nx: 46, ny: -262, mouth: 0.6 });
    hania.nearProp.append(handPhone());
    const car = new Car({ color: C.teal });
    const ahmed = car.seat(cast.ahmed({ turn: 0.7, mouth: 0.7 }), 6);
    const other = car.seat(cast.bilal({ turn: 0.6, mouth: 0.5 }), -182);
    const rider = car.seat(cast.hania({ turn: 0.6, mouth: 0.9, op: 0 }), -112);
    Object.assign(car.st, { x: -520, y: GROUND + 62, s: 1.5 });
    const puffs = [0, 1, 2, 3, 4].map(() => circle(0, 0, 10, { fill: '#EADFC6', opacity: 0 }));
    /* seats label above the car */
    const seatIcons = [0, 1, 2].map((i) => icon(iSeat, 54, C.paper, 2, -78 + i * 78, -4));
    const seatBg = [0, 1, 2].map((i) => rect(-111 + i * 78, -37, 66, 66, { rx: 18, fill: i === 0 ? C.teal : '#3a3833' }));
    const seats = node(640, 408, g({}, [rect(-130, -56, 260, 104, { rx: 26, fill: C.ink }), path('M-16 47L0 70L16 47Z', { fill: C.ink }), ...seatBg, ...seatIcons]), { opacity: 0 });
    const price = node(812, 408, g({}, [rect(-30, -40, 200, 80, { fill: C.amber }), text(70, 15, 'PKR 250', { 'text-anchor': 'middle', 'font-size': 42, 'font-weight': 600 })]), { opacity: 0 });
    act.append(hania.el, ...puffs, car.el, seats, price);
    // foreground posts give speed
    const fore = L(1.7);
    for (let i = 0; i < 18; i++) fore.inner.append(g({ transform: `translate(${1900 + i * 820} 1096)` }, [path('M-120 0Q-90-74-44-52Q-20-110 22-70Q70-104 88-40Q120-40 130 0Z', { fill: C.teal8, opacity: 0.92 })]));

    const st = { d: 0, v: 0 };
    sc.frame((t, clock) => {
      for (const l of [far, mid, town, near, roadL, fore]) l.inner.setAttribute('transform', `translate(${(-st.d * l.f).toFixed(1)} 0)`);
      car.st.dist = (st.d + (car.st.x + 520)) / 1.5;
      car.draw();
      hania.st.op = hania.st.x < 860 ? 0 : 1;
      hania.draw(clock);
      [ahmed, other, rider].forEach((p) => p.draw(clock));
      puffs.forEach((p, i) => {
        const ph = ((st.d / 330 + i / 5) % 1 + 1) % 1;
        p.setAttribute('cx', car.st.x - 400 - ph * 210); p.setAttribute('cy', GROUND + 46 - ph * 26); p.setAttribute('r', 8 + ph * 22); p.setAttribute('opacity', (1 - ph) * 0.75 * clamp(st.v));
      });
      const bump = Math.sin(st.d / 47) * 1.5;
      seats.setAttribute('transform', `translate(${gsap.getProperty(seats, 'x')} ${gsap.getProperty(seats, 'y') + bump})`);
    });

    sc.seg({ id: 'drive', cap: 'Three seats, one car, PKR 250 each.', stamp: 'Mon 08:00', capAt: 0.5 }, (at, tl) => {
      // the street folds up like a pop-up book
      [[sky, 0], [far.el, 0.02], [mid.el, 0.08], [town.el, 0.16], [near.el, 0.24], [roadL.el, 0.1], [act, 0.2]].forEach(([el, d], i) => tl.fromTo(el, { y: i ? 1080 : 1080 }, { y: 0, duration: 0.85, ease: 'power3.out' }, at + d));
      tl.fromTo(fore.el, { opacity: 0 }, { opacity: 1, duration: 0.01 }, at + 1);
      // car pulls up
      tl.fromTo(car.st, { x: -520 }, { x: 820, duration: 1.6, ease: 'power2.out' }, at + 0.65);
      tl.fromTo(car.st, { tilt: 0 }, { tilt: 1.6, duration: 0.35, ease: 'power1.out' }, at + 1.6).to(car.st, { tilt: 0, duration: 0.5, ease: 'back.out(3)' }, at + 2.0);
      tl.to(hania.st, { fx: 90, fy: -390, fBend: -1, open: 0.4, brow: 0.8, duration: 0.35, ease: 'back.out(1.8)' }, at + 1.0);
      tl.to(hania.st, { fy: -360, fx: 110, duration: 0.14, repeat: 3, yoyo: true, ease: 'sine.inOut' }, at + 1.35);
      tl.to(hania.st, { fx: 34, fy: -170, fBend: 1, open: 0, nx: -10, ny: -180, duration: 0.3 }, at + 1.95);
      pop(tl, seats, at + 1.75);
      // she gets in
      tl.to(hania.st, { walk: 1, duration: 0.15 }, at + 2.05);
      tl.to(hania.st, { x: 840, dist: '+=270', duration: 0.85, ease: 'power1.inOut' }, at + 2.05);
      tl.to(rider.st, { op: 1, duration: 0.01 }, at + 2.84);
      tl.fromTo(rider.st, { y: 60 }, { y: 14, duration: 0.4, ease: 'back.out(1.8)' }, at + 2.82);
      tl.fromTo(car.st, { y: GROUND + 62 }, { y: GROUND + 72, duration: 0.12, repeat: 1, yoyo: true, ease: 'sine.inOut', immediateRender: false }, at + 2.85);
      tl.fromTo(seatBg[1], { attr: { fill: '#3a3833' } }, { attr: { fill: C.amber }, duration: 0.2 }, at + 2.95);
      pop(tl, price, at + 3.0);
      tl.to(price, { opacity: 0, y: 368, duration: 0.35 }, at + 4.4);
      // drive
      const go = at + 3.45, D = 5.5;
      tl.to(st, { v: 1, duration: 0.6 }, go);
      tl.fromTo(car.st, { tilt: 0 }, { tilt: -1.5, duration: 0.4, ease: 'sine.out', immediateRender: false }, go).to(car.st, { tilt: 0, duration: 0.8, ease: 'sine.inOut' }, go + 0.6);
      tl.fromTo(st, { d: 0 }, { d: DIST, duration: D, ease: 'power2.inOut' }, go);
      tl.to(dawn, { attr: { fill: '#DDEDE6' }, duration: 4, ease: 'none' }, go + 0.6);
      tl.to(sun, { attr: { cy: 300, cx: 1190 }, duration: D, ease: 'none' }, go);
      tl.to(rider.st, { lookX: 1, open: 0.35, duration: 0.4 }, go + 1.9).to(rider.st, { open: 0, duration: 0.3 }, go + 3);
      tl.to(ahmed.st, { mouth: 1, duration: 0.4 }, go + 2.1);
      tl.to(armN.inner, { rotation: -76, duration: 0.8, ease: 'power2.inOut' }, go + D - 1.7);
      tl.to(st, { v: 0, duration: 0.5 }, go + D - 0.9);
      tl.to(car.st, { tilt: 1, duration: 0.4 }, go + D - 0.8).to(car.st, { tilt: 0, duration: 0.4 }, go + D - 0.35);
      tl.to(seats, { opacity: 0, duration: 0.3 }, go + D - 0.7);
    });
    sc.out((at, tl) => {
      tl.set(sc.root, { transformOrigin: '900px 880px' }, at);
      tl.to(sc.root, { scale: 0.05, duration: 0.85, ease: 'power3.in' }, at);
      tl.to(sc.root, { opacity: 0, duration: 0.2, ease: 'none' }, at + 0.62);
    });
  });
}
