// Flat scenery in the product's colours. Everything stands on y = 0 and rises from it like a page of a pop-up book.
import { rng } from './dom.js';

/** A hill line: points every `step` pixels, smoothed, closed down to the ground. */
export function ridge(seed, width, low, high, step = 170) {
  const r = rng(seed);
  const pts = [];
  for (let x = -step; x <= width + step; x += step) pts.push([x + (r() - 0.5) * step * 0.4, -(low + r() * (high - low))]);
  let d = `M${pts[0][0]} 0L${pts[0][0]} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const m = (x0 + x1) / 2;
    d += `C${m.toFixed(1)} ${y0.toFixed(1)} ${m.toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  return `${d}L${pts[pts.length - 1][0]} 0Z`;
}

const INK = '#2e2d2a';
export const tree = (x, s = 1, c = '#5cc9ba') => `<g transform="translate(${x} 0) scale(${s})"><path d="M0 0V-46" stroke="${INK}" stroke-width="5"/><circle cx="0" cy="-74" r="36" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M-12 -66a16 16 0 0 1 10-20" stroke="${INK}" stroke-width="2.5" fill="none" opacity=".5"/></g>`;
export const pine = (x, s = 1, c = '#0c6a62') => `<g transform="translate(${x} 0) scale(${s})"><path d="M0 0V-24" stroke="${INK}" stroke-width="7"/><path d="M-34 -20 0 -74 34 -20ZM-28 -56 0 -104 28 -56ZM-20 -88 0 -128 20 -88Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`;

/** A plain block with windows. */
export function block(x, w, hgt, fill, { cols = 3, rows = 3, sign = '' } = {}) {
  let win = '';
  const gw = (w - 28) / cols;
  const gh = (hgt - (sign ? 62 : 24)) / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) win += `<rect x="${(x + 14 + c * gw + gw * 0.18).toFixed(1)}" y="${(-hgt + 16 + r * gh + gh * 0.12).toFixed(1)}" width="${(gw * 0.64).toFixed(1)}" height="${(gh * 0.56).toFixed(1)}" fill="${(r * 7 + c * 3) % 4 ? '#e3dfd6' : '#f9e3b8'}" stroke="${INK}" stroke-width="2"/>`;
  const s = sign ? `<rect x="${x + 8}" y="-44" width="${w - 16}" height="44" fill="#141414"/><text x="${x + w / 2}" y="-15" text-anchor="middle" fill="#f7f5f1" font-family="IBM Plex Mono" font-weight="500" font-size="22">${sign}</text>` : '';
  return `<rect x="${x}" y="${-hgt}" width="${w}" height="${hgt}" fill="${fill}" stroke="${INK}" stroke-width="3"/>${win}${s}`;
}

/** The Faisal Mosque's tent shape with its four slim minarets: the skyline of Islamabad. */
export const mosque = (x, s = 1) => {
  const min = (mx, hh) => `<path d="M${mx - 5} 0V${-hh}L${mx} ${-hh - 34} ${mx + 5} ${-hh}V0Z" fill="#f7f5f1" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${mx - 8} ${-hh * 0.72}h16" stroke="${INK}" stroke-width="4"/>`;
  return `<g transform="translate(${x} 0) scale(${s})">${min(-30, 250)}${min(330, 250)}<path d="M0 0C60 -20 128 -70 150 -148 172 -70 240 -20 300 0Z" fill="#f7f5f1" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M150 -148C142 -80 118 -30 92 0M150 -148C158 -80 182 -30 208 0" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="M118 0 150 -52 182 0Z" fill="#cdece6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>${min(36, 220)}${min(264, 220)}</g>`;
};

export const cloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M10 0h118a24 24 0 0 0 4-47 36 36 0 0 0-68-14A30 30 0 0 0 14-34 18 18 0 0 0 10 0Z" fill="#f7f5f1" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`;
