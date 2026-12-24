// Turns captured pages (JSON: html + the CSS rules each page used) into one module the deck can import.
// node pages.mjs <captureDir> <out.json> name1 name2 ...
import fs from 'node:fs';
import path from 'node:path';
const [dir, out, ...names] = process.argv.slice(2);
const VW = 1280, VH = 720;
const sheets = new Map(); // file -> ordered rules
const pages = {};
const sel = (css) => css
  .replace(/(^|[\s,}])(:root|html)(?=[\s,{:\[.])/g, '$1:host')
  .replace(/(^|[\s,}])body(?=[\s,{:\[.])/g, '$1.nc-body')
  .replace(/#root\b/g, '.nc-root')
  .replace(/(-?\d*\.?\d+)(d|s|l)?vh\b/g, (_, n) => `${(n * VH) / 100}px`)
  .replace(/(-?\d*\.?\d+)(d|s|l)?vw\b/g, (_, n) => `${(n * VW) / 100}px`);
for (const name of names) {
  const j = JSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), 'utf8'));
  for (const [file, rules] of Object.entries(j.sheets)) {
    if (file.startsWith('ERR')) throw new Error(`${name}: ${rules}`);
    const list = sheets.get(file) || [];
    let at = 0;
    for (const r of rules) { const i = list.indexOf(r); if (i >= 0) at = i + 1; else list.splice(at++, 0, r); }
    sheets.set(file, list);
  }
  pages[name] = { path: j.path.replace(/token=[^&]+/, 'token=…'), html: j.html.replace(/<canvas([^>]*)><\/canvas>/g, '<i data-canvas$1></i>').replace(/<img[^>]*src="https?:[^>]*>/g, '').replace(/\s(href|src|srcset)="((?:\/|https?:)[^"]*)"/g, ' data-$1="$2"') };
}
// core sheet first, module sheets after, as the browser loads them
const order = [...sheets.keys()].sort((a, b) => (b.startsWith('index') ? 1 : 0) - (a.startsWith('index') ? 1 : 0));
const css = order.map((f) => sheets.get(f).map(sel).join('\n')).join('\n');
fs.writeFileSync(out, JSON.stringify({ css, pages }));
console.log(`${names.length} pages, css ${(css.length / 1024).toFixed(0)} KB, html ${(Object.values(pages).reduce((n, p) => n + p.html.length, 0) / 1024).toFixed(0)} KB`);
