const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { DATA, COMPS } = require('../data.js');
const C = require('../calc.js'), I = require('../items.js'), P = require('../plan.js'), G = require('../guide.js');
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

test('kéo quân vào là tự đủ: xếp lại mọi bàn mẫu từ số không', () => {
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
test('hướng dẫn: đội mẫu nào cũng đủ giai đoạn, nối nhau từ vòng 1, đủ lên cấp, roll, cấm, gom, đồ, talent', () => {
  assert.deepEqual(Object.keys(G.GUIDES).sort(), COMPS.map((c) => c.id).sort());
  for (const g of [...Object.values(G.GUIDES).map((x) => x.steps), ...Object.values(G.BY_ROLL)]) {
    assert.equal(g[0].r[0], 1);
    for (let k = 1; k < g.length; k++) assert.equal(g[k].r[0], g[k - 1].r[1] + 1, g[k].at);
    for (const x of g) for (const k of ['at', 'head', 'up', 'roll', 'play']) assert.ok(x[k], `${x.at}: ${k}`);
  }
  for (const c of COMPS) {
    const l = P.stages(DATA, c, C.layout(DATA, c), [], COMPS), all = (k) => l.flatMap((x) => x[k]);
    assert.ok(P.guideOf(c, COMPS), c.id);
    assert.deepEqual(all('talents').map((t) => t.r), [5, 15, 25, 35], c.id);
    assert.deepEqual(l.filter((x) => x.ban).map((x) => x.ban.group), [c.noBan ? null : c.srcBan], c.id);
    for (const id of Object.keys(c.targets)) assert.ok(all('gom').some((x) => x.id === id), `${c.id}: ${id}`);
    for (const r of ['N', 'R', 'SR', 'SSR']) assert.ok(all('items').some((x) => x.rar === r), `${c.id}: ${r}`);
    for (const f of Object.keys(G.GUIDES[c.id].vs)) assert.ok(P.byFoe[f], f);
  }
});
test('hướng dẫn: đội tự tạo dùng nhịp chung, đội mẫu sửa cấm và talent thì theo bản sửa', () => {
  const mine = { ...COMPS[0], id: 'moi' }, on = C.layout(DATA, mine);
  assert.equal(P.guideOf(mine, COMPS), null);
  assert.ok(P.stages(DATA, mine, on, [], COMPS).length >= 3);
  const x = P.stages(DATA, { ...COMPS[0], srcBan: 'Cave', talent: { 15: 1, 25: 0, 35: 1 } }, on, [], COMPS);
  assert.equal(x.find((y) => y.ban).ban.group, 'Cave');
  assert.deepEqual(x.flatMap((y) => y.talents).slice(1).map((t) => t.side), [1, 0, 1]);
  const vs = P.stages(DATA, COMPS[0], on, ['insect'], COMPS).flatMap((y) => y.items).find((y) => y.rar === 'SR');
  assert.equal(vs.list[0].id, 'twin-fangs');
});
test('đấu: không bao giờ khuyên bỏ chủ lực hay tướng cần gom, đồ đeo cho quân có trên bàn', () => {
  for (const c of COMPS) for (const f of I.FOES) {
    const on = C.layout(DATA, c), d = P.duel(DATA, c, on, f.id, COMPS), has = new Set(on.map((x) => x.id));
    for (const x of d.add) { assert.equal(x.on, has.has(x.id)); if (x.swap) assert.ok(has.has(x.swap.out) && !c.targets[x.swap.out] && !c.core.includes(x.swap.out)); }
    for (const x of d.items) assert.ok(!x.who || has.has(x.who));
  }
  assert.equal(P.duel(DATA, COMPS[0], [], 'khong-co', COMPS), null);
});
test('nên chơi đội nào: dấu hiệu đúng mã, theo đúng căn cứ của nguồn', () => {
  assert.deepEqual(Object.keys(G.SIGNS).sort(), COMPS.map((c) => c.id).sort());
  for (const [id, s] of Object.entries(G.SIGNS)) {
    for (const x of s.items || []) assert.ok(P.byItem[x], `${id}: ${x}`);
    for (const x of s.ups || []) assert.ok(map[x].cost < 5, `${id}: ${x}`);
    for (const x of [...(s.fives || []), ...(s.avoid || [])]) assert.equal(map[x].cost, 5, `${id}: ${x}`);
    for (const x of s.need || []) assert.ok(s.items?.includes(x) || s.fives?.includes(x), `${id}: ${x}`);
  }
  const l = P.signList(DATA, COMPS, COMPS), ask = (x) => P.suggest(DATA, { items: [], fives: [], ups: [], relic: '', low: false, foes: [], ...x }, COMPS, COMPS), top = (x) => ask(x)[0].comp.id;
  assert.ok(l.items.includes('mother-egg') && l.fives.includes('helicopter') && l.ups.includes('light-blade'));
  assert.equal(top({ items: ['mother-egg'], relic: 'tien' }), 's-insect');
  assert.equal(top({ items: ['dwarf-oath'], ups: ['light-blade'], relic: 'gom' }), 's-knight');
  assert.equal(top({ items: ['dwarf-oath'], ups: ['dwarf-sniper'], relic: 'gom' }), 's-hunter');
  assert.equal(top({ items: ['undead-pact'], fives: ['god-of-thunder'], relic: 'tien' }), 's-dragon-god');
  assert.equal(top({ items: ['undead-pact'], ups: ['venom'], relic: 'gom' }), 's-venom');
  assert.equal(top({ ups: ['thunder-spirit'], low: true }), 's-mage');
  assert.equal(top({ ups: ['swordman'], relic: 'gom' }), 's-cave');
  assert.equal(top({ ups: ['swordman'], relic: 'tien' }), 's-warrior');
  assert.equal(top({ fives: ['helicopter'], items: ['dwarf-oath'], relic: 'tien' }), 's-heli');
  assert.equal(top({ fives: ['empress-light'], relic: 'tien' }), 's-civet');
  assert.notEqual(top({ fives: ['empress-light', 'helicopter'], relic: 'tien' }), 's-civet');
  assert.ok(!ask({}).some((x) => x.comp.id === 's-primordial'));
  for (const x of ask({ relic: 'tien' })) if (G.SIGNS[x.comp.id].need) assert.ok(x.miss.length && x.score < 0, x.comp.id);
  const mine = { ...COMPS[0], id: 'moi' };
  assert.equal(P.suggest(DATA, { items: [], fives: [], ups: ['bobo'], relic: '', low: false, foes: [] }, [mine], COMPS)[0].why.length, 1);
});
test('mọi tướng đều có vai trò và chọn được trong bảng Nên chơi đội nào', () => {
  assert.deepEqual(Object.keys(G.ROLES).sort(), DATA.pieces.map((p) => p.id).sort());
  for (const r of Object.values(G.ROLES)) assert.ok('tcdhs'.includes(r.tag) && r.text.length > 3);
  const l = P.signList(DATA, COMPS, COMPS);
  assert.equal(l.ups.length + l.fives.length, DATA.pieces.length - 1);
});
test('chủ lực: giai đoạn nào cũng nhắc, đồ của chủ lực đứng trước, cấm không chặn chủ lực', () => {
  assert.deepEqual(Object.keys(G.CORES).sort(), COMPS.map((c) => c.id).sort());
  for (const c of COMPS) {
    const on = C.layout(DATA, c), b = P.banInfo(DATA, c, on), gear = P.itemsOf(DATA, c, on), r = P.roster(DATA, c, on);
    for (const id of G.CORES[c.id].temp || []) assert.ok(map[id], `${c.id}: ${id}`);
    for (const s of P.stages(DATA, c, on, [], COMPS)) { assert.equal(s.core.ids[0], c.core[0]); assert.ok(s.core.text.length > 10); }
    assert.ok(!b.group || !b.keep.includes(b.group), c.id);
    assert.equal(!!b.group, !c.noBan);
    const want = P.wantOf(DATA, c, on);
    for (const rar of I.RARITY) { const mine = want[rar].filter((x) => x.who).map((x) => c.core.some((id) => gear[id]?.includes(x.id))); assert.ok(!mine.includes(true) || mine[0], `${c.id} ${rar}`); }
    // Không quân nào của đội bị bỏ sót
    const all = [...r.core, ...r.guard, ...r.help, ...r.spare].map((x) => x.id);
    assert.deepEqual(all.sort(), [...new Set([...on.map((x) => x.id), ...Object.keys(c.targets), ...c.bridge])].sort(), c.id);
  }
});
test('cách dùng chủ lực: mọi chủ lực của đội mẫu có bài riêng, mã đúng, lưu ý đổi theo địch', () => {
  for (const id of new Set(COMPS.flatMap((c) => c.core))) assert.ok(G.HERO[id], id);
  for (const [id, h] of Object.entries(G.HERO)) {
    assert.ok(map[id] && h.tips.length && h.fear, id);
    for (const [x, why] of h.items) assert.ok(P.byItem[x] && why, `${id}: ${x}`);
    for (const x of h.mates) assert.ok(map[x] && x !== id, `${id}: ${x}`);
    for (const x of Object.keys(h.vs || {})) assert.ok(P.byFoe[x], `${id}: ${x}`);
  }
  for (const k of Object.keys(P.KINDS)) assert.ok(G.HERO_KIND[k].tips.length, k);
  for (const c of COMPS) for (const id of c.core) {
    const on = C.layout(DATA, c), x = P.heroOf(DATA, c, on, id);
    assert.ok(x.own && x.rows.length, id);
    assert.ok(!x.more.some((y) => x.items.some((z) => z.id === y.id)), id);
  }
  const c = COMPS.find((x) => x.id === 's-heli'), on = C.layout(DATA, c);
  assert.equal(P.heroOf(DATA, c, on, 'helicopter').vs.length, 0);
  assert.equal(P.heroOf(DATA, c, on, 'helicopter', ['hunter', 'mage']).vs[0].name, 'Hunter');
  assert.equal(P.heroOf(DATA, c, on, 'bobo').own, false);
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
