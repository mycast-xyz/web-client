// Isolated headless checks: no desktop input, real credentials or public chat writes.
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
const require = createRequire(import.meta.url);
const kitRequire = createRequire(require.resolve('@sveltejs/kit/package.json'));
const pluginFolder = dirname(kitRequire.resolve('@sveltejs/vite-plugin-svelte/package.json'));
const { svelte, vitePreprocess } = await import(
  pathToFileURL(resolve(pluginFolder, 'src/index.js')).href
);
const folder = dirname(fileURLToPath(import.meta.url));
const environment = {
  name: 'isolated-kit-environment',
  resolveId(id) {
    if (id === '$app/environment') return '\0video-test-environment';
  },
  load(id) {
    if (id === '\0video-test-environment')
      return 'export const browser=true; export const dev=true; export const building=false; export const version="test";';
  }
};
const server = await createServer({
  configFile: false,
  root: folder,
  plugins: [environment, svelte({ configFile: false, preprocess: vitePreprocess() })],
  server: { host: '127.0.0.1', port: 0, fs: { allow: [resolve(folder, '../..')] } }
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ headless: true, channel: 'msedge' });
  const page = await browser.newPage({
      viewport: { width: 500, height: 650 },
      acceptDownloads: true
    }),
    errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.route('**/missing-weather.png', (route) => route.fulfill({ status: 404, body: '' }));
  await page.route('**/valid-weather.svg', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><circle cx="32" cy="32" r="20" fill="orange"/></svg>'
    })
  );
  const address = server.httpServer.address();
  await page.goto('http://127.0.0.1:' + address.port + '/weather.html');
  await page.locator('#weather .symbol svg').waitFor();
  await page.waitForFunction(() => document.querySelector('#repaired img')?.naturalWidth > 0);
  assert.equal(await page.locator('#repaired .reading span').innerText(), '비');
  assert.equal(await page.locator('#weather .location').innerText(), '서울');
  assert.equal(await page.locator('#weather strong').innerText(), '8.4°C');
  assert.equal(await page.locator('#weather .feels-like').innerText(), '체감 8.4°C');
  assert.equal(await page.locator('#normal .missing-image').count(), 1);
  for (const width of [280, 400, 640]) {
    await page.setViewportSize({ width, height: 600 });
    for (const id of ['weather', 'long'])
      assert.ok(
        await page
          .locator('#' + id + ' .weather-card')
          .evaluate((e) => e.scrollWidth <= e.clientWidth)
      );
  }
  await page.setViewportSize({ width: 400, height: 510 });
  await page.locator('#repaired').screenshot({ path: '../weather-card-preview.png' });
  await page.getByRole('button', { name: '아이콘 변경' }).click();
  await page.waitForFunction(() => document.querySelector('#weather img')?.naturalWidth > 0);
  assert.equal(await page.locator('#weather .symbol svg').count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    'PASS: failed icon fallback, clean weather labels, narrow/normal/wide layout, icon replacement, generic card fallback.'
  );
} finally {
  await browser?.close();
  await server.close();
}
