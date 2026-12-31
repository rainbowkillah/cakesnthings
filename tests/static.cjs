const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const pages = ['index.html', 'creations.html', 'about.html', 'contact.html'];
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('every page declares responsive metadata, one main heading and valid local navigation/assets', () => {
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /^<!doctype html>/i);
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<meta name="viewport"/);
    assert.equal((html.match(/<h1>/g) || []).length, 1);
    assert.match(html, /<main id="main"/);
    assert.ok(html.includes('href="' + page + '" aria-current="page"'));
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const dest = match[1];
      if (/^(mailto:|https?:|#)/.test(dest)) continue;
      const local = dest.split(/[?#]/)[0];
      assert.ok(fs.existsSync(path.join(root, local)), page + ': missing ' + dest);
    }
  }
});
test('gallery has six category choices and every inquiry link has a corresponding select option', () => {
  const gallery = read('creations.html');
  const contact = read('contact.html');
  const categories = [...gallery.matchAll(/data-category="([^"]+)"/g)].map(x => x[1]);
  assert.equal(new Set(categories).size, 6);
  for (const category of categories) {
    assert.ok(gallery.includes('data-filter="' + category + '"'));
    assert.ok(gallery.includes('contact.html?category=' + category));
    assert.ok(contact.includes('value="' + category + '"'));
  }
});
test('client data is not posted or persisted; form stays hidden until JS initializes', () => {
  const contact = read('contact.html');
  const script = read('assets/js/site.js');
  assert.match(contact, /<form id="inquiry-form" novalidate hidden>/);
  assert.match(script, /event\.preventDefault\(\)/);
  assert.match(script, /form\.hidden = false/);
  assert.match(script, /mailto:cakesnthings735@gmail\.com/);
  assert.doesNotMatch(script, /(?:fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage)/);
  assert.match(contact, /Nothing has been sent/);
  assert.match(read('assets/css/site.css'), /@media\(max-width:650px\)/);
});
