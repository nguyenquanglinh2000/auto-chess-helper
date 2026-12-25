const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const at = (f) => path.join(__dirname, '..', f), read = (f) => fs.readFileSync(at(f), 'utf8');

test('sw.js lưu đủ mọi ảnh và mọi file mà trang dùng', () => {
  const sw = read('sw.js'), list = (n) => sw.match(new RegExp(`const ${n} = '([^']*)'`))[1].split(' '), names = (d) => fs.readdirSync(at(d)).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)).sort();
  assert.deepEqual(list('ART'), names('art'));
  assert.deepEqual(list('SYN'), names('art/syn'));
  assert.deepEqual(list('ITEM'), names('art/item'));
  const files = sw.match(/const FILES = \[(.*)\]/)[1].split(', ').map((x) => x.slice(1, -1));
  for (const f of files) assert.ok(f === './' || fs.existsSync(at(f)), f);
  for (const [, f] of read('index.html').matchAll(/(?:script src|rel="stylesheet" href)="([^":]+)"/g)) assert.ok(files.includes(f), `thiếu ${f}`);
});
test('manifest trỏ tới icon có thật', () => {
  for (const i of JSON.parse(read('manifest.webmanifest')).icons) assert.ok(fs.existsSync(at(i.src)), i.src);
});
