const test = require('node:test');
const assert = require('node:assert/strict');
const Sync = require('../sync.js');

const c = (id, name = id, roll = 7) => ({ id, name, roll, targets: { bobo: 3 }, bridge: [] });
const names = (r) => r.comps.map((x) => x.name);
test('gộp: mỗi máy sửa một đội, thêm, xóa', () => {
  const base = Sync.snap([c('a'), c('b'), c('d')]);
  const r = Sync.merge(base, [c('a', 'a sửa'), c('b'), c('moi1')], [c('a'), c('b', 'b sửa'), c('d'), c('moi2')]);
  assert.deepEqual(names(r).sort(), ['a sửa', 'b sửa', 'moi1', 'moi2']);
  assert.deepEqual(r.copies, []);
});
test('gộp: hai máy cùng sửa một đội thì giữ cả hai, gộp lại lần nữa không nhân thêm', () => {
  const base = Sync.snap([c('a')]), r = Sync.merge(base, [c('a', 'mình')], [c('a', 'kia')]);
  assert.deepEqual(names(r), ['kia', 'mình (bản khác)']);
  const again = Sync.merge(Sync.snap([c('a', 'kia')]), r.comps, [c('a', 'kia')]);
  assert.equal(again.comps.length, 2);
});
test('gộp: một bên xóa, một bên sửa thì giữ bản sửa', () => {
  const base = Sync.snap([c('a'), c('b')]);
  assert.deepEqual(names(Sync.merge(base, [c('b')], [c('a', 'a sửa'), c('b')])), ['a sửa', 'b']);
  assert.deepEqual(names(Sync.merge(base, [c('a', 'a sửa'), c('b')], [c('b')])).sort(), ['a sửa', 'b']);
});
test('máy mới chỉ có đội mẫu: nhận bản đã sửa, không tạo bản trùng', () => {
  const r = Sync.merge({}, [c('s-1'), c('s-2')], [c('s-1', 'đã sửa'), c('riêng')], [c('s-1'), c('s-2')]);
  assert.deepEqual(names(r), ['đã sửa', 'riêng']);
});
test('so sánh bỏ qua thứ tự khóa và phần trống, không bỏ số 0', () => {
  assert.equal(Sync.sig({ a: 1, b: [], n: '' }), Sync.sig({ a: 1 }));
  assert.equal(Sync.sig({ a: 1, b: 2 }), Sync.sig({ b: 2, a: 1 }));
  assert.notEqual(Sync.sig({ a: ['x', 0, 1] }), Sync.sig({ a: ['x', 1] }));
  assert.notEqual(Sync.sig({ a: 0 }), Sync.sig({}));
});
test('mã: đúng dạng, đọc được khi gõ tay', () => {
  const k = Sync.newCode();
  assert.match(k, /^[0-9A-HJKMNP-TV-Z]{16}$/);
  assert.equal(Sync.readCode(` ${Sync.showCode(k).toLowerCase()} `), k);
  assert.equal(Sync.readCode('O1IL-0000-0000-0000'), '0111000000000000');
  assert.equal(Sync.readCode('abc'), null);
});

// Kho giả, hiểu đúng các lệnh mà server dùng
function fakeStore() {
  const m = new Map(), hits = {};
  return { m, hits, run([op, ...a]) {
    if (op === 'HMGET') { const x = m.get(a[0]); return [x?.v ?? null, x?.d ?? null]; }
    if (op === 'EXPIRE') return 1;
    if (op === 'EVAL' && a[2].startsWith('ach:ip:')) return (hits[a[2]] = (hits[a[2]] || 0) + 1);
    if (op === 'EVAL') { const v = m.get(a[2])?.v ?? '0'; if (v !== a[3]) return -1; m.set(a[2], { v: String(+v + 1), d: a[4] }); return +v + 1; }
    throw new Error(op);
  } };
}
test('server: ghi, đọc, chặn ghi đè, mã sai, quá lớn, quá nhiều lần, chưa có kho', async () => {
  const { GET, POST } = await import('../api/sync.mjs'), store = fakeStore(), real = globalThis.fetch;
  const req = (method, code, body, ip = '1') => new Request('https://x.test/api/sync', { method, headers: { 'x-sync-code': code, 'x-real-ip': ip }, body: body && JSON.stringify(body) });
  const K = 'ABCD0123ABCD0123', data = { comps: [c('a')], db: null };
  assert.equal((await GET(req('GET', K))).status, 503);
  process.env.KV_REST_API_URL = 'https://store.test'; process.env.KV_REST_API_TOKEN = 't';
  globalThis.fetch = async (url, o) => new Response(JSON.stringify({ result: store.run(JSON.parse(o.body)) }));
  try {
    assert.deepEqual(await (await GET(req('GET', K))).json(), { ver: 0, data: null });
    assert.deepEqual(await (await POST(req('POST', K, { ver: 0, data }))).json(), { ver: 1 });
    assert.deepEqual(await (await GET(req('GET', K))).json(), { ver: 1, data });
    assert.equal((await POST(req('POST', K, { ver: 0, data }))).status, 409);
    assert.equal((await GET(req('GET', 'abc'))).status, 400);
    assert.equal((await POST(req('POST', K, { ver: 1, data: { comps: [] } }))).status, 400);
    assert.equal((await POST(req('POST', K, { ver: 1, data: { comps: [c('a', 'x'.repeat(210000))] } }))).status, 413);
    assert.ok(![...store.m.keys()].some((k) => k.includes(K)), 'kho không được giữ mã');
    let last; for (let i = 0; i < 61; i++) last = await GET(req('GET', K, null, '9'));
    assert.equal(last.status, 429);
  } finally { globalThis.fetch = real; delete process.env.KV_REST_API_URL; delete process.env.KV_REST_API_TOKEN; }
});
