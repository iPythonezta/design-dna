import { g, path, circle, ellipse, rect, text, line, curve, rng, C } from './dom.js';
import { shade } from './person.js';
import { node } from './fx.js';

/**
 * An isometric campus built from the ten places in the project's own sample map data (server/src/modules/campus/seed.js).
 * Plan units: x runs east, y runs south, 0..100 over the area the ten points cover. Positions are the seed's
 * latitude/longitude, only spread out a little so buildings do not overlap.
 */
export const K = 10.6;
export const iso = (x, y, z = 0) => [(x - y) * K * 0.866, (x + y) * K * 0.5 - z * K];
const P = (pts) => `M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`;
/** Draw flat things (roads, water, grass) in plan units; the matrix does the projection. */
export const plan = (kids, attrs = {}) => g({ transform: `matrix(${K * 0.866} ${K * 0.5} ${-K * 0.866} ${K * 0.5} 0 0)`, ...attrs }, kids);

export function block(x, y, z, w, d, h, color, { win = null, cols = [4, 4], rows = 2, glow = 0 } = {}) {
  const a = (px, py, pz) => iso(px, py, pz);
  const el = g({}, [
    path(P([a(x, y + d, z), a(x + w, y + d, z), a(x + w, y + d, z + h), a(x, y + d, z + h)]), { fill: shade(color, -0.1) }),
    path(P([a(x + w, y, z), a(x + w, y + d, z), a(x + w, y + d, z + h), a(x + w, y, z + h)]), { fill: shade(color, -0.26) }),
    path(P([a(x, y, z + h), a(x + w, y, z + h), a(x + w, y + d, z + h), a(x, y + d, z + h)]), { fill: shade(color, 0.22) }),
  ]);
  if (win) {
    const put = (n, len, fn, dark) => {
      for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
        const u0 = ((i + 0.24) / n) * len, u1 = ((i + 0.76) / n) * len, v0 = z + ((r + 0.28) / rows) * h, v1 = z + ((r + 0.76) / rows) * h;
        el.append(path(P([fn(u0, v0), fn(u1, v0), fn(u1, v1), fn(u0, v1)]), { fill: dark ? shade(win, -0.18) : win, class: 'win' }));
      }
    };
    put(cols[0], w, (u, v) => a(x + u, y + d, v), false);
    put(cols[1], d, (u, v) => a(x + w, y + u, v), true);
  }
  return el;
}

const place = (name, x, y, kids, lift, off = [0, 0]) => {
  const [sx, sy] = iso(x, y);
  const n = node(sx, sy, g({ transform: `translate(${-sx} ${-sy})` }, kids));
  return Object.assign(n, { place: name, px: x, py: y, sx, sy, lift, off });
};
export function isoTree(x, y, k = 1, color = C.teal7) {
  const [sx, sy] = iso(x, y);
  return node(sx, sy, [ellipse(0, 1, 13 * k, 6 * k, { fill: C.ink, opacity: 0.13 }), rect(-2 * k, -16 * k, 4 * k, 16 * k, { fill: '#6d5640' }), circle(0, -26 * k, 15 * k, { fill: color }), circle(-4 * k, -30 * k, 9 * k, { fill: shade(color, 0.16) })]);
}

export function campus() {
  const BR = '#C97B5C', CR = '#F1E3C4', GL = '#8ED8CC', WH = '#F7F5F1';
  const root = g();
  // the slab
  const o = -17, e = 119, t = 5;
  const slab = g({}, [
    path(P([iso(o, e, 0), iso(e, e, 0), iso(e, e, -t), iso(o, e, -t)]), { fill: '#8FB9A6' }),
    path(P([iso(e, o, 0), iso(e, e, 0), iso(e, e, -t), iso(e, o, -t)]), { fill: '#76A392' }),
    path(P([iso(o, o), iso(e, o), iso(e, e), iso(o, e)]), { fill: '#CBE2D2' }),
  ]);
  const ringPts = [[8, 80], [22, 92], [48, 96], [66, 88], [90, 78], [106, 52], [104, 14], [78, 6], [46, 14], [28, 20], [10, 30], [2, 56]];
  const road = { fill: 'none', stroke: '#F4EEDF', 'stroke-width': 4.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  const ring = path(curve(ringPts, true, 1), road);
  const ave = path('M-16 84L10 80L52 50L104 14', road), igis = path('M66 88L56 60L52 50L40 16', { ...road, 'stroke-width': 3.6 });
  const dash = (d) => path(d, { fill: 'none', stroke: '#D9CDB2', 'stroke-width': 0.5, 'stroke-dasharray': '2.4 2.4' });
  const lake = path(curve([[78, 46], [88, 38], [97, 44], [95, 56], [84, 60], [76, 55]], true, 1), { fill: '#A5DDE0' });
  const lake2 = path(curve([[81, 48], [88, 42], [94, 46], [92, 54], [85, 57], [79, 53]], true, 1), { fill: '#BCE7E8' });
  const flat = plan([path(curve([[12, 40], [30, 30], [44, 34], [40, 48], [22, 54]], true, 1), { fill: '#BAD8C4' }), lake, lake2, ring, ave, igis, dash(curve(ringPts, true, 1)), dash('M-16 84L10 80L52 50L104 14')]);
  root.append(slab, flat);

  const B = [];
  // Sports complex: a pitch with a stand
  B.push(place('Sports Complex', 58, 2, [
    plan([rect(47, -9, 22, 15, { rx: 7, fill: C.brick }), rect(49, -7, 18, 11, { rx: 5, fill: '#5FB79A' }), line(58, -7, 58, 4, { stroke: WH, 'stroke-width': 0.5 }), circle(58, -1.5, 2.2, { fill: 'none', stroke: WH, 'stroke-width': 0.5 })]),
    block(47, -14, 0, 20, 3.4, 3, CR, { win: GL, cols: [7, 1], rows: 1 })], 8));
  B.push(place('Girls Hostel', 18, 8, [block(9, 0, 0, 22, 5, 7, CR, { win: C.amber, cols: [8, 2], rows: 3 }), block(9, 9, 0, 22, 5, 5.4, BR, { win: CR, cols: [8, 2], rows: 2 })], 10));
  B.push(place('Concordia', 0, 46, [block(-9, 39, 0, 15, 11, 3.4, CR, { win: GL, cols: [5, 4], rows: 1 }), block(-10, 38, 3.4, 17, 13, 0.9, C.amber),
    ...[[-5, 55], [1, 55]].map(([x, y]) => { const [a, b] = iso(x, y); return g({ transform: `translate(${a} ${b})` }, [line(0, 0, 0, -22, { stroke: C.ink6, 'stroke-width': 3 }), path('M-22-18L0-32L22-18Q0-10-22-18Z', { fill: C.brick })]); })], 7));
  B.push(place('Boys Hostel', 100, 26, [block(90, 18, 0, 22, 5, 7, BR, { win: CR, cols: [8, 2], rows: 3 }), block(90, 27, 0, 22, 5, 5.4, CR, { win: C.amber, cols: [8, 2], rows: 2 })], 10));
  B.push(place('NBS', 64, 32, [block(57, 26, 0, 14, 12, 5, WH, { win: GL, cols: [5, 4], rows: 2 }), block(59, 28, 5, 8, 8, 8, C.teal, { win: C.tealL, cols: [3, 3], rows: 3 })], 15));
  B.push(place('Admin Block', 21, 66, [block(13, 60, 0, 16, 11, 6, CR, { win: BR, cols: [6, 4], rows: 2 }), block(12, 59, 6, 18, 13, 0.8, BR)], 9));
  B.push(place('Central Library', 47, 73, [block(40, 67, 0, 14, 12, 5, BR, { win: C.sand, cols: [5, 4], rows: 1 }), block(43, 70, 5, 8, 6, 3, CR, { win: GL, cols: [4, 3], rows: 1 })], 10));
  B.push(place('Main Gate', 0, 83, [block(-3.5, 77, 0, 2.6, 2.6, 7, BR), block(-3.5, 86, 0, 2.6, 2.6, 7, BR), block(-3.7, 76.8, 7, 3, 12, 1.6, CR)], 10));
  B.push(place('Medical Centre', 92, 92, [block(85, 86, 0, 14, 11, 4.6, WH, { win: GL, cols: [5, 4], rows: 1 }), g({ transform: `translate(${iso(92, 91.5, 4.6)})` }, [path('M-7-16h14v10h13v12h-13v10h-14v-10h-13v-12h13Z', { fill: C.teal, transform: 'scale(1 .58)' })])], 8));
  B.push(place('SEECS', 66, 106, [block(56, 99, 0, 9, 15, 8, BR, { win: CR, cols: [3, 5], rows: 3 }), block(65, 99, 0, 15, 7, 8, BR, { win: CR, cols: [5, 3], rows: 3 }), block(65, 106, 0, 7, 6, 5, C.teal2, { win: C.tealL, cols: [3, 2], rows: 2 })], 12));
  B.sort((p, q) => p.px + p.py - q.px - q.py);

  const r = rng(21), trees = [], near = (x, y) => B.some((b) => Math.abs(b.px - x) < 14 && Math.abs(b.py - y) < 13);
  const onRoad = (x, y) => { const seg = [[-16, 84, 10, 80], [10, 80, 52, 50], [52, 50, 104, 14], [66, 88, 56, 60], [56, 60, 40, 16]]; const c = ringPts.map((p, i) => [...p, ...ringPts[(i + 1) % ringPts.length]]); return [...seg, ...c].some(([a, b, cc, d]) => { const k = Math.max(0, Math.min(1, ((x - a) * (cc - a) + (y - b) * (d - b)) / ((cc - a) ** 2 + (d - b) ** 2))); return Math.hypot(a + (cc - a) * k - x, b + (d - b) * k - y) < 5.4; }); };
  for (let i = 0; i < 420 && trees.length < 92; i++) {
    const x = -14 + r() * 130, y = -14 + r() * 130;
    if (near(x, y) || onRoad(x, y) || (x > 72 && x < 101 && y > 34 && y < 64)) continue;
    const n = isoTree(x, y, 0.8 + r() * 0.75, [C.teal7, '#2F8F7F', '#1C7A6C'][Math.floor(r() * 3)]);
    trees.push(Object.assign(n, { px: x, py: y }));
  }
  const all = [...B, ...trees].sort((p, q) => p.px + p.py - q.px - q.py);
  const solid = g({}, all);
  root.append(solid);
  return { root, slab, flat, places: Object.fromEntries(B.map((b) => [b.place, b])), buildings: B, trees, ring: ringPts };
}
/** Name label standing on a leader line above a place. */
export function label(b, str = b.place, { fill = C.ink, color = C.paper, size = 27 } = {}) {
  const w = str.length * size * 0.56 + 30, top = -b.lift * K - 26 + b.off[1];
  const n = node(b.sx + b.off[0], b.sy, [line(0, -b.lift * K * 0.55, 0, top, { stroke: fill, 'stroke-width': 3 }), rect(-w / 2, top - 44, w, 46, { fill }), text(0, top - 12, str, { 'text-anchor': 'middle', 'font-size': size, 'font-weight': 500, style: `fill:${color}` })], { opacity: 0 });
  return n;
}
/** Path on the ground through plan points, for the teal thread. */
export const ground = (pts, k = 1) => curve(pts.map(([x, y]) => iso(x, y)), false, k);
