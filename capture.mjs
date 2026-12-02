// EMBERGARDEN — capture.mjs. Serves game/ over HTTP on 127.0.0.1, drives
// headless Chromium from the local Playwright cache (swiftshader WebGL),
// and takes the 4 staged screenshots (1280x800 JPEG, each <= 256 KiB).
// Usage: node capture.mjs
import http from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/makefun-spot-the-difference-20261121/dev/node_modules/playwright-core');

const here = dirname(fileURLToPath(import.meta.url));
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

const SHOTS = [
  { name: '1-cover.jpg', shot: 'cover' },
  { name: '2-water.jpg', shot: 'water' },
  { name: '3-harvest.jpg', shot: 'harvest' },
  { name: '4-proof.jpg', shot: 'proof' },
];
const SEED = '14';

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
};

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer(async (req, res) => {
      try {
        const url = decodeURIComponent(req.url.split('?')[0]);
        const p = join(gameDir, url === '/' ? 'index.html' : url);
        if (!p.startsWith(gameDir)) { res.writeHead(403); res.end(); return; }
        const data = await readFile(p);
        res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' });
        res.end(data);
      } catch { res.writeHead(404); res.end('not found'); }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

async function main() {
  await mkdir(shotsDir, { recursive: true });
  const { srv, port } = await serve();
  const base = `http://127.0.0.1:${port}`;
  const errors = [];
  let browser;
  let code = 0;
  try {
    browser = await chromium.launch({
      args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
    });
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('pageerror', (e) => errors.push('pageerror: ' + String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

    for (const s of SHOTS) {
      await page.goto(`${base}/index.html?shot=${s.shot}&seed=${SEED}`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction('window.__shotReady === true', null, { timeout: 120000 });
      // The first WebGL frame after staging needs shader-compile time on
      // swiftshader — give it 2 s before the shutter.
      await page.waitForTimeout(2000);
      let size = 0;
      let quality = 82;
      for (const q of [82, 74, 64, 55]) {
        await page.screenshot({ path: join(shotsDir, s.name), type: 'jpeg', quality: q });
        size = (await stat(join(shotsDir, s.name))).size;
        quality = q;
        if (size <= 262144) break;
      }
      console.log('wrote', s.name, size, 'bytes', 'quality', quality, size <= 262144 ? 'OK' : 'OVER 256KiB');
      if (errors.length) { console.log('errors during', s.shot + ':'); errors.splice(0).forEach((e) => console.log('  ', e)); }
    }
  } catch (err) {
    console.error('CAPTURE FAILED:', err.message);
    code = 1;
  } finally {
    if (browser) await browser.close().catch(() => {});
    srv.close();
  }
  process.exit(code);
}

main();
