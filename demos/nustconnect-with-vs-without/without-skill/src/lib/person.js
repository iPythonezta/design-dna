import { g, s, path, rect, ellipse, circle, C, clamp, rng } from './dom.js';

/**
 * A small character rig. People share the robot's shape language: rounded-square heads and two oval eyes.
 * Scenes tween the plain numbers in `p.st`; `p.draw(clock)` solves arms and legs (two-bone IK) and writes the SVG.
 * Everything is in a local space with the feet at 0,0, facing right; `st.face = -1` mirrors the person.
 */
const HIP = -190, SHOULDER = -318, HEAD = -402, THIGH = 88, SHIN = 86, UPPER = 74, FORE = 72;

function ik(ax, ay, bx, by, l1, l2, bend) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 0.001;
  const max = (l1 + l2) * 0.998;
  if (d > max) { bx = ax + (dx / d) * max; by = ay + (dy / d) * max; dx = bx - ax; dy = by - ay; d = max; }
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const t = Math.atan2(dy, dx) + a * bend;
  return [ax + Math.cos(t) * l1, ay + Math.sin(t) * l1, bx, by];
}
const f1 = (n) => n.toFixed(1);
/** Shoulder - elbow - wrist with a soft elbow. */
function limb(ax, ay, jx, jy, bx, by, soft = 0.45) {
  const p = [jx + (ax - jx) * soft, jy + (ay - jy) * soft], q = [jx + (bx - jx) * soft, jy + (by - jy) * soft];
  return `M${f1(ax)} ${f1(ay)}L${f1(p[0])} ${f1(p[1])}Q${f1(jx)} ${f1(jy)} ${f1(q[0])} ${f1(q[1])}L${f1(bx)} ${f1(by)}`;
}
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255)));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

const HAIR = {
  bun(c) {
    return {
      back: [circle(-34, -72, 27, { fill: c }), path('M-64 6C-72-52-46-78 0-78S70-52 64 4C60 30 54 38 46 44L-46 44C-56 36-62 26-64 6Z', { fill: c })],
      front: [path('M-62 4C-68-46-42-74 0-74S66-48 62 2C56-6 50-18 45-32C28-20-6-16-34-32C-42-18-52-6-62 4Z', { fill: c })],
    };
  },
  pony(c) {
    return {
      back: [path('M-62 0C-70-52-46-76 0-76S68-52 62 0L56 26L-56 26Z', { fill: c })], tail: c,
      front: [path('M-61 0C-66-48-42-73 0-73S64-48 61-2C52-8 44-20 40-36C14-14-26-20-40-30C-46-18-54-8-61 0Z', { fill: c })],
    };
  },
  short(c) {
    return { back: [], front: [path('M-63 2C-72-46-52-80-2-80S74-54 62 0C58-6 54-20 50-30C24-42-20-40-46-28C-52-20-57-8-63 2Z', { fill: c })] };
  },
  curly(c) {
    const r = [[-50, -34, 20], [-38, -58, 22], [-12, -70, 23], [16, -70, 22], [40, -56, 22], [53, -32, 19], [0, -52, 28]];
    return { back: [], front: r.map(([x, y, k]) => circle(x, y, k, { fill: c })) };
  },
  hijab(c) {
    return {
      back: [path('M-68 10C-74-52-46-80 0-80S74-52 68 10C70 50 76 78 62 96L-62 96C-78 80-70 50-68 10Z', { fill: c })],
      front: [path('M-60 0C-64-54-40-76 0-76S64-54 60 0C62 34 60 66 34 84C10 92-22 90-40 80C-62 62-62 34-60 0ZM-45 4C-45 42-24 58 2 58S47 40 47 2C47-32 32-46 2-46S-45-32-45 4Z', { fill: shade(c, 0.1), 'fill-rule': 'evenodd' })],
    };
  },
  cap(c, o) {
    const k = o.capColor || C.teal;
    return {
      back: [path('M-60 8C-62-20-58-30-56-34L56-34C60-20 62-6 60 8Z', { fill: c })],
      front: [path('M-62-22C-64-62-38-80 0-80S64-62 62-22Z', { fill: k }), path('M20-30C52-34 86-30 98-18C78-14 46-12 16-16Z', { fill: shade(k, -0.25) })],
    };
  },
};

const REST = {
  x: 0, y: 0, s: 1, face: 1, rot: 0, lean: 0, hip: 0, turn: 0.55, tilt: 0, nod: 0,
  eye: 1, lookX: 0, lookY: 0, brow: 0, mouth: 0.5, open: 0,
  walk: 0, dist: 0, stride: 132,
  nx: -26, ny: -168, fx: 34, fy: -170, nBend: 1, fBend: 1, // near and far hand
  nfx: -20, nfy: 0, ffx: 22, ffy: 0, // near and far foot
  op: 1,
};

let count = 0;

export class Person {
  constructor(opts = {}) {
    const o = { skin: C.skin2, hair: 'short', hairColor: C.hair, top: C.amber, garment: 'kurta', legs: C.ink, shoes: '#FCFBF8', ...opts };
    this.o = o;
    this.st = { ...REST, ...(opts.st || {}) };
    this.seed = ++count * 1.73;
    this.blinkAt = rng(count * 77)() * 3;
    const topDark = o.sleeve || shade(o.top, -0.14);
    const stroke = (c, w) => ({ fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

    this.el = g({ class: 'person' });
    const part = (parent, el) => { parent.append(el); return el; };
    this.shadow = part(this.el, ellipse(0, 2, 74, 9, { fill: C.ink, opacity: 0.1 }));
    this.body = part(this.el, g());
    // far arm, bag, legs, torso, head, near arm
    this.farArm = part(this.body, path('', stroke(shade(o.top, -0.24), 25)));
    this.farHand = part(this.body, g());
    this.farProp = part(this.farHand, g());
    part(this.farHand, circle(0, 0, 13.5, { fill: shade(o.skin, -0.08) }));
    this.bag = part(this.body, g());
    if (o.bag) {
      this.bag.append(rect(-86, -326, 62, 118, { rx: 24, fill: o.bag }), rect(-90, -266, 40, 50, { rx: 14, fill: shade(o.bag, -0.2) }), path('M-60-326q8-16 20-6', stroke(shade(o.bag, -0.2), 6)));
    }
    this.farLeg = part(this.body, path('', stroke(shade(o.legs, o.legs === C.ink ? 0.14 : -0.14), 29)));
    this.farShoe = part(this.body, this.shoe(o));
    this.nearLeg = part(this.body, path('', stroke(o.legs, 31)));
    this.nearShoe = part(this.body, this.shoe(o));
    this.torso = part(this.body, g());
    this.shirt = part(this.torso, path('', { fill: o.top }));
    this.trim = part(this.torso, path('', { fill: 'none', stroke: o.trim || shade(o.top, -0.24), 'stroke-width': 4, 'stroke-linecap': 'round' }));
    this.strap = part(this.torso, path('', o.bag ? { fill: 'none', stroke: shade(o.bag, -0.08), 'stroke-width': 11, 'stroke-linecap': 'round' } : { fill: 'none' }));
    this.extra = part(this.torso, g());
    this.head = part(this.body, g());
    this.buildHead(o);
    this.nearArm = part(this.body, path('', stroke(topDark, 26)));
    this.nearHand = part(this.body, g());
    this.nearProp = part(this.nearHand, g());
    part(this.nearHand, circle(0, 0, 14, { fill: o.skin }));
    this.draw(0);
  }

  shoe(o) {
    return g({}, [
      path('M-18-12C-18-22 15-22 17-13C22-8 38-8 40 5L-18 5Z', { fill: o.shoes, stroke: shade(o.shoes, -0.36), 'stroke-width': 2.6 }),
      path('M-18-13C-12-16 10-16 17-13L17-6C10-9-12-9-18-6Z', { fill: shade(o.shoes, -0.16) }),
      path('M-20 3L41 3Q43 11 37 11L-16 11Q-21 11-20 3Z', { fill: shade(o.shoes, -0.38) }),
    ]);
  }

  buildHead(o) {
    const hd = this.head;
    const hair = HAIR[o.hair](o.hairColor || C.hair, o);
    this.neck = path('M-15 40L15 40L17 92L-17 92Z', { fill: shade(o.skin, -0.14) });
    hd.append(this.neck);
    this.hairBack = g({}, hair.back);
    hd.append(this.hairBack);
    if (hair.tail) { this.tail = path('', { fill: 'none', stroke: hair.tail, 'stroke-width': 26, 'stroke-linecap': 'round' }); hd.append(this.tail); }
    this.ear = g({}, [circle(0, 0, 12, { fill: shade(o.skin, -0.06) }), circle(0, 0, 5, { fill: shade(o.skin, -0.2) })]);
    if (o.hair !== 'hijab') hd.append(this.ear);
    hd.append(rect(-58, -58, 116, 118, { rx: 37, fill: o.skin }));
    this.face = g();
    hd.append(this.face);
    if (o.beard) this.face.append(path('M-46 14C-44 26-30 24-20 20C-10 15 12 15 22 20C32 24 44 26 46 14C48 46 34 62 0 62S-48 46-46 14Z', { fill: o.beard === true ? C.hair : o.beard }));
    this.cheeks = [ellipse(0, 24, 9, 6.5, { fill: C.brick, opacity: 0.28 }), ellipse(0, 24, 9, 6.5, { fill: C.brick, opacity: 0.28 })];
    if (!o.beard) this.face.append(...this.cheeks);
    this.eyes = [ellipse(0, 4, 6.4, 9.4, { fill: C.ink }), ellipse(0, 4, 6.4, 9.4, { fill: C.ink })];
    const browColor = o.hair === 'hijab' ? C.hair : o.hairColor || C.hair;
    this.brows = [0, 1].map(() => path('', { fill: 'none', stroke: browColor, 'stroke-width': 4.6, 'stroke-linecap': 'round' }));
    this.nose = path('', { fill: 'none', stroke: shade(o.skin, -0.26), 'stroke-width': 3.6, 'stroke-linecap': 'round' });
    this.mouth = path('', { fill: 'none', stroke: o.beard ? C.paper : C.ink, 'stroke-width': 4.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    this.face.append(...this.eyes, ...this.brows, this.nose, this.mouth);
    if (o.glasses) {
      const gl = { fill: 'none', stroke: C.ink, 'stroke-width': 3.6 };
      this.glasses = [rect(-14, -12, 28, 30, { rx: 9, ...gl }), rect(-14, -12, 28, 30, { rx: 9, ...gl }), path('', gl)];
      this.face.append(...this.glasses);
    }
    this.hairFront = g({}, hair.front);
    hd.append(this.hairFront);
  }

  /** Where a hand is in the parent's coordinates (useful for handing things over). */
  handAt(which = 'near') {
    const { x, y, s: k, face } = this.st;
    const p = which === 'near' ? this._n : this._f;
    return [x + p[0] * k * face, y + p[1] * k];
  }

  draw(clock = 0) {
    const t = this.st, o = this.o;
    const set = (el, a, v) => el.setAttribute(a, v);
    if (t.op <= 0.001) { set(this.el, 'opacity', 0); return; }
    set(this.el, 'opacity', t.op);
    set(this.el, 'transform', `translate(${f1(t.x)} ${f1(t.y)}) rotate(${f1(t.rot)}) scale(${(t.s * t.face).toFixed(4)} ${t.s.toFixed(4)})`);

    /* walking: a planted foot slides back at exactly body speed, so feet never skate */
    const w = clamp(t.walk);
    const cycle = t.stride / 0.56;
    const ph = t.dist / cycle;
    const foot = (off) => {
      const p = (((ph + off) % 1) + 1) % 1;
      if (p < 0.56) return [t.stride * (0.5 - p / 0.56), 0, 0];
      const u = (p - 0.56) / 0.44;
      const e = u * u * (3 - 2 * u);
      return [t.stride * (-0.5 + e), -34 * Math.sin(Math.PI * u), 34 * Math.sin(Math.PI * Math.min(u * 1.3, 1)) * (1 - u) - 12 * u * (1 - u) * 4 * (u > 0.6 ? 1 : 0)];
    };
    const a = foot(0), b = foot(0.5);
    const nf = [t.nfx * (1 - w) + a[0] * w, t.nfy * (1 - w) + a[1] * w, a[2] * w];
    const ff = [t.ffx * (1 - w) + b[0] * w, t.ffy * (1 - w) + b[1] * w, b[2] * w];
    const breath = Math.sin(clock * 1.9 + this.seed) * (1 - w * 0.6);
    const bob = w * (Math.cos(ph * Math.PI * 4 + 0.35) * 5 - 3) + breath * 0.9;
    const hipY = HIP + t.hip + bob;
    const lean = t.lean + w * 3;
    const rad = (lean * Math.PI) / 180;
    const up = (x, y) => [x * Math.cos(rad) - (y - HIP) * Math.sin(rad), hipY + x * Math.sin(rad) + (y - HIP) * Math.cos(rad)];

    /* legs */
    const leg = (el, shoe, hx, foo) => {
      const ax = foo[0] - 1, ay = foo[1] - 20;
      const j = ik(hx, hipY, ax, ay, THIGH, SHIN, -1);
      set(el, 'd', limb(hx, hipY, j[0], j[1], j[2], j[3], 0.35));
      set(shoe, 'transform', `translate(${f1(j[2] + 1)} ${f1(j[3] + 9)}) rotate(${f1(foo[2])})`);
    };
    leg(this.farLeg, this.farShoe, 9, ff);
    leg(this.nearLeg, this.nearShoe, -9, nf);

    /* torso */
    const hem = o.garment === 'kurta' ? -112 : o.garment === 'coat' ? -88 : -176;
    const hw = o.garment === 'kurta' ? 55 : o.garment === 'coat' ? 56 : 43;
    const sway = (nf[0] + ff[0]) * 0.12 + (nf[0] - ff[0]) * 0.05 * w;
    const hemY = hem - HIP + hipY;
    const [slx, sly] = up(-47, SHOULDER + 6), [srx, sry] = up(47, SHOULDER + 6), [tlx, tly] = up(-28, SHOULDER - 13), [trx, tr_y] = up(28, SHOULDER - 13);
    const [clx, cly] = up(-49, SHOULDER - 11), [crx, cry] = up(49, SHOULDER - 11);
    const [wlx, wly] = up(-40, HIP - 44), [wrx, wry] = up(41, HIP - 44);
    set(this.shirt, 'd', `M${f1(tlx)} ${f1(tly)}Q${f1(clx)} ${f1(cly)} ${f1(slx)} ${f1(sly)}C${f1(wlx)} ${f1(wly - 26)} ${f1(wlx)} ${f1(wly)} ${f1(-hw + sway)} ${f1(hemY)}Q${f1(sway)} ${f1(hemY + 11)} ${f1(hw + sway)} ${f1(hemY)}C${f1(wrx)} ${f1(wry)} ${f1(wrx)} ${f1(wry - 26)} ${f1(srx)} ${f1(sry)}Q${f1(crx)} ${f1(cry)} ${f1(trx)} ${f1(tr_y)}Z`);
    const mid = 10 * t.turn;
    const [n1x, n1y] = up(mid, SHOULDER - 8), [n2x, n2y] = up(mid, SHOULDER + 46);
    if (o.garment === 'kurta') {
      const e1 = [-hw + sway + 7, hemY - 12], e2 = [hw + sway - 7, hemY - 12];
      set(this.trim, 'd', `M${f1(n1x)} ${f1(n1y)}L${f1(n2x)} ${f1(n2y)}M${f1(e1[0])} ${f1(e1[1])}Q${f1(sway)} ${f1(e1[1] + 11)} ${f1(e2[0])} ${f1(e2[1])}`);
    } else {
      const [n3x, n3y] = up(mid, HIP + 4);
      set(this.trim, 'd', o.garment === 'tee' ? '' : `M${f1(n1x)} ${f1(n1y)}L${f1(n3x)} ${f1(n3y)}`);
    }
    if (o.bag) {
      const [s1x, s1y] = up(-26, SHOULDER - 10), [s2x, s2y] = up(-25, SHOULDER + 40), [s3x, s3y] = up(-40, SHOULDER + 88);
      set(this.strap, 'd', `M${f1(s1x)} ${f1(s1y)}Q${f1(s2x + 8)} ${f1(s2y - 20)} ${f1(s2x)} ${f1(s2y)}Q${f1(s2x - 4)} ${f1(s2y + 30)} ${f1(s3x)} ${f1(s3y)}`);
      set(this.bag, 'transform', `translate(0 ${f1(hipY - HIP + Math.sin(ph * Math.PI * 4 + 1.4) * 2.4 * w)}) rotate(${f1(lean)} 0 ${HIP})`);
    }
    set(this.extra, 'transform', `translate(0 ${f1(hipY - HIP)}) rotate(${f1(lean)} 0 ${HIP})`);

    /* arms */
    const swing = Math.sin(ph * Math.PI * 2 + 0.3) * 52 * w;
    const nh = [t.nx - swing + Math.sin(rad) * 60, t.ny + Math.abs(swing) * -0.16 + bob + breath * 0.8];
    const fh = [t.fx + swing + Math.sin(rad) * 60, t.fy + Math.abs(swing) * -0.16 + bob + breath * 0.8];
    const [ns, nsy] = up(-36, SHOULDER + 12), [fs, fsy] = up(37, SHOULDER + 12);
    const nj = ik(ns, nsy, nh[0], nh[1], UPPER, FORE, t.nBend);
    const fj = ik(fs, fsy, fh[0], fh[1], UPPER, FORE, t.fBend);
    const cut = (j) => [j[2] - (j[2] - j[0]) * 0.12, j[3] - (j[3] - j[1]) * 0.12];
    const nc = cut(nj), fc = cut(fj);
    set(this.nearArm, 'd', limb(ns, nsy, nj[0], nj[1], nc[0], nc[1]));
    set(this.farArm, 'd', limb(fs, fsy, fj[0], fj[1], fc[0], fc[1]));
    const na = (Math.atan2(nj[3] - nj[1], nj[2] - nj[0]) * 180) / Math.PI, fa = (Math.atan2(fj[3] - fj[1], fj[2] - fj[0]) * 180) / Math.PI;
    set(this.nearHand, 'transform', `translate(${f1(nj[2])} ${f1(nj[3])}) rotate(${f1(na)})`);
    set(this.farHand, 'transform', `translate(${f1(fj[2])} ${f1(fj[3])}) rotate(${f1(fa)})`);
    this._n = [nj[2], nj[3]];
    this._f = [fj[2], fj[3]];

    /* head */
    const [hx, hy] = up(2, HEAD + 0);
    set(this.head, 'transform', `translate(${f1(hx + t.turn * 3)} ${f1(hy + t.nod * 5 + breath * 0.6)}) rotate(${f1(t.tilt + lean * 0.25)})`);
    const sh = t.turn * 15;
    set(this.face, 'transform', `translate(${f1(sh)} ${f1(t.nod * 7)})`);
    set(this.hairFront, 'transform', `translate(${f1(t.turn * 1.5)} ${f1(t.nod * 2)})`);
    set(this.hairBack, 'transform', `translate(${f1(-t.turn * 5)} 0)`);
    if (this.ear) set(this.ear, 'transform', `translate(${f1(t.turn >= 0 ? -57 : 57)} 8)`);
    if (this.tail) {
      const sw = Math.sin(ph * Math.PI * 4) * 9 * w + Math.sin(clock * 1.2 + this.seed) * 2 + lean * 0.4;
      set(this.tail, 'd', `M-50-34C${f1(-88 - sw)}-34 ${f1(-92 - sw)} 10 ${f1(-80 - sw * 1.6)} 46`);
    }
    /* face */
    const bt = (clock + this.blinkAt) % 3.7;
    const blink = bt < 0.16 ? Math.abs(1 - (bt / 0.08)) : 1;
    const open = Math.max(0.07, t.eye * blink);
    const lx = t.lookX * 5, ly = t.lookY * 5;
    const ex = [-17.5, 18.5];
    this.eyes.forEach((e, i) => {
      const far = (i === 1 ? t.turn : -t.turn) > 0 ? 1 - Math.abs(t.turn) * 0.22 : 1;
      set(e, 'cx', f1(ex[i] + lx)); set(e, 'cy', f1(4 + ly));
      set(e, 'rx', f1(6.4 * far)); set(e, 'ry', f1(9.4 * open));
    });
    const by = -17 - Math.max(0, t.brow) * 5 + ly * 0.4;
    this.brows.forEach((e, i) => {
      const x = ex[i] + lx * 0.5, dir = i ? 1 : -1;
      const inner = t.brow < 0 ? t.brow * -6 : t.brow * -1, outer = t.brow < 0 ? 0 : 0;
      // brow < 0 worries (inner ends up), brow > 0 lifts both
      set(e, 'd', `M${f1(x - 9)} ${f1(by - (dir > 0 ? inner : outer) + (t.brow < 0 && dir < 0 ? 3 : 0))}Q${f1(x)} ${f1(by - 6)} ${f1(x + 9)} ${f1(by - (dir > 0 ? outer : inner) + (t.brow < 0 && dir > 0 ? 3 : 0))}`);
    });
    set(this.nose, 'd', `M${f1(3 + t.turn * 4)} 8q${f1(5 * Math.sign(t.turn || 1))} 7 ${f1(-1 * Math.sign(t.turn || 1))} 9`);
    const my = 33 + t.nod, m = t.mouth, op = t.open;
    if (op > 0.05) {
      const mw = 10 + op * 3 + Math.max(m, 0) * 4;
      set(this.mouth, 'd', `M${f1(-mw)} ${f1(my - 3 * m)}Q0 ${f1(my + 3 * m - op * 3)} ${f1(mw)} ${f1(my - 3 * m)}Q${f1(mw * 0.7)} ${f1(my + op * 17)} 0 ${f1(my + op * 18)}Q${f1(-mw * 0.7)} ${f1(my + op * 17)} ${f1(-mw)} ${f1(my - 3 * m)}Z`);
      set(this.mouth, 'fill', o.beard ? C.paper : C.ink6);
    } else {
      set(this.mouth, 'd', `M-11 ${f1(my - 3.5 * m)}Q0 ${f1(my + 8 * m)} 11 ${f1(my - 3.5 * m)}`);
      set(this.mouth, 'fill', 'none');
    }
    this.cheeks.forEach((e, i) => set(e, 'cx', i ? 36 - t.turn * 4 : -35 - t.turn * 2));
    if (this.glasses) {
      set(this.glasses[0], 'transform', 'translate(-18 4)');
      set(this.glasses[1], 'transform', 'translate(19 4)');
      set(this.glasses[2], 'd', 'M-4 2Q0-1 5 2M-32 1L-44-2');
    }
  }
}

/* The cast. Names of sample students come from the project's own seed data; Hania is fictional. */
export const cast = {
  hania: (st) => new Person({ skin: C.skin2, hair: 'bun', top: C.amber, garment: 'kurta', legs: C.ink, bag: C.teal, st }),
  ahmed: (st) => new Person({ skin: C.skin3, hair: 'short', top: C.teal7, garment: 'shirt', legs: C.ink6, beard: true, st }),
  ayesha: (st) => new Person({ skin: C.skin1, hair: 'hijab', hairColor: C.teal, top: '#4A463F', garment: 'coat', legs: C.ink, st }),
  bilal: (st) => new Person({ skin: C.skin3, hair: 'curly', top: C.ink6, trim: C.paper, garment: 'shirt', legs: '#7A7263', glasses: true, st }),
  zain: (st) => new Person({ skin: C.skin2, hair: 'cap', capColor: C.ink, top: C.brick, garment: 'tee', legs: C.ink6, st }),
  sara: (st) => new Person({ skin: C.skin1, hair: 'pony', top: C.teal, garment: 'kurta', legs: C.ink6, st }),
  tech: (st) => new Person({ skin: C.skin4, hair: 'cap', capColor: C.amber, top: C.teal7, garment: 'shirt', legs: C.teal8, beard: true, shoes: C.ink6, st }),
};
export { shade };
