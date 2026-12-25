import fs from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';

const distDir = path.resolve('dist/assets');
const cssFile = fs.readdirSync(distDir).find((f) => f.endsWith('.css'));
const jsFile = fs.readdirSync(distDir).find((f) => f.endsWith('.js'));
const css = fs.readFileSync(path.join(distDir, cssFile), 'utf8').replace(/<\/style>/gi, '<\\/style>');

const res = await esbuild.build({
  entryPoints: [path.join(distDir, jsFile)],
  bundle: true,
  format: 'iife',
  minify: true,
  write: false,
  target: ['es2020'],
});
const js = res.outputFiles[0].text.replace(/<\/script>/gi, '<\\/script>');
const svg = fs.readFileSync('public/icon.svg', 'utf8');
const svgUri = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);

const html = `<!doctype html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#FFFFFF" />
  <link rel="icon" type="image/svg+xml" href="${svgUri}" />
  <title>히로시마 4박 5일 · 6살 파충류·곤충 여행</title>
  <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
  <style>${css}</style>
</head>
<body class="bg-[#F4F6F9] text-slate-900 antialiased selection:bg-emerald-100">
  <div id="root"></div>
  <script>${js}</script>
</body>
</html>
`;

const outPath = path.resolve('히로시마_4박5일_가족여행_플래너.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log('SAVED:', outPath, 'SIZE_KB:', Math.round(fs.statSync(outPath).size / 1024));
