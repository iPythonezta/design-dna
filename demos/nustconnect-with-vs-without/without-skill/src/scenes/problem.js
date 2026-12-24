import { svg, g, rect, circle, path, line, text, curve, clamp, smooth, lerp, rng, C } from '../lib/dom.js';
import { cast } from '../lib/person.js';
import { hills, cloud, tree, mosque, shop, lamp, handPhone } from '../lib/world.js';
import { node, pop, unpop, icon, wire } from '../lib/fx.js';
import { measure, robotIn } from '../lib/shared.js';
import { GROUND } from './title.js';
import iUser from 'lucide-static/icons/user-check.svg';
import iDash from 'lucide-static/icons/layout-dashboard.svg';
import iCar from 'lucide-static/icons/car.svg';
import iBag from 'lucide-static/icons/shopping-bag.svg';
import iStar from 'lucide-static/icons/star.svg';
import iLost from 'lucide-static/icons/package-search.svg';
import iHelp from 'lucide-static/icons/message-circle-question-mark.svg';
import iMap from 'lucide-static/icons/map.svg';
import iShield from 'lucide-static/icons/shield.svg';

export const MODULES = [
  ['auth', iUser, ['Accounts']], ['dashboard', iDash, ['Dashboard', 'and search']], ['rideshare', iCar, ['Rides', 'and trips']],
  ['marketplace', iBag, ['Marketplace']], ['reviews', iStar, ['Reviews']], ['lostfound', iLost, ['Lost', 'and found']],
  ['support', iHelp, ['Help and', 'complaints']], ['campus', iMap, ['Map', 'and bills']], ['admin', iShield, ['Moderation']],
];

/* ------------------------------------------------------------------ the chat on the big phone */
function chat() {
  const PW = 500, PH = 846, X0 = -PW / 2, Y0 = -PH / 2;
  const el = g();
  const id = 'chat-clip';
  el.append(
    rect(X0 - 14, Y0 - 14, PW + 28, PH + 28, { rx: 62, fill: C.ink }),
    rect(X0, Y0, PW, PH, { rx: 48, fill: '#EDE5D6' }),
  );
  const defs = g({ html: `<clipPath id="${id}"><rect x="${X0}" y="${Y0 + 104}" width="${PW}" height="${PH - 104}" rx="0"/></clipPath><clipPath id="${id}2"><rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" rx="48"/></clipPath>` });
  const list = g();
  const win = g({ 'clip-path': `url(#${id})` }, g({ 'clip-path': `url(#${id}2)` }, list));
  const pill = g({ transform: `translate(${X0 + PW - 86} ${Y0 + 56})` }, [rect(-58, -25, 116, 50, { rx: 25, fill: C.amber })]);
  const pillText = text(0, 11, '0', { 'text-anchor': 'middle', 'font-size': 31, 'font-weight': 600, style: `fill:${C.ink}` });
  pill.append(pillText);
  el.append(defs, win,
    path(`M${X0} ${Y0 + 104}V${Y0 + 48}Q${X0} ${Y0} ${X0 + 48} ${Y0}H${X0 + PW - 48}Q${X0 + PW} ${Y0} ${X0 + PW} ${Y0 + 48}V${Y0 + 104}Z`, { fill: C.teal8 }),
    rect(X0 + 26, Y0 + 30, 52, 52, { rx: 15, fill: C.sand }),
    text(X0 + 96, Y0 + 66, 'Class group', { 'font-size': 33, 'font-weight': 600, style: `fill:${C.paper}` }), pill);
  return { el, list, pillText, bottom: Y0 + PH - 26, X0, PW, top: Y0 + 104 };
}
const SAY = ['Is the quiz moved?', 'Timetable changed again', 'Which room??', 'Selling a calculator', 'Who has the slides?', 'Lost my ID near Concordia', 'Good morning', 'Need 2 more for our FYP', 'Projector in 204 is broken', 'Who is going to Murree?', 'Same question', 'Forwarded many times', 'Mess menu please', 'Is attendance counted?', 'Happy birthday Ali!', 'Anyone at the library?'];
const AV = [C.teal, C.amber, C.brick, C.ink6, C.teal7, C.brickL];

/* ------------------------------------------------------------------ the tangled thread */
class Knot {
  constructor(points, lineFrom, lineTo) {
    const guide = path(curve(points, false, 1), { fill: 'none' });
    const len = guide.getTotalLength(), N = 1150;
    this.k = Array.from({ length: N }, (_, i) => {
      const u = i / (N - 1), p = guide.getPointAtLength(u * len);
      // curls come in bursts, like a real tangled cable
      const env = Math.max(0, Math.min(1, u * 14, (0.91 - u) * 16)) * Math.max(0, Math.sin(u * 40 + 0.6)) ** 1.4, a = u * 2 * Math.PI * 74;
      return [p.x + Math.cos(a) * 47 * env, p.y + Math.sin(a) * 47 * env];
    });
    this.from = lineFrom;
    this.to = lineTo;
    this.st = { p: 0, w: 0, tight: 0, a: 0, endX: lineTo[0], endY: lineTo[1] };
    const at = { fill: 'none', stroke: C.ink, 'stroke-width': 6.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    this.back = path('', at);
    this.front = path('', at);
    this.tip = path('', { ...at, stroke: C.teal, 'stroke-width': 10 });
  }
  at(i) {
    const { w, tight, endX, endY } = this.st, n = this.k.length, u = i / (n - 1), s = 0.55;
    const q = smooth(clamp((w * (1 + s) - (1 - u)) / s));
    let [x, y] = this.k[i];
    x = 960 + (x - 960) * (1 - 0.12 * tight); y = 560 + (y - 560) * (1 - 0.12 * tight);
    return [lerp(x, lerp(this.from[0], endX, u), q), lerp(y, lerp(this.from[1], endY, u), q)];
  }
  draw() {
    const n = this.k.length, last = Math.floor(this.st.p * (n - 1)), first = Math.floor(this.st.a * (n - 1));
    let b = '', f = '', t = '', pb = false, pf = false;
    for (let i = first; i <= last; i++) {
      const [x, y] = this.at(i), s = `${x.toFixed(1)} ${y.toFixed(1)}`;
      const kx = this.k[i][0], ky = this.k[i][1];
      const isFront = kx > 800 && kx < 1060 && ky > 560 && ky < 850 && Math.floor((i / n) * 13) % 2 === 0;
      if (i >= n - 70) { t += (t ? 'L' : 'M') + s; if (pb) b += `L${s}`; pb = false; pf = false; continue; }
      if (isFront) { if (pb) b += `L${s}`; f += (pf ? 'L' : 'M') + s; pf = true; pb = false; } else { if (pf) f += `L${s}`; b += (pb ? 'L' : 'M') + s; pb = true; pf = false; }
    }
    this.back.setAttribute('d', b);
    this.front.setAttribute('d', f);
    this.tip.setAttribute('d', t);
    this.head = last > 0 ? this.at(last) : null;
  }
}

/* ------------------------------------------------------------------ the scattered windows */
function win(title, kind) {
  const w = 330, hh = 218, x = -w / 2, y = -hh / 2;
  const L = (yy, ww, c = C.tint) => rect(x + 24, y + yy, ww, 15, { fill: c });
  const el = g({}, [rect(x, y, w, hh, { fill: C.surface, stroke: C.ink, 'stroke-width': 5 }), rect(x, y, w, 50, { fill: C.ink }), text(x + 18, y + 34, title, { 'font-size': 25, 'font-weight': 500, style: `fill:${C.paper}` })]);
  if (kind === 'chat') el.append(rect(x + 22, y + 70, 180, 32, { rx: 10, fill: C.tint }), rect(x + 110, y + 112, 196, 32, { rx: 10, fill: C.teal }), rect(x + 22, y + 154, 140, 32, { rx: 10, fill: C.tint }));
  if (kind === 'sell') [0, 1, 2].forEach((i) => el.append(rect(x + 24 + i * 98, y + 72, 84, 74, { fill: [C.tealL, C.amberL, C.dangerL][i] }), rect(x + 24 + i * 98, y + 158, 58, 13, { fill: C.stone })));
  if (kind === 'board') [[24, 74, 118, 96, C.amberL, -4], [156, 82, 70, 104, C.tealL, 5], [240, 72, 72, 72, C.dangerL, -3]].forEach(([a, b, c, d, f, r]) => el.append(g({ transform: `rotate(${r} ${x + a + c / 2} ${y + b})` }, [rect(x + a, y + b, c, d, { fill: f }), circle(x + a + c / 2, y + b + 9, 6, { fill: C.danger })])));
  if (kind === 'form') el.append(L(74, 150, C.stone), L(104, 270), L(130, 270), L(156, 200), path(`M${x + 236} ${y + 196}l46-52 14 12-46 52-20 6Z`, { fill: C.ink6 }));
  if (kind === 'lost') el.append(rect(x + 28, y + 72, 88, 118, { rx: 10, fill: C.ink6 }), rect(x + 40, y + 84, 64, 26, { fill: C.tealL }), ...[0, 1, 2].flatMap((a) => [0, 1, 2].map((b) => rect(x + 41 + a * 23, y + 122 + b * 20, 16, 12, { rx: 3, fill: C.stone }))), text(x + 200, y + 168, '?', { 'font-size': 120, 'font-weight': 500, 'text-anchor': 'middle', style: `fill:${C.amber}` }));
  if (kind === 'list') el.append(...[0, 1, 2, 3].flatMap((i) => [circle(x + 34, y + 80 + i * 32, 8, { fill: C.amber }), L(72 + i * 32, 190 - i * 28).cloneNode()]));
  if (kind === 'list') el.querySelectorAll('rect[height="15"]').forEach((r) => r.setAttribute('x', x + 54));
  return el;
}

export default function problem(deck) {
  deck.scene('problem', { bg: '#FBECCB' }, (sc) => {
    /* --- set: F-10 in the morning --- */
    const far = sc.add(svg());
    far.append(circle(1010, 420, 190, { fill: '#FFF7E2' }), hills(-100, 2100, 720, 230, 5, '#D5E3D3'), hills(-100, 2100, 780, 190, 12, '#B4D3C6'), mosque(1016, 720, 0.8, '#93BFB3'), cloud(220, 260, 1.1), cloud(1720, 210, 0.9));
    const near = sc.add(svg());
    near.append(shop(-40, GROUND, 250, 420, { wall: '#F1CF88', awning: C.brick, floors: 2, seed: 2 }), shop(232, GROUND, 330, 330, { wall: '#EBC07A', awning: C.teal, floors: 1, seed: 5 }), shop(1240, GROUND, 300, 360, { wall: '#F1CF88', awning: C.teal7, floors: 1, seed: 8 }), shop(1562, GROUND, 420, 450, { wall: '#E9BA72', awning: C.brick, floors: 2, seed: 3 }), tree(660, GROUND, 1.5, 'round', '#3E9384'), lamp(1150, GROUND, 1.35, '#9c8a63'));
    const sign = g({ transform: 'translate(396 560)' }, [rect(-112, -28, 224, 56, { fill: C.teal8 }), text(0, 12, 'F-10 Markaz', { 'text-anchor': 'middle', 'font-size': 33, 'font-weight': 600, style: `fill:${C.paper}` })]);
    near.append(sign);
    const plain = sc.add(svg());
    const paper = rect(0, 0, 1920, 1080, { fill: C.paper, opacity: 0 });
    plain.append(paper);
    const floor = sc.add(svg());
    floor.append(rect(0, GROUND, 1920, 150, { fill: '#E9D3A2' }), rect(0, GROUND - 4, 1920, 8, { fill: C.ink }));

    /* --- thread, windows, people --- */
    const stage = sc.add(svg());
    const knot = new Knot(
      [[1012, 640], [1180, 470], [1340, 300], [1690, 330], [1500, 560], [1680, 770], [1270, 700], [1080, 260], [640, 250], [250, 320], [470, 520], [230, 760], [620, 790], [820, 420], [1150, 330], [1480, 480], [1330, 860], [820, 700], [560, 380], [300, 540], [700, 600], [1090, 850], [1560, 640], [1240, 440], [760, 470], [520, 640], [840, 840], [1220, 560], [1040, 380], [700, 520], [880, 760], [1300, 720], [1460, 540], [1180, 500], [1120, 640]],
      [-40, 610], [1622, 610],
    );
    const W6 = [['Class group', 'chat', 300, 330, 2], ['Buy and sell page', 'sell', 690, 262, 3], ['Notice board', 'board', 1290, 270, 1], ['Hostel group', 'list', 1640, 380, 7], ['Lost item posts', 'lost', 1600, 760, 5], ['Complaint register', 'form', 316, 760, 6]];
    const wins = W6.map(([t, k, x, y]) => node(x, y, win(t, k)));
    const hania = cast.hania({ x: -160, y: GROUND, s: 1.3, walk: 1, dist: 0, turn: 0.7 });
    const hp = handPhone();
    hania.nearProp.append(hp);
    const big = chat();
    const bigN = node(1440, 1700, big.el);
    stage.append(knot.back, ...wins, hania.el, knot.front, knot.tip, bigN);

    /* tags that name the four problems */
    const TAGS = [['Scattered', 'Every need lives in another group', 330, 560], ['Unverified', 'Nobody knows who is selling', 330, 860], ['Costly', 'Half-empty cars, full-price kits', 1590, 560], ['Unheard', 'Complaints that get no reply', 1590, 860]];
    const tags = TAGS.map(([a, b, x, y], i) => {
      const w = Math.max(measure(b, '400 31px "Schibsted Grotesk"') + 64, 470);
      const card = g({ transform: 'translate(0 300)' }, [line(-w * 0.32, -300, -w * 0.32, -66, { stroke: C.ink, 'stroke-width': 4 }), line(w * 0.32, -300, w * 0.32, -66, { stroke: C.ink, 'stroke-width': 4 }), rect(-w / 2, -68, w, 146, { fill: C.ink }), circle(-w * 0.32, -56, 6, { fill: C.paper }), circle(w * 0.32, -56, 6, { fill: C.paper }),
        text(0, 6, a, { 'text-anchor': 'middle', 'font-size': 58, 'font-weight': 600, style: `fill:${C.amber}` }), text(0, 52, b, { 'text-anchor': 'middle', 'font-size': 31, style: `fill:${C.paper}` })]);
      return node(x, y - 300, card, { opacity: 0, 'data-i': i });
    });
    stage.append(...tags);

    /* nine tiles */
    const tiles = MODULES.map(([, ic, lab], i) => {
      const t = node(142 + i * 168, 610, [rect(-60, -60, 120, 120, { rx: 34, fill: C.ink }), icon(ic, 62, C.teal2, 1.7)], { opacity: 0 });
      const l = g({ transform: `translate(${142 + i * 168} 712)`, opacity: 0 }, lab.map((s, j) => text(0, j * 32, s, { 'text-anchor': 'middle', 'font-size': 27, 'font-weight': 500 })));
      return { t, l };
    });
    tiles.forEach((o) => stage.append(o.t, o.l));
    const robot = robotIn(sc, { sx: 960, sy: 1700, px: 178, ry: 0, hy: 0, hx: 0.02, hz: 0, op: 0 });

    sc.frame((t, clock) => {
      knot.draw();
      hania.draw(clock);
    });

    /* ---------------------------------------------------------------- 1. the class group */
    let sentAt = 0;
    sc.seg({ id: 'chat', cap: 'Monday morning. Hania asks the class group for a ride.', stamp: 'Mon 07:20', capAt: 0.7 }, (at, tl) => {
      tl.fromTo(sc.root, { x: 1920 }, { x: 0, duration: 1.25, ease: 'power3.inOut' }, at);
      tl.fromTo(far, { x: 380 }, { x: 0, duration: 1.7, ease: 'power3.out' }, at);
      tl.fromTo(hania.st, { x: 40, dist: 0 }, { x: 640, dist: 600 / 1.3, duration: 2.5, ease: 'power1.out' }, at + 0.2);
      tl.to(hania.st, { walk: 0, duration: 0.35, ease: 'power2.out' }, at + 2.35);
      tl.to(hania.st, { nx: 46, ny: -268, tilt: 5, lookX: 0.7, lookY: 0.8, turn: 0.75, duration: 0.6, ease: 'power2.out' }, at + 2.3);
      tl.fromTo(bigN, { y: 1750 }, { y: 588, duration: 0.95, ease: 'power3.out' }, at + 2.5);

      // messages
      const { list, bottom, X0, PW } = big;
      let y = 0;
      const F = '400 32px "Schibsted Grotesk"';
      const bubble = (str, mine, when, quick) => {
        const w = measure(str, F) + 44, bx = mine ? X0 + PW - 24 - w : X0 + 78, hh = 62;
        const el = g({}, [rect(0, 0, w, hh, { rx: 18, fill: mine ? C.teal : C.surface }), text(22, 42, str, { 'font-size': 32, style: `fill:${mine ? C.ink : C.text}` })]);
        const o = node(mine ? bx + w : bx, bottom + y + hh, g({ transform: `translate(${mine ? -w : 0} ${-hh})` }, el));
        if (!mine) o.append(rect(-54, -44, 42, 42, { rx: 12, fill: AV[Math.floor(y / 76) % AV.length] }));
        list.append(o);
        y += hh + 14;
        if (when === null) return o;
        tl.fromTo(o.inner, { scale: 0.3, svgOrigin: '0 0' }, { scale: 1, svgOrigin: '0 0', duration: quick ? 0.16 : 0.34, ease: quick ? 'power2.out' : 'back.out(1.6)' }, when);
        tl.fromTo(o, { opacity: 0 }, { opacity: 1, duration: 0.05 }, when);
        tl.to(list, { y: -y, duration: quick ? 0.16 : 0.3, ease: 'power2.out' }, when);
        return o;
      };
      ['Good morning', 'Is the 9 am class on?', 'Yes'].forEach((s) => bubble(s, false, null));
      tl.set(list, { y: -y }, at);
      let when = at + 3.55;
      sentAt = when;
      bubble('Anyone driving F-10 to H-12?', true, when, false);
      tl.to(hania.st, { mouth: 0.9, brow: 0.6, duration: 0.3 }, when);
      when += 1.0;
      let gap = 0.5;
      for (let i = 0; i < 30; i++) {
        bubble(SAY[i % SAY.length], false, when, gap < 0.22);
        when += gap;
        gap = Math.max(gap * 0.8, 0.075);
      }
      const n = { v: 0 };
      tl.fromTo(n, { v: 0 }, { v: 148, duration: when - (sentAt + 1), ease: 'power2.in' }, sentAt + 1);
      let last = '';
      sc.frame(() => { const v = String(Math.round(n.v)); if (v !== last) { last = v; big.pillText.textContent = v === '0' ? 'new' : `+${v}`; } });
      tl.to(hania.st, { mouth: -0.6, brow: -0.9, open: 0, lookY: 0.4, duration: 0.6 }, sentAt + 2.4);
      tl.to(hania.st, { tilt: 10, nod: 0.6, duration: 0.5, ease: 'power2.inOut' }, when - 0.5);
      // where her message went
      const note = node(1140, 214, [path('M0 34V-24M-20-4L0-26L20-4', { fill: 'none', stroke: C.ink, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), text(-34, 12, 'her question,', { 'text-anchor': 'end', 'font-size': 33, 'font-weight': 500 }), text(-34, 52, '148 messages up', { 'text-anchor': 'end', 'font-size': 33, 'font-weight': 500 })], { opacity: 0 });
      sc.note = note;
      stage.append(note);
      tl.fromTo(note, { opacity: 0, y: 270 }, { opacity: 1, y: 214, duration: 0.5, ease: 'power3.out' }, when - 0.1);
    });

    /* ---------------------------------------------------------------- 2. every need, another place */
    sc.seg({ id: 'tangle', cap: 'So she tries the next place. And the next.' }, (at, tl) => {
      tl.to(sc.note, { opacity: 0, duration: 0.25 }, at);
      tl.to(bigN, { x: 300, y: 330, duration: 0.95, ease: 'power3.inOut' }, at);
      tl.to(bigN.inner, { scale: 0.26, svgOrigin: '0 0', duration: 0.95, ease: 'power3.inOut' }, at);
      tl.to(bigN, { opacity: 0, duration: 0.15 }, at + 0.85);
      pop(tl, wins[0], at + 0.8, { from: 0.6, dur: 0.35 });
      tl.to([far, near], { opacity: 0, duration: 0.8 }, at + 0.1);
      tl.to(paper, { opacity: 1, duration: 0.8 }, at + 0.1);
      tl.to(floor.firstChild, { attr: { fill: C.tint }, duration: 0.8 }, at + 0.1);
      tl.to(hania.st, { walk: 1, duration: 0.2 }, at + 0.1).to(hania.st, { walk: 0, duration: 0.3 }, at + 1.15);
      tl.to(hania.st, { x: 930, dist: '+=223', duration: 1.25, ease: 'power1.inOut' }, at + 0.1);
      tl.to(hania.st, { tilt: 0, nod: 0, lookX: 0.8, lookY: -0.6, duration: 0.4 }, at + 0.9);
      const t0 = at + 1.1, D = 3.9;
      tl.fromTo(knot.st, { p: 0 }, { p: 1, duration: D, ease: 'power1.in' }, t0);
      [[2, 0.2], [3, 0.32], [4, 0.44], [1, 0.6], [5, 0.7]].forEach(([i, k]) => pop(tl, wins[i], t0 + D * k - 0.1, { from: 0.4, dur: 0.42 }));
      // her eyes chase the thread
      tl.to(hania.st, { lookX: 1, lookY: -0.2, turn: 0.9, duration: 0.5 }, t0 + 0.9);
      tl.to(hania.st, { lookX: 0.8, lookY: 0.8, duration: 0.4 }, t0 + 1.7);
      tl.to(hania.st, { turn: -0.7, lookX: -1, lookY: -0.6, duration: 0.45 }, t0 + 2.3);
      tl.to(hania.st, { lookY: 0.6, duration: 0.35 }, t0 + 2.9);
      tl.to(hania.st, { turn: 0.1, lookX: 0, lookY: 0, eye: 1.15, mouth: -0.9, brow: -1, duration: 0.4 }, t0 + 3.4);
      tl.to(hania.st, { nx: -20, ny: -190, duration: 0.5 }, t0 + 3.2);
    });

    /* ---------------------------------------------------------------- 3. four problems */
    sc.seg({ id: 'four', cap: 'Four problems, and one cause: nothing is connected.' }, (at, tl) => {
      tl.to(knot.st, { tight: 1, duration: 0.7, ease: 'power3.inOut' }, at);
      tl.to(wins, { opacity: 0.16, duration: 0.5 }, at);
      tl.to([knot.back, knot.front], { opacity: 0.22, duration: 0.5 }, at);
      tl.to(hania.st, { nx: -44, ny: -374, nBend: -1, fx: 60, fy: -376, fBend: 1, open: 0.35, tilt: -4, duration: 0.6, ease: 'back.out(1.5)' }, at + 0.1);
      tags.forEach((n, i) => {
        const t0 = at + 0.45 + i * 0.42;
        tl.set(n, { opacity: 1 }, t0);
        tl.fromTo(n.inner, { y: -900, rotation: i % 2 ? 9 : -9, svgOrigin: '0 0' }, { y: 0, rotation: 0, svgOrigin: '0 0', duration: 1.15, ease: 'elastic.out(1, 0.62)' }, t0);
      });
    });

    /* ---------------------------------------------------------------- 4. pull the thread */
    sc.seg({ id: 'pull', cap: 'NUSTConnect pulls it all onto one line, behind one login.', stamp: '' }, (at, tl) => {
      tags.forEach((n, i) => tl.to(n.inner, { y: -1000, duration: 0.5, ease: 'power2.in' }, at + i * 0.05));
      tl.to([knot.back, knot.front], { opacity: 1, duration: 0.4 }, at + 0.1);
      tl.to(wins, { opacity: 1, duration: 0.3 }, at + 0.1);
      // she turns to the loose end, grabs it and walks backwards with it
      tl.to(hania.st, { nBend: 1, open: 0, mouth: 0.2, brow: 0.4, tilt: 0, turn: 0.8, lookX: 0.8, lookY: 0.2, nx: 120, ny: -246, fx: 132, fy: -250, duration: 0.55, ease: 'power2.inOut' }, at + 0.25);
      tl.to(hp, { opacity: 0, duration: 0.2 }, at + 0.25);
      tl.set(hania.st, { face: -1 }, at + 0.95);
      tl.fromTo(hania.st, { nx: 40, fx: 60 }, { nx: 106, ny: -246, fx: 128, fy: -250, duration: 0.3, immediateRender: false }, at + 0.95);
      tl.set(hania.st, { x: 1120 }, at + 0.95);
      tl.to(hania.st, { lean: -9, walk: 0.9, eye: 0.6, mouth: 0.1, duration: 0.35 }, at + 1.1);
      tl.fromTo(hania.st, { x: 1120, dist: 1000 }, { x: 1768, dist: 1000 - 648 / 1.3, duration: 2.3, ease: 'power2.inOut', immediateRender: false }, at + 1.15);
      tl.fromTo(knot.st, { w: 0 }, { w: 1, duration: 2.3, ease: 'power2.inOut' }, at + 1.15);
      tl.to(knot.st, { tight: 0, duration: 0.8 }, at + 1.1);
      tl.to(hania.st, { walk: 0, lean: 0, eye: 1, mouth: 0.9, brow: 0.5, duration: 0.5, ease: 'back.out(2)' }, at + 3.4);
      // windows fold into module tiles, three more join
      const map = [[4, 5], [2, 1], [3, 7], [1, 3], [5, 6], [0, 2]];
      map.forEach(([w, m], i) => {
        const t0 = at + 1.75 + i * 0.16;
        tl.to(wins[w], { x: 142 + m * 168, y: 610, duration: 0.75, ease: 'power3.in' }, t0);
        tl.to(wins[w].inner, { scale: 0.2, rotation: 0, svgOrigin: '0 0', duration: 0.75, ease: 'power3.in' }, t0);
        tl.to(wins[w], { opacity: 0, duration: 0.06 }, t0 + 0.72);
        pop(tl, tiles[m].t, t0 + 0.72, { from: 0.4 });
      });
      [0, 4, 8].forEach((m, i) => pop(tl, tiles[m].t, at + 3.5 + i * 0.12));
      tiles.forEach((o, i) => tl.fromTo(o.l, { opacity: 0, y: 730 }, { opacity: 1, y: 712, duration: 0.4, ease: 'power2.out' }, at + 3.55 + i * 0.05));
      tl.to([knot.back, knot.front], { attr: { stroke: C.teal, 'stroke-width': 10 }, duration: 0.5 }, at + 3.3);
    });

    /* ---------------------------------------------------------------- 5. nine modules, one app */
    sc.seg({ id: 'nine', cap: 'Nine modules. One app.' }, (at, tl) => {
      tl.set(robot, { op: 1 }, at);
      tl.fromTo(robot, { sy: 1700 }, { sy: 630, duration: 1.1, ease: 'power3.out' }, at + 0.1);
      tl.to(tiles.map((o) => o.l), { opacity: 0, duration: 0.25 }, at);
      tl.to(hania.st, { x: 2200, walk: 1, face: 1, dist: '+=380', nx: 20, ny: -180, fx: 40, fy: -180, duration: 1.2, ease: 'power1.in' }, at);
      tl.fromTo(knot.st, { a: 0 }, { a: 0.995, duration: 1.1, ease: 'power2.in' }, at + 0.1);
      tl.to(knot.tip, { opacity: 0, duration: 0.2 }, at + 1.0);
      const order = [4, 3, 5, 2, 6, 1, 7, 0, 8];
      const face = [960, 352];
      order.forEach((m, i) => {
        const t0 = at + 0.95 + i * 0.13, n = tiles[m].t;
        tl.to(n, { x: face[0], duration: 0.6, ease: 'power2.in' }, t0);
        tl.to(n, { y: face[1], duration: 0.6, ease: 'power1.inOut' }, t0);
        tl.to(n.inner, { scale: 0.25, svgOrigin: '0 0', duration: 0.6, ease: 'power2.in' }, t0);
        tl.to(n, { opacity: 0, duration: 0.05 }, t0 + 0.56);
        tl.set(robot, { num: i + 1 }, t0 + 0.58);
      });
      tl.fromTo(robot, { bounce: 0 }, { bounce: 0.06, duration: 0.12, repeat: 3, yoyo: true, ease: 'sine.inOut', immediateRender: false }, at + 2.55);
      tl.to(robot, { outL: 0.5, outR: 0.5, duration: 0.35, ease: 'back.out(2)' }, at + 2.55);
    });

    /* fly into the screen on its face */
    sc.out((at, tl) => {
      tl.to(robot, { mix: 0, duration: 0.35 }, at);
      tl.to(robot, { fy: 1, sx: 960, sy: 540, duration: 0.7, ease: 'power2.inOut' }, at + 0.05);
      tl.to(robot, { px: 1450, duration: 1.15, ease: 'power3.in' }, at + 0.1);
      tl.to(robot, { op: 1, duration: 0.05 }, at + 1.25);
    });
  });
}
