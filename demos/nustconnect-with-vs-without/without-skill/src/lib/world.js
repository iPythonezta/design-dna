import { g, path, rect, circle, ellipse, line, curve, rng, C } from './dom.js';
import { shade } from './person.js';

/** Pieces of scenery. All flat shapes in the deck's palette. */
export function hills(x0, x1, base, amp, seed, fillC, step = 150) {
  const r = rng(seed), pts = [];
  for (let x = x0; x <= x1 + step; x += step) pts.push([x, base - amp * (0.35 + r() * 0.65)]);
  return path(`${curve(pts)}L${pts.at(-1)[0]} ${base + 400}L${x0} ${base + 400}Z`, { fill: fillC });
}
export function cloud(x, y, k = 1, fillC = C.white, op = 0.8) {
  return g({ transform: `translate(${x} ${y}) scale(${k})`, opacity: op }, [rect(-90, -18, 180, 36, { rx: 18, fill: fillC }), circle(-28, -20, 32, { fill: fillC }), circle(24, -14, 25, { fill: fillC })]);
}
export function tree(x, y, k = 1, kind = 'round', fillC = C.teal7) {
  const el = g({ transform: `translate(${x} ${y}) scale(${k})` });
  if (kind === 'round') el.append(rect(-6, -70, 12, 70, { fill: '#6d5640' }), circle(0, -112, 54, { fill: fillC }), circle(-32, -84, 34, { fill: fillC }), circle(34, -82, 32, { fill: fillC }), path('M-40-128a54 54 0 0 1 46-38a60 60 0 0 0-30 40Z', { fill: shade(fillC, 0.18) }));
  else if (kind === 'cypress') el.append(rect(-5, -30, 10, 30, { fill: '#6d5640' }), path('M0-250C34-190 40-90 26-34Q0-14-26-34C-40-90-34-190 0-250Z', { fill: fillC }), path('M0-250C10-190 8-90 0-24Q-20-20-26-34C-40-90-34-190 0-250Z', { fill: shade(fillC, 0.12) }));
  else if (kind === 'pine') {
    el.append(rect(-7, -34, 14, 34, { fill: '#6d5640' }));
    [[0, 70, -28], [1, 57, -86], [2, 42, -140]].forEach(([, w, yy]) => el.append(path(`M${-w} ${yy}L0 ${yy - 92}L${w} ${yy}Q0 ${yy + 14}${-w} ${yy}Z`, { fill: fillC })));
  } else if (kind === 'snowpine') {
    el.append(rect(-7, -34, 14, 34, { fill: '#6d5640' }));
    [[70, -28], [57, -86], [42, -140]].forEach(([w, yy]) => el.append(path(`M${-w} ${yy}L0 ${yy - 92}L${w} ${yy}Q0 ${yy + 14}${-w} ${yy}Z`, { fill: fillC }), path(`M${-w * 0.52} ${yy - 44}L0 ${yy - 92}L${w * 0.52} ${yy - 44}L${w * 0.26} ${yy - 36}L0 ${yy - 50}L${-w * 0.26} ${yy - 36}Z`, { fill: C.white })));
  }
  return el;
}
/** Faisal Mosque, very simplified: the tent-shaped hall and four pencil minarets. */
export function mosque(x, y, k = 1, fillC = '#8FBDB2') {
  const m = (px, hh) => path(`M${px - 5} 0L${px - 4} ${-hh}L${px} ${-hh - 34}L${px + 4} ${-hh}L${px + 5} 0Z`, { fill: fillC });
  return g({ transform: `translate(${x} ${y}) scale(${k})` }, [m(-122, 170), m(122, 170), m(-84, 150), m(84, 150),
    path('M-96 0L0-128L96 0Z', { fill: fillC }), path('M-54 0L0-128L54 0Z', { fill: shade(fillC, 0.2) }), path('M-16 0L0-128L16 0Z', { fill: shade(fillC, 0.36) })]);
}
/** A shop front with an awning. */
export function shop(x, y, w, hh, { wall = '#F0D08C', awning = C.brick, floors = 1, seed = 1, door = true } = {}) {
  const el = g({ transform: `translate(${x} ${y})` });
  const dk = shade(wall, -0.12), lt = shade(wall, 0.42), r = rng(seed);
  el.append(rect(0, -hh, w, hh, { fill: wall }), rect(-8, -hh - 14, w + 16, 18, { fill: dk }));
  const fh = 96, n = Math.max(2, Math.round(w / 84)), gap = w / n;
  for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) el.append(rect(gap * i + gap / 2 - 21, -hh + 30 + f * fh, 42, 54, { rx: 4, fill: r() > 0.72 ? dk : lt }));
  const ay = -150;
  el.append(rect(14, ay + 26, w - 28, 124, { fill: shade(wall, -0.3) }));
  if (door) el.append(rect(w - 84, ay + 40, 50, 110, { fill: shade(wall, -0.46) }));
  const k = Math.max(3, Math.round((w + 10) / 44)), sw = (w + 10) / k;
  for (let i = 0; i < k; i++) el.append(path(`M${-5 + i * sw} ${ay}h${sw}v32a${sw / 2} 13 0 0 1 ${-sw} 0Z`, { fill: i % 2 ? C.surface : awning }));
  return el;
}
export function lamp(x, y, k = 1, color = '#8b8272') {
  return g({ transform: `translate(${x} ${y}) scale(${k})`, fill: 'none', stroke: color, 'stroke-width': 8, 'stroke-linecap': 'round' }, [path('M0 0V-300Q0-330 30-330H64'), ellipse(70, -322, 20, 9, { fill: color, stroke: 'none' })]);
}
export function phone(w, hh, color = C.ink) {
  return g({}, [rect(-w / 2, -hh / 2, w, hh, { rx: w * 0.12, fill: color })]);
}
/** A little phone to put in someone's hand. */
export const handPhone = (screen = C.tealL) => g({ transform: 'rotate(80)' }, [rect(-17, -46, 34, 62, { rx: 7, fill: C.ink }), rect(-13, -41, 26, 50, { rx: 3, fill: screen })]);
export { line };
