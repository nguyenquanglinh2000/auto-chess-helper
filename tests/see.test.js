const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), zlib = require('node:zlib');
const { DATA } = require('../data.js');
const See = require('../see.js');
const T = See.load(require('../see-data.js'));

// Khung hình thật, đã cắt chỉ còn thanh trên cùng và dải shop.
const frame = (n) => {
  const b = zlib.gunzipSync(fs.readFileSync(`${__dirname}/frames/${n}.rgb.gz`)), data = new Uint8ClampedArray(1220 * 620 * 4).fill(255);
  for (let i = 0; i < 1220 * 620; i++) for (let c = 0; c < 3; c++) data[i * 4 + c] = b[i * 3 + c];
  return { data, width: 1220, height: 620 };
};
const std = { cx: 610, y: 232.5, u: 1 };

test('tự tìm shop và đọc đúng 5 tướng, giá, vòng, vàng, cấp', () => {
  const f = frame(1), g = See.locate(f, T, false), r = See.read(f, g, T, DATA.pieces);
  assert.deepEqual(r.shop.map((x) => x.ids), [['penitent-bishop'], ['gem-artisan'], ['sun-chaser-samurai'], ['fortune-teller'], ['the-source']]);
  assert.deepEqual(r.shop.map((x) => x.price), [1, 2, 1, 1, 1]);
  assert.deepEqual([r.round, r.gold, r.level], [11, 53, 6]);
});

test('shop đóng: không bịa ra tướng, vẫn đọc được vòng, vàng, cấp', () => {
  for (const [n, want] of [[2, [16, 50, 8]], [3, [21, 63, 9]], [4, [35, 86, 11]]]) {
    const f = frame(n), r = See.read(f, std, T, DATA.pieces);
    assert.equal(See.locate(f, T, false), null);
    assert.equal(r.shop, null);
    assert.deepEqual([r.round, r.gold, r.level], want);
  }
});

test('nhớ vị trí shop theo tỉ lệ khung hình, khác tỉ lệ thì bỏ', () => {
  const p = See.pack({ ...std, w: 1220, h: 620 }), g = See.unpack(p, 1830, 930);
  assert.deepEqual([g.cx, g.y, g.u].map((x) => Math.round(x * 100) / 100), [915, 348.75, 1.5]);
  assert.equal(See.unpack(p, 1024, 768), null);
  assert.equal(See.unpack(undefined, 1220, 620), null);
});

test('nhận ra khung hình đen', () => {
  const black = { data: new Uint8ClampedArray(1220 * 620 * 4), width: 1220, height: 620 };
  assert.equal(!!See.dark(black), true);
  assert.equal(!!See.dark(frame(1)), false);
});

const shop = (...ids) => ids.map((id) => id && { ids: [id], price: 1 });
const run = (steps) => { const st = {}; return steps.flatMap((r) => [0, 1].flatMap(() => See.track(st, { round: 11, ...r }, () => 1))).map((x) => `${x.type} ${x.id}`); };
test('đoán lượt mua: chỉ cộng khi thẻ biến mất và vàng giảm đúng giá', () => {
  const a = shop('bobo', 'hawk', 'bobo'), b = shop(null, 'hawk', 'bobo');
  assert.deepEqual(run([{ shop: a, gold: 20 }, { shop: b, gold: 19 }]), ['buy bobo']);
  assert.deepEqual(run([{ shop: a, gold: 20 }, { shop: b, gold: 20 }, { shop: b, gold: 19 }]), ['buy bobo'], 'thẻ biến mất trước');
  assert.deepEqual(run([{ shop: a, gold: 20 }, { shop: a, gold: 19 }, { shop: b, gold: 19 }]), ['buy bobo'], 'vàng giảm trước');
  assert.deepEqual(run([{ shop: a, gold: 20 }, { shop: null, gold: 20 }, { shop: a, gold: 20 }]), [], 'đóng mở shop');
  assert.deepEqual(run([{ shop: a, gold: 20 }, { shop: shop('hawk', 'unicorn', null), gold: 18 }]), [], 'đổi shop');
  assert.deepEqual(run([{ shop: a, gold: 20 }, { shop: b, gold: 19, round: 12 }]), [], 'sang vòng mới');
  assert.deepEqual(run([{ shop: a, gold: 20 }, ...Array(4).fill({ shop: b, gold: 15 })]), ['maybe bobo'], 'không khớp vàng thì hỏi lại');
  assert.deepEqual(run([{ shop: a, gold: 20 }, ...Array(4).fill({ shop: b, gold: 20 })]), [], 'bị che chuột');
});
