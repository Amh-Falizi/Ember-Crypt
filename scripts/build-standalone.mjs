import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { build as esbuild } from 'esbuild';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const releaseDir = path.join(rootDir, 'release');
const outFile = path.join(releaseDir, 'ember-crypt-offline.html');

// 1. Ensure fresh production build (Tailwind CSS + Vite assets)
execSync('npm run build', { stdio: 'inherit', cwd: rootDir });

const assetsDir = path.join(distDir, 'assets');
const assetFiles = fs.readdirSync(assetsDir);

const cssFile = assetFiles.find((f) => f.endsWith('.css'));
const jsFile = assetFiles.find((f) => f.endsWith('.js'));

if (!cssFile || !jsFile) {
  throw new Error('Could not find built CSS/JS bundles in dist/assets');
}

const cssContent = fs.readFileSync(path.join(assetsDir, cssFile), 'utf8');
const rawJsPath = path.join(assetsDir, jsFile);

// 2. Re-wrap the compiled ES bundle as a classic self-contained IIFE so it runs
// reliably when double-clicked from file:// in any browser.
const wrapped = await esbuild({
  entryPoints: [rawJsPath],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  minify: true,
  write: false,
  target: ['es2020'],
});

let jsContent = wrapped.outputFiles[0].text
  // Prevent premature closing of the inline <script> tag
  .replaceAll('</script>', '<\\/script>');

// Inline bundled raster assets so the offline HTML runs standalone from file://
const mimeByExt = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};
for (const file of assetFiles) {
  const ext = path.extname(file).toLowerCase();
  const mime = mimeByExt[ext];
  if (!mime) continue;
  const ref = `/assets/${file}`;
  if (!jsContent.includes(ref)) continue;
  const b64 = fs.readFileSync(path.join(assetsDir, file)).toString('base64');
  jsContent = jsContent.replaceAll(ref, `data:${mime};base64,${b64}`);
}

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Ember Crypt</title>
    <meta name="description" content="A retro 16-bit pixel-art top-down action roguelike set in a torch-lit dungeon." />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap" rel="stylesheet" />
    <style>${cssContent}</style>
  </head>
  <body>
    <div id="root"></div>
    <script>${jsContent}</script>
  </body>
</html>
`;

fs.mkdirSync(releaseDir, { recursive: true });
fs.writeFileSync(outFile, html, 'utf8');

const sizeKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`Standalone offline build written to ${path.relative(rootDir, outFile)} (${sizeKb} KB)`);
