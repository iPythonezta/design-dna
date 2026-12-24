// Builds the single offline file: node output/src/build.mjs   ->   output/presentation.html
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const out = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(here, '../presentation.html');
const fontDir = path.join(root, 'node_modules/@fontsource');
const face = (family, file, weight) =>
  `@font-face{font-family:"${family}";font-weight:${weight};font-style:normal;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(fontDir, file)).toString('base64')}) format("woff2")}`;
const fonts = [
  ...[400, 500, 600].map((w) => face('Schibsted Grotesk', `schibsted-grotesk/files/schibsted-grotesk-latin-${w}-normal.woff2`, w)),
  ...[400, 500].map((w) => face('IBM Plex Mono', `ibm-plex-mono/files/ibm-plex-mono-latin-${w}-normal.woff2`, w)),
].join('\n');

const js = await build({
  entryPoints: [path.join(here, 'main.js')],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  target: 'chrome110',
  loader: { '.svg': 'text', '.png': 'dataurl', '.json': 'json' },
  legalComments: 'none',
});
const css = (await build({ entryPoints: [path.join(here, 'style.css')], minify: true, write: false, loader: { '.css': 'css' } })).outputFiles[0].text;
const code = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NUSTConnect · CS344 Web Engineering</title>
<style>${fonts}
${css}</style>
</head>
<body>
<main class="stage" id="stage"></main>
<script>${code}</script>
</body>
</html>
`;
fs.writeFileSync(out, html);
console.log(`${path.relative(root, out)}  ${(html.length / 1024 / 1024).toFixed(2)} MB`);
