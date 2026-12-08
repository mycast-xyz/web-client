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
  let uploads = 0,
    cancels = 0,
    downloads = 0,
    expired = false;
  const id = '12345678-1234-1234-1234-123456789abc';
  await page.route('https://mycast.xyz:9011/file/**', async (route) => {
    const r = route.request(),
      u = r.url(),
      headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
      };
    if (r.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    let json = {};
    if (u.endsWith('/policy')) json = { maxBytes: 250 * 1024 * 1024 };
    else if (r.method() === 'POST') {
      assert.equal(r.headers().authorization, 'Bearer test-session');
      json = { token: 'a'.repeat(64) };
    } else if (r.method() === 'PUT') {
      uploads++;
      assert.equal(r.postDataBuffer().toString(), 'sample');
      json = { id };
    } else if (r.method() === 'DELETE') {
      if (!u.includes('/uploads/')) cancels++;
    } else if (u.endsWith('/info'))
      json = {
        id,
        name: '회의 자료.zip',
        bytes: 20480,
        expires: expired ? Date.now() - 1000 : Date.now() + 3600000
      };
    else if (u.endsWith('/download')) {
      downloads++;
      return route.fulfill({
        status: 200,
        headers: { ...headers, 'Content-Disposition': 'attachment; filename="sample.zip"' },
        contentType: 'application/octet-stream',
        body: 'sample'
      });
    }
    return route.fulfill({
      status: r.method() === 'POST' || r.method() === 'PUT' ? 201 : 200,
      headers,
      contentType: 'application/json',
      body: JSON.stringify(json)
    });
  });
  await page.goto('http://127.0.0.1:' + server.httpServer.address().port + '/file.html');
  try {
    await page.getByRole('link', { name: '회의 자료.zip 다운로드' }).waitFor();
  } catch (e) {
    console.log('PAGE ERRORS', errors);
    console.log(await page.locator('body').innerText());
    throw e;
  }
  assert.equal(downloads, 0);
  await page
    .locator('input[type=file]')
    .setInputFiles({
      name: '자료.zip',
      mimeType: 'application/zip',
      buffer: Buffer.from('sample')
    });
  await page.getByRole('button', { name: '업로드', exact: true }).click();
  await page.getByText('업로드 완료. 보내기를 눌러 채팅에 올리세요.').waitFor();
  assert.equal(await page.locator('#sent').textContent(), '');
  await page.getByRole('button', { name: '보내기', exact: true }).click();
  assert.match(await page.locator('#sent').textContent(), /\/file\/.+\/view$/);
  assert.equal(uploads, 1);
  assert.equal(cancels, 0);
  await page
    .locator('input[type=file]')
    .setInputFiles({
      name: '자료.zip',
      mimeType: 'application/zip',
      buffer: Buffer.from('sample')
    });
  await page.getByRole('button', { name: '업로드', exact: true }).click();
  await page.getByText('업로드 완료. 보내기를 눌러 채팅에 올리세요.').waitFor();
  await page.getByRole('button', { name: '취소', exact: true }).click();
  await page.waitForFunction(() => !document.querySelector('.file-upload'));
  assert.equal(cancels, 1);
  const waiting = page.waitForEvent('download');
  await page.getByRole('link', { name: '회의 자료.zip 다운로드' }).click();
  const download = await waiting;
  assert.equal(download.suggestedFilename(), 'sample.zip');
  assert.equal(downloads, 1);
  await page.locator('.uploaded-file').screenshot({ path: '../file-card-preview.png' });
  expired = true;
  await page.reload();
  await page.getByText('보관 기간이 만료된 파일입니다.').waitFor();
  assert.equal(await page.getByRole('link', { name: '회의 자료.zip 다운로드' }).count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    'PASS: real file upload/send/cancel UI; no automatic download; explicit download; card screenshot.'
  );
} finally {
  await browser?.close();
  await server.close();
}
