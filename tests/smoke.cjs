const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript' };
const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const file = path.join(root, pathname === '/' ? 'index.html' : pathname);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404); res.end(); return;
  }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'text/plain' });
  fs.createReadStream(file).pipe(res);
});

test('V1 responsive navigation, gallery and private email draft', async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  let browser;
  try {
    browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH, args: ['--no-sandbox'] } : {})
    });
    for (const width of [1200, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 920 } });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      for (const route of ['index.html', 'creations.html', 'about.html', 'contact.html']) {
        assert.equal((await page.goto(base + '/' + route)).status(), 200);
        assert.equal(await page.locator('h1').count(), 1);
        assert.equal(await page.locator('nav[aria-label="Main navigation"] a[aria-current="page"]').count(), 1);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      }
      await page.goto(base + '/index.html');
      if (width === 390) {
        assert.equal(await page.locator('#site-nav').isVisible(), false);
        await page.getByRole('button', { name: 'Menu' }).click();
      }
      await page.locator('#site-nav').getByRole('link', { name: 'Our Creations' }).click();
      assert.equal(await page.locator('#gallery .creation-card:visible').count(), 6);
      await page.getByRole('button', { name: 'Candy apples', exact: true }).click();
      assert.equal(await page.locator('#gallery .creation-card:visible').count(), 1);
      await page.locator('#gallery [data-category="apples"]').getByRole('link').click();
      assert.equal(await page.locator('#category').inputValue(), 'apples');
      await page.getByRole('button', { name: 'Prepare inquiry' }).click();
      assert.equal(await page.locator('#draft-panel').isVisible(), false);
      await page.locator('#name').fill('Test Customer');
      await page.locator('#email').fill('test@example.com');
      await page.locator('#details').fill('A red candy apple dessert table.');
      let externalRequests = [];
      page.on('request', req => { if (!req.url().startsWith(base)) externalRequests.push(req.url()); });
      await page.getByRole('button', { name: 'Prepare inquiry' }).click();
      assert.equal(await page.locator('#draft-panel').isVisible(), true);
      assert.match(await page.locator('#draft-status').innerText(), /Nothing has been sent/);
      assert.match(await page.locator('#draft-text').inputValue(), /Candy apples/);
      assert.match(await page.locator('#email-draft').getAttribute('href'), /^mailto:cakesnthings735@gmail\.com\?/);
      assert.deepEqual(externalRequests, []);
      assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});
