const test = require('node:test');
const assert = require('node:assert/strict');
const { DATA, COMPS } = require('../data.js');
const C = require('../calc.js');

const match = (o = {}) => ({ level: 6, own: {}, seen: {}, legends: [], ban: null, fish: false, ...o });
const P = C.byId(DATA);
// Đội hình cố định cho test, không phụ thuộc đội hình mẫu theo mùa.
const FIX = {
  beast: { roll: 8, targets: { razorclaw: 3, venomancer: 2 }, bridge: ['space-walker'] },
  bomber: { roll: 4, targets: { 'heaven-bomber': 3, 'god-of-war': 3, 'stone-spirit': 3 }, bridge: ['ripper'] },
};
const comp = (id) => FIX[id];
const allLegends = DATA.pieces.filter((p) => p.cost === 5).map((p) => p.id);
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} != ${b}`);

test('tỉ lệ shop mỗi cấp cộng đúng 100%', () => {
  for (const row of Object.values(DATA.odds)) assert.equal(row.reduce((a, b) => a + b), 100);
});

test('cấm Insectoid tốn 8G với 2 tướng 3G và 2 tướng 4G', () => {
  assert.equal(C.banCost(DATA, match(), 'Insectoid'), 8);
  assert.deepEqual(DATA.pieces.filter((p) => C.inGroup(p, 'Insectoid')).map((p) => p.cost), [3, 3, 4, 4]);
});

test('giá cấm khớp nguồn 10/2025 ở các nhóm ít đổi, trước và sau khi lộ 5G', () => {
  const cases = { Dwarf: [2, 4], Civet: [2, 4], Human: [14, 16], Cave: [10, 14], Pandaman: [10, 10], Feathered: [20, 24] };
  for (const [g, [lo, hi]] of Object.entries(cases)) {
    assert.equal(C.banCost(DATA, match(), g), lo, g);
    assert.equal(C.banCost(DATA, match({ legends: allLegends }), g), hi, g);
  }
});

test('tổng xác suất mọi tướng cùng giá bằng tỉ lệ của giá đó', () => {
  const m = match({ level: 8, own: { razorclaw: 3 }, seen: { siren: 4 } });
  for (const cost of [1, 2, 3, 4]) {
    const sum = DATA.pieces.filter((p) => p.cost === cost).reduce((s, p) => s + C.slotChance(DATA, m, p), 0);
    near(sum, DATA.odds[8][cost - 1] / 100);
  }
});

test('5G: 10 tướng đã lộ chia nhau đúng tỉ lệ 5G', () => {
  const legends = allLegends.filter((id) => P[id].inShop !== false).slice(0, 10);
  const m = match({ level: 9, legends });
  near(legends.reduce((s, id) => s + C.slotChance(DATA, m, P[id]), 0), 0.03);
});

test('cấm nhóm làm tăng tỉ lệ tướng cùng giá, không đổi giá khác', () => {
  const m = match({ level: 8 });
  const rate = (id, ban) => C.slotChance(DATA, m, P[id], { ban });
  assert.ok(rate('razorclaw', 'Insectoid') > rate('razorclaw', null));
  near(rate('ripper', 'Insectoid'), rate('ripper', null));
  assert.equal(rate('spider-queen', 'Insectoid'), 0);
});

test('đối thủ giữ nhiều bản thì cảnh báo và tỉ lệ giảm', () => {
  const info = (n) => C.targetInfo(DATA, match({ level: 8, seen: { razorclaw: n } }), P.razorclaw, 3);
  assert.equal(info(0).status, 'ok');
  assert.equal(info(2).status, 'tight');
  assert.equal(info(4).status, 'out');
  assert.ok(info(4).chance < info(0).chance);
});

test('đủ bản thì xong, shopsNeeded bằng 0', () => {
  const t = C.targetInfo(DATA, match({ own: { razorclaw: 9 } }), P.razorclaw, 3);
  assert.equal(t.status, 'done');
  assert.equal(t.shops, 0);
});

test('số lượt shop trung bình khớp mô phỏng', () => {
  const m = match({ level: 6 });
  const p = P['dark-lord'];
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  let shops = 0;
  const runs = 4000;
  for (let r = 0; r < runs; r++) {
    for (let got = 0; got < 3;) {
      shops++;
      for (let s = 0; s < DATA.slots && got < 3; s++) if (rnd() < C.slotChance(DATA, m, p, { extra: got })) got++;
    }
  }
  const expected = C.shopsNeeded(DATA, m, p, 2);
  assert.ok(Math.abs(shops / runs / expected - 1) < 0.06, `${shops / runs} so với ${expected}`);
});

test('gợi ý cấm không chứa nhóm có tướng cần, đẩy nhóm có tướng chuyển tiếp xuống cuối', () => {
  for (const c of COMPS) {
    const bans = C.rankBans(DATA, match({ level: c.roll }), c);
    assert.ok(bans.length >= 3, c.id);
    for (const b of bans) for (const id of Object.keys(c.targets)) assert.ok(!C.inGroup(P[id], b.group));
    const firstWarn = bans.findIndex((b) => b.warn.length);
    if (firstWarn >= 0) assert.ok(bans.slice(firstWarn).every((b) => b.warn.length));
  }
});

test('Fishing Prohibited: cấm miễn phí', () => {
  assert.ok(C.rankBans(DATA, match({ fish: true }), comp('beast')).every((b) => b.cost === 0 && b.breakEven === 0));
});

test('kết luận: dưới cấp roll thì lên cấp, đúng cấp thì roll, đủ bài thì xong', () => {
  const c = comp('beast');
  assert.equal(C.verdict(DATA, match({ level: 6 }), c).action, 'level');
  assert.equal(C.verdict(DATA, match({ level: 8 }), c).action, 'roll');
  assert.equal(C.verdict(DATA, match({ level: 8, own: { razorclaw: 9, venomancer: 3 } }), c).action, 'done');
});

test('đang cấm đúng nhóm tốt nhất thì không khuyên đổi', () => {
  const c = comp('beast');
  const best = C.verdict(DATA, match({ level: 8, fish: true }), c).ban;
  assert.ok(best);
  assert.equal(C.verdict(DATA, match({ level: 8, ban: best.group }), c).ban, null);
});

test('dự tính xem ít shop thì không đáng cấm', () => {
  const c = comp('beast');
  assert.equal(C.verdict({ ...DATA, horizon: 5 }, match({ level: 8 }), c).ban, null);
  assert.ok(C.verdict({ ...DATA, horizon: 80 }, match({ level: 8 }), c).ban);
});

test('đang cấm trúng tướng mình cần thì báo blocked', () => {
  assert.equal(C.verdict(DATA, match({ level: 8, ban: 'Beast' }), comp('beast')).blocked, true);
});

test('chưa tới cấp 4 thì chưa khuyên cấm, trừ khi cấm miễn phí', () => {
  const c = comp('bomber');
  assert.equal(C.verdict(DATA, match({ level: 2 }), c).ban, null);
  assert.ok(C.verdict(DATA, match({ level: 2, fish: true }), c).ban);
  assert.ok(C.verdict(DATA, match({ level: 4 }), c).ban);
});

test('Undead không ra trong shop và không chiếm tỉ lệ', () => {
  const m = match({ level: 8 });
  const undead = DATA.pieces.filter((p) => p.race.includes('Undead'));
  assert.equal(undead.length, 14);
  for (const p of undead) assert.equal(C.slotChance(DATA, m, p), 0);
  assert.equal(C.targetInfo(DATA, m, P.umbra, 2).status, 'noShop');
  assert.ok(!C.rankBans(DATA, m, comp('beast')).some((b) => b.group === 'Undead'));
});

test('nhóm nguồn khuyên cấm nằm trong nửa đầu danh sách gợi ý của mọi đội hình mẫu', () => {
  for (const c of COMPS.filter((x) => !x.noBan)) {
    const bans = C.rankBans(DATA, match({ level: c.roll }), c);
    const rank = bans.findIndex((b) => b.group === c.srcBan);
    assert.ok(rank >= 0 && rank < bans.length / 2, `${c.name}: hạng ${rank + 1}`);
  }
});

test('mọi tướng đều có art trong thư mục', () => {
  const fs = require('node:fs');
  for (const p of DATA.pieces) assert.ok(fs.existsSync(`${__dirname}/../${p.icon}`), p.name);
});

const has = (b, id) => b.some((x) => x.id === id);
test('bàn cờ mẫu: đủ 9-10 quân, có mọi tướng chủ lực, không trùng ô, không dính nhóm nguồn khuyên cấm', () => {
  for (const c of COMPS) {
    const b = C.layout(DATA, c);
    assert.ok(b.length >= 9 && b.length <= 10 && b.length === c.board.length, c.name);
    assert.equal(new Set(b.map((x) => `${x.r},${x.c}`)).size, b.length);
    assert.equal(new Set(b.map((x) => x.key)).size, b.length);
    for (const x of b) assert.ok(P[x.id] && x.r >= 0 && x.r < 4 && x.c >= 0 && x.c < 8 && !C.inGroup(P[x.id], c.srcBan), x.id);
    for (const id of Object.keys(c.targets)) assert.ok(has(b, id), `${c.name} thiếu ${id}`);
    for (const x of b) assert.ok(c.targets[x.id] || c.bridge.includes(x.id), x.id);
  }
});

test('bàn cờ: chuyển, bỏ ra, thêm vào trong trận', () => {
  const c = COMPS.find((x) => x.id === 's-hunter');
  const b = C.layout(DATA, c, { 'dwarf-sniper': [1, 1], bobo: null, ronin: [0, 3] });
  assert.deepEqual(b.find((x) => x.id === 'dwarf-sniper'), { key: 'dwarf-sniper', id: 'dwarf-sniper', r: 1, c: 1 });
  assert.ok(!has(b, 'bobo') && has(b, 'ronin') && has(b, 'spider-queen'));
  assert.equal(new Set(b.map((x) => `${x.r},${x.c}`)).size, b.length, 'quân bị chiếm ô phải nhường sang ô trống');
});

test('đội hình tự tạo: tự xếp cận chiến lên trước, tầm xa ra sau', () => {
  const b = C.layout(DATA, { targets: { 'god-of-war': 3, 'dwarf-sniper': 3 }, bridge: ['ronin'] });
  assert.deepEqual(b.map((x) => x.r), [0, 3, 3]);
});

test('tướng ghép được: không có quân trên bàn, đều có lý do ghép', () => {
  for (const c of COMPS) {
    const b = C.layout(DATA, c), f = C.fits(DATA, match({ level: 10 }), c, b);
    assert.ok(f.length > 20, c.name);
    for (const x of f) assert.ok(!has(b, x.p.id) && (x.planned || x.shared.length || x.gain.length || x.p.cls.includes('Wizard')));
  }
  const c = COMPS[0], f = C.fits(DATA, match({ own: { razorclaw: 2 } }), c, C.layout(DATA, c));
  assert.equal(f[0].p.id, 'razorclaw', 'tướng đang có mà chưa lên bàn phải đứng đầu');
});

test('talent: Elite Forces tính như cao hơn 1 cấp, Honor the Worthy giảm 1G tướng đang có', () => {
  const a = C.slotChance(DATA, match({ level: 7, talent: { 15: 1 } }), P.venom), b = C.slotChance(DATA, match({ level: 8 }), P.venom);
  near(a, b);
  near(C.slotChance(DATA, match({ level: 16 }), P.venom), C.slotChance(DATA, match({ level: 12 }), P.venom));
  const gold = (o) => C.targetInfo(DATA, match(o), P.venom, 2).buyGold;
  assert.equal(gold({}), 9);
  assert.equal(gold({ talent: { 15: 0 } }), 7);
  assert.equal(gold({ talent: { 15: 0 }, own: { venom: 1 } }), 4);
});

test('chủ lực và tướng 3★ cuối trận đều có trên bàn, không trùng với tướng gom sớm', () => {
  for (const c of COMPS) {
    const b = C.layout(DATA, c);
    assert.ok(c.core.length && c.targets[c.core[0]], `${c.name}: chủ lực chính phải là tướng cần gom`);
    for (const id of [...c.core, ...c.late]) assert.ok(has(b, id), `${c.name}: ${id}`);
    for (const id of c.late) assert.ok(!c.targets[id], id);
  }
});

// Kết quả thật trong game, đọc từ thanh tộc hệ của ảnh bàn cờ trong bài nguồn.
const lit = (list) => C.traits(DATA, list.map((x) => (Array.isArray(x) ? { id: x[0], r: x[1] } : { id: x, r: 0 }))).filter((x) => x.tier).map((x) => `${x.group} ${x.show[x.tier - 1]}`).sort().join(', ');
test('tộc hệ của đội hình mẫu khớp ảnh trong game', () => {
  const want = {
    's-hunter': 'Beast 2, Hunter 9, Marine 2',
    's-knight': 'Demon 1, Glacier 2, Knight 6',
    's-wings': 'Feathered 9, Wizard 4',
    's-dragon-god': 'Divinity 4, Dragon 5, Mage 6, Marine 2, Wizard 2',
    's-dragon-soul': 'Dragon 5, Mage 3, Undead 3',
    's-assassin': 'Assassin 6, Demon 1, Horn 4, Marine 2, Night Demon 2, Wizard 2',
    's-cave': 'Cave 6, Demon 1, Divinity 4, Priest 2, Warrior 3, Wizard 2',
    's-mage': 'Mage 9, Wizard 4',
    's-venom': 'Assassin 3, Demon 1, Dragon 3, Mage 3, Night Demon 2, Warlock 2, Watcher 2',
  };
  assert.deepEqual(Object.keys(want).sort(), COMPS.map((c) => c.id).sort());
  for (const c of COMPS) assert.equal(lit(c.board), want[c.id], c.name);
});

test('luật tộc hệ đặc biệt: trùng tên, Primordial, Demon, The Exile, Wizard với Druid', () => {
  assert.equal(lit(['bobo', 'bobo']), '', 'hai con cùng tên chỉ tính một');
  assert.equal(lit(['unknown-horror', 'ancient-dominator', 'grimtouch', 'doom-arbiter', 'the-exile']), 'Primordial 2');
  assert.ok(!lit(['unknown-horror', 'ancient-dominator', 'mist-phantom-king']).includes('Primordial'));
  assert.equal(lit(['grimtouch']), 'Demon 1');
  assert.equal(lit(['grimtouch', 'doom-arbiter']), '');
  assert.equal(lit([['ronin', 3], ['mist-phantom-king', 3], ['the-exile', 3]]), 'Assassin 3');
  assert.equal(lit([['ronin', 3], ['mist-phantom-king', 3], ['the-exile', 0]]), '');
  assert.equal(lit(['deep-voice', 'grand-herald', 'unicorn', 'wisper-seer', 'razorclaw']), 'Beast 2, Druid 2, Wizard 2');
});

test('xem trước: thêm quân thì báo đúng mốc được và mất', () => {
  const b = ['ronin', 'mist-phantom-king'].map((id) => ({ id, r: 3 }));
  assert.deepEqual(C.traitDiff(DATA, b, [...b, { id: 'venom', r: 3 }]).map((x) => [x.group, x.from, x.to]), [['Assassin', 0, 1]]);
  assert.deepEqual(C.traitDiff(DATA, [...b, { id: 'venom', r: 3 }], b).map((x) => [x.group, x.from, x.to]), [['Assassin', 1, 0]]);
});

test('mọi tộc hệ của tướng đều có mốc và biểu tượng', () => {
  const fs = require('node:fs');
  for (const g of new Set(DATA.pieces.flatMap(C.synergies))) {
    assert.ok(DATA.synergies[g] || g === 'Armed Stance', g);
    assert.ok(fs.existsSync(`${__dirname}/../art/syn/${g.toLowerCase().replace(/ /g, '-')}.webp`), g);
  }
});

test('talent: đội nào cũng có gợi ý đủ 4 mốc, theo nguồn nếu có, mốc 5 theo bài đang có', () => {
  for (const c of COMPS) {
    const tips = C.talentTips(DATA, match(), c);
    for (const r of [5, 15, 25, 35]) assert.ok([0, 1].includes(tips[r].side) && tips[r].why, `${c.name} ${r}`);
    for (const r of [15, 25, 35]) if (c.talent) assert.equal(tips[r].side, c.talent[r], `${c.name} ${r}`);
  }
  const k = COMPS.find((c) => c.id === 's-knight');
  assert.equal(C.talentTips(DATA, match(), k)[5].side, 1);
  assert.equal(C.talentTips(DATA, match({ own: { 'light-blade': 3, 'hell-knight': 4 } }), k)[5].side, 0);
  assert.deepEqual([{}, { 5: 1 }, { 15: 0 }, { 35: 1 }].map((talent) => C.nextTalent({ talent })), [5, 15, 25, undefined]);
});

test('xếp tướng ngoài bàn: theo giá rồi tộc rồi hệ, đủ mọi tướng, nhóm không tên đứng cuối', () => {
  const all = DATA.pieces, count = (g) => new Set(g.flatMap((x) => x.list.map((p) => p.id))).size;
  const cost = C.groupPieces(all, 'cost');
  assert.deepEqual(cost.map((g) => g.key), ['1', '2', '3', '4', '5']);
  for (const g of cost) {
    const races = g.list.map((p) => p.race.join() || '~');
    assert.deepEqual(races, [...races].sort((x, y) => x.localeCompare(y)));
  }
  for (const mode of ['cost', 'race', 'cls']) assert.equal(count(C.groupPieces(all, mode)), all.length, mode);
  for (const mode of ['race', 'cls']) {
    const groups = C.groupPieces(all, mode);
    assert.equal(groups.at(-1).key, '');
    for (const g of groups) assert.ok(g.list.every((p, i) => !i || g.list[i - 1].cost <= p.cost), g.key);
  }
});

test('gợi ý mua trong shop: tướng cần gom, sắp lên sao, để ghép, đủ rồi, không cần', () => {
  const k = COMPS.find((c) => c.id === 's-knight'), on = C.layout(DATA, k), ask = (id, n = 0) => C.shopAdvice(DATA, match({ own: { [id]: n } }), k, on, id);
  assert.deepEqual(ask('light-blade'), { act: 'buy', why: '0/9' });
  assert.deepEqual(ask('light-blade', 8), { act: 'buy', why: 'Lên 3★' });
  assert.equal(ask('light-blade', 9).act, 'skip');
  assert.deepEqual(ask('berserker'), { act: 'buy', why: 'Đủ bàn' });
  assert.equal(ask('berserker', 1).act, 'maybe');
  assert.deepEqual(ask('berserker', 2), { act: 'buy', why: 'Lên 2★' });
  assert.equal(ask('bobo').act, 'skip');
  assert.equal(ask('bobo', 2).act, 'maybe');
});
