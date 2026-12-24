// Builds ../presentation.html: one self-contained file (scripts, styles, fonts, icons and the 3D code are all inlined).
// Run from anywhere:  node output/src/build.mjs        (packages come from the package.json two folders up)
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const common = { bundle: true, write: false, minify: !process.argv.includes('--dev'), absWorkingDir: here, logLevel: 'warning' };

const [js, css] = await Promise.all([
  build({ ...common, entryPoints: ['main.js'], format: 'iife', target: 'chrome110', loader: { '.svg': 'text' }, legalComments: 'none' }),
  build({ ...common, entryPoints: ['styles.css'], loader: { '.woff2': 'dataurl' } }),
]);

// "</script" inside a string would end the script tag early.
const script = js.outputFiles[0].text.replace(/<\/(script)/gi, '<\\/$1');
const html = readFileSync(join(here, 'index.html'), 'utf8')
  .replace('/*__CSS__*/', () => css.outputFiles[0].text)
  .replace('/*__JS__*/', () => script);

const out = join(here, '..', 'presentation.html');
writeFileSync(out, html);
console.log(`${out}  ${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MB`);
