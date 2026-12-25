const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { DATA, COMPS } = require('../data.js');
const C = require('../calc.js'), I = require('../items.js'), P = require('../plan.js');
const ids = new Set(DATA.pieces.map((p) => p.id)), map = C.byId(DATA), name = (id) => map[id].name;
const m0 = () => ({ level: 7, own: {}, seen: {}, legends: [], ban: null, fish: false, talent: {}, pos: {}, foes: [], got: [] });

test('đồ: 76 món, không trùng, có ảnh, đủ tác dụng', () => {
  assert.equal(I.ITEMS.length, 76);
  assert.equal(new Set(I.ITEMS.map((x) => x.id)).size, 76);
  for (const x of I.ITEMS) { assert.ok(fs.existsSync(`${__dirname}/../${x.icon}`), x.icon); assert.ok(x.what && 'SABCDE'.includes(x.tier), x.id); }
});
test('mọi mã tướng, đồ, đội hình, tộc hệ trong items.js đều có thật', () => {
  const comps = new Set(COMPS.map((c) => c.id));
  for (const id of [...Object.keys(I.KIND), ...I.MASK]) assert.ok(ids.has(id), id);
  assert.deepEqual(Object.keys(I.PLANS).sort(), [...comps].sort());
  for (const [id, p] of Object.entries(I.PLANS)) {
    const board = new Set(COMPS.find((c) => c.id === id).board.map((q) => q[0]));
    for (const [who, l] of Object.entries(p.on)) { assert.ok(board.has(who), `${id}: ${who} không có trên bàn`); assert.ok(l.length <= P.MAX_ITEMS); for (const x of l) assert.ok(P.byItem[x], x); }
    for (const rar of I.RARITY) for (const x of p.want[rar]) assert.equal(P.byItem[x]?.rar, rar, `${id}: ${x}`);
  }
  for (const f of I.FOES) {
    for (const [x] of f.add) assert.ok(ids.has(x), x);
    for (const x of f.items) assert.ok(P.byItem[x], x);
    for (const x of [...f.good, ...f.bad]) assert.ok(comps.has(x), x);
    assert.ok(DATA.synergies[f.syn], f.syn);
  }
});
test('Cursed Vampire Mask chỉ đưa cho tướng không cần kỹ năng', () => {
  for (const p of Object.values(I.PLANS)) for (const [who, l] of Object.entries(p.on)) if (l.includes('vampire-mask')) assert.ok(I.MASK.includes(who), who);
});

test('kéo quân vào là tự đủ: xếp lại 9 bàn mẫu từ số không', () => {
  for (const s of COMPS) {
    const c = { id: 'moi', name: 'x', roll: 7, targets: {}, bridge: [], core: [], late: [], board: s.board, auto: Object.fromEntries(P.AUTO.map((k) => [k, true])) };
    const on = C.layout(DATA, c);
    P.applyAuto(DATA, c, on);
    assert.ok([6, 7, 9].includes(c.roll), s.id);
    const t = Object.keys(c.targets);
    assert.ok(t.length >= 2 && t.length <= 8, `${s.id}: ${t}`);
    for (const id of t) assert.notEqual(map[id].inShop, false, `${s.id}: ${name(id)} không bán trong shop`);
    assert.ok(c.core.length >= 1 && c.core.every((id) => on.some((x) => x.id === id)), s.id);
    assert.deepEqual(Object.keys(c.talent), ['15', '25', '35']);
    assert.ok(c.items[c.core[0]].length >= 3, s.id);
    if (c.srcBan) for (const x of on) assert.ok(!C.inGroup(map[x.id], c.srcBan), `${s.id}: cấm ${c.srcBan} chặn ${name(x.id)}`);
  }
});
test('tự điền: phần đã sửa tay không bị ghi đè', () => {
  const s = COMPS[0], c = { id: 'moi', roll: 8, targets: { bobo: 3 }, bridge: [], core: ['bobo'], late: [], board: s.board, items: { bobo: ['wooden-club'] }, auto: { talent: true } };
  P.applyAuto(DATA, c, C.layout(DATA, c));
  assert.deepEqual([c.roll, c.targets, c.core, c.items], [8, { bobo: 3 }, ['bobo'], { bobo: ['wooden-club'] }]);
  assert.ok(15 in c.talent);
  assert.equal(P.applyAuto(DATA, { targets: {}, auto: null }, []).auto, null);
});
test('bàn trống hoặc chỉ một quân thì không lỗi', () => {
  for (const board of [[], [['bobo', 0, 0]], [['soul-blade', 0, 0]], [['duke-janus', 0, 0]]]) {
    const c = { id: 'moi', roll: 7, targets: {}, bridge: [], core: [], late: [], board, auto: Object.fromEntries(P.AUTO.map((k) => [k, true])) };
    P.applyAuto(DATA, c, C.layout(DATA, c));
    P.wantOf(DATA, c, C.layout(DATA, c), ['mage']);
  }
});

test('đồ theo đội: chỉ quân trên bàn, bản sửa tay được ưu tiên', () => {
  const c = COMPS[0], on = C.layout(DATA, c);
  assert.ok(P.itemsOf(DATA, c, on)['dwarf-sniper'].includes('thor-hammer'));
  assert.equal(P.itemsOf(DATA, c, on.filter((x) => x.id !== 'dwarf-sniper'))['dwarf-sniper'], undefined);
  assert.deepEqual(P.itemsOf(DATA, { ...c, items: { siren: ['eternity'] } }, on), { siren: ['eternity'] });
});
test('khắc chế: món trị địch lên đầu, quân trị nhiều đội lên trước', () => {
  const c = COMPS[0], w = P.wantOf(DATA, c, C.layout(DATA, c), ['insect', 'civet']);
  assert.deepEqual([w.SR[0].id, w.SR[0].vs], ['twin-fangs', ['Insectoid', 'Civet']]);
  const x = P.counter(DATA, ['dragon', 'mage']);
  assert.equal(x.add[0].foes.length, 2);
  assert.deepEqual(P.counter(DATA, []), { add: [], items: [], foes: [] });
});
test('gợi ý đội hình theo quân, đồ, đội địch', () => {
  const top = (x) => P.recommend(DATA, { ...m0(), ...x }, COMPS)[0].comp.id;
  assert.equal(top({ own: { venom: 5, ronin: 3, hawk: 3 } }), 's-venom');
  assert.equal(top({ foes: ['wings'] }), 's-hunter');
  assert.equal(top({ foes: ['insect', 'shaman'] }), 's-knight');
  assert.ok(['s-dragon-god', 's-dragon-soul', 's-venom'].includes(top({ got: ['undead-pact'] })));
  const r = P.recommend(DATA, { ...m0(), foes: ['hunter'] }, COMPS).find((x) => x.comp.id === 's-hunter');
  assert.match(r.bad.join(), /Trùng tướng/);
  const old = m0(); delete old.foes; delete old.got;
  assert.equal(P.recommend(DATA, old, COMPS).length, COMPS.length);
});
