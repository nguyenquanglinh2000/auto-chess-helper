// Gợi ý đồ, đội hình, khắc chế và tự điền đội hình mới: hàm thuần, không đụng giao diện.
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const C = node ? require('./calc.js') : root.Calc, G = node ? require('./guide.js') : root.Guide, I = node ? require('./items.js') : root.Items;
  const byItem = Object.fromEntries(I.ITEMS.map((x) => [x.id, x])), byFoe = Object.fromEntries(I.FOES.map((x) => [x.id, x]));
  const rank = (id) => I.RARITY.indexOf(byItem[id].rar);
  const bySlot = (a, b) => rank(a) - rank(b); // N trước, UR sau: đúng thứ tự nhận đồ trong trận
  const MAX_ITEMS = 6;
  const empty = (level) => ({ level, own: {}, seen: {}, legends: [], ban: null, fish: false, talent: {}, pos: {} });

  // r bắn xa, m đánh gần, s phép, t đỡ đòn, h hỗ trợ
  function kindOf(p) {
    if (I.KIND[p.id]) return I.KIND[p.id];
    const has = (...l) => l.some((x) => p.cls.includes(x));
    if (has('Hunter')) return p.range > 200 ? 'r' : 'm';
    if (has('Assassin', 'Witcher', 'Martial Artist', 'Armed Stance')) return 'm';
    if (has('Mage', 'Warlock', 'Shaman')) return 's';
    if (has('Priest', 'Wizard')) return 'h';
    return 't';
  }
  const KINDS = { r: 'bắn xa', m: 'đánh gần', s: 'phép', t: 'đỡ đòn', h: 'hỗ trợ' };
  const TIER = 'EDCBAS';

  // Món hợp nhất cho một tướng trong một phẩm. Món trùng với đồng đội bị trừ điểm.
  function pickItem(p, rar, used, foes = []) {
    const kind = kindOf(p), wantVs = new Set(foes.flatMap((f) => byFoe[f]?.items || []));
    const list = I.ITEMS.filter((x) => x.rar === rar && (x.fit[kind] || 0) >= 2 && (x.id !== 'vampire-mask' || I.MASK.includes(p.id)) && (x.id !== 'sigma-hammer' || p.range <= 200) && (x.id !== 'dwarf-oath' || !p.race.includes('Dwarf')))
      .map((x) => ({ id: x.id, v: x.fit[kind] * 10 + TIER.indexOf(x.tier) * 2 + (wantVs.has(x.id) ? 6 : 0) - (used[x.id] || 0) * 7 }));
    return list.sort((a, b) => b.v - a.v)[0]?.id || null;
  }

  // Chia đồ khi đội hình chưa có sẵn: chủ lực trước, rồi một con đỡ đòn và một con hỗ trợ.
  function autoItems(db, comp, ids, foes = []) {
    const map = C.byId(db), on = [...new Set(ids)].filter((id) => map[id]), used = {}, out = {};
    const core = (comp.core || []).filter((id) => on.includes(id)).slice(0, 3);
    const other = (kind) => on.filter((id) => !core.includes(id) && kindOf(map[id]) === kind).sort((a, b) => (comp.targets[b] || 2) - (comp.targets[a] || 2) || map[b].cost - map[a].cost || map[b].hp - map[a].hp)[0];
    const give = (id, slots) => {
      for (const rar of slots) { const it = pickItem(map[id], rar, used, foes); if (it) { used[it] = (used[it] || 0) + 1; (out[id] ||= []).push(it); } }
      out[id]?.sort(bySlot);
    };
    core.forEach((id, k) => give(id, k ? ['SSR', 'SR', 'N'] : ['UR', 'SSR', 'SR', 'R']));
    for (const id of [other('t'), other('h')]) if (id) give(id, core.length > 1 ? ['SSR'] : ['SR', 'SSR']);
    return out;
  }

  // Đồ của đội hình: bản người dùng sửa, rồi bản theo nguồn, cuối cùng là tự chia.
  function itemsOf(db, comp, board, foes = []) {
    const ids = board.map((x) => x.id), keep = (o) => Object.fromEntries(Object.entries(o).filter(([id, l]) => ids.includes(id) && l.length));
    if (comp.items) return keep(comp.items);
    const plan = I.PLANS[comp.id] && keep(I.PLANS[comp.id].on);
    return plan && Object.keys(plan).length ? plan : autoItems(db, comp, ids, foes);
  }

  // Thứ tự lấy đồ ở từng phẩm: [{ id, vs: tên đội địch mà món này trị }]. Món trị địch đưa lên đầu.
  function wantOf(db, comp, board, foes = []) {
    const map = C.byId(db), held = Object.values(itemsOf(db, comp, board, foes)).flat(), plan = I.PLANS[comp.id];
    const lead = (comp.core || []).map((id) => map[id]).filter(Boolean), kinds = lead.length ? lead.map(kindOf) : ['m'];
    const fit = (x) => Math.max(...kinds.map((k) => x.fit[k] || 0)) * 10 + TIER.indexOf(x.tier) * 2;
    return Object.fromEntries(I.RARITY.map((rar) => {
      const vs = {};
      for (const f of foes) for (const id of byFoe[f]?.items || []) if (byItem[id].rar === rar) (vs[id] ||= []).push(byFoe[f].name);
      const auto = I.ITEMS.filter((x) => x.rar === rar && x.id !== 'vampire-mask' && fit(x) >= 20).sort((a, b) => fit(b) - fit(a)).map((x) => x.id);
      const own = held.filter((id) => byItem[id].rar === rar), base = plan ? [...(comp.items ? own : []), ...plan.want[rar], ...own] : [...own, ...auto.slice(0, 5)];
      const rest = rar === 'R' ? ['rest-crystal', ...base] : base; // Resting Crystal: có là lấy, đội nào cũng vậy
      return [rar, [...new Set([...Object.keys(vs).sort((a, b) => vs[b].length - vs[a].length), ...rest])].map((id) => ({ id, vs: vs[id] || [] }))];
    }));
  }
  const recastOf = (comp) => I.PLANS[comp.id]?.recast || 'UR';

  // ---------- Tự điền từ quân trên bàn ----------
  // Trả về cấp roll, tướng cần gom sao, chủ lực, để dành cuối trận, talent, nhóm nên cấm và đồ.
  function autoFill(db, comp, board) {
    const map = C.byId(db), ids = [...new Set(board.map((x) => x.id))].filter((id) => map[id]), on = ids.map((id) => map[id]);
    if (!on.length) return { roll: comp.roll, targets: {}, core: [], late: [], ones: [], talent: {}, srcBan: '', noBan: false, items: {} };
    const sell = on.filter((p) => p.inShop !== false), n = (f) => sell.filter(f).length;
    const low = n((p) => p.cost <= 2), three = n((p) => p.cost === 3), high = n((p) => p.cost >= 4);
    const roll = low >= Math.max(2, three + 1) && low >= high - 1 ? 6 : three >= 2 && three >= high - 2 ? 7 : high > low ? 9 : 7;
    // Tướng thuộc tộc hệ mạnh nhất của bàn thì đáng gom hơn
    const live = C.traits(db, board).filter((x) => x.tier), weight = (p) => live.filter((x) => x.ids.includes(p.id)).reduce((s, x) => s + x.show[x.tier - 1], 0);
    const power = (p) => ({ r: 6, m: 6, s: 5, h: 2, t: 1 })[kindOf(p)] + weight(p) * 0.5 + p.cost * 0.6 + (I.CARRY.includes(p.id) ? 3 : 0);
    const best = (list, k) => [...list].sort((a, b) => power(b) - power(a) || b.cost - a.cost).slice(0, k);
    const goal = roll === 6 ? best(sell.filter((p) => p.cost <= 2), 5) : roll === 7 ? best(sell.filter((p) => p.cost === 3), 4) : best(sell.filter((p) => p.cost >= 4), 5);
    const star = roll === 9 ? 2 : 3, targets = Object.fromEntries((goal.length ? goal : best(sell, 3)).map((p) => [p.id, star]));
    const first = best(on.filter((p) => targets[p.id]), 1), second = best(on.filter((p) => p.cost >= 4 && !first.includes(p) && !'th'.includes(kindOf(p))), 1);
    const core = [...first, ...second].map((p) => p.id), late = second.filter((p) => !targets[p.id] && p.inShop !== false && p.cost === 4).map((p) => p.id);
    const next = { ...comp, roll, targets, core, late, talent: {}, bridge: ids.filter((id) => !targets[id]) };
    const tips = C.talentTips(db, empty(roll), next), talent = Object.fromEntries([15, 25, 35].map((r) => [r, tips[r].side]));
    const ban = roll < 9 ? banFor(db, next) : null;
    return { roll, targets, core, late, ones: [], talent, srcBan: ban || '', noBan: !ban, items: autoItems(db, next, ids) };
  }
  // Nhóm đáng cấm nhất khi chưa có quân nào, không chặn quân trong đội hình
  function banFor(db, comp) {
    const b = C.rankBans(db, empty(comp.roll), comp).find((x) => !x.warn.length);
    return b && b.net > 0 ? b.group : null;
  }
  const AUTO = ['stars', 'items', 'talent', 'ban', 'roll'];
  // Chỉ thay những phần còn để tự động (comp.auto), phần đã sửa tay giữ nguyên.
  function applyAuto(db, comp, board) {
    const a = comp.auto;
    if (!a || !AUTO.some((k) => a[k])) return comp;
    const x = autoFill(db, comp, board), ids = new Set(board.map((q) => q.id));
    if (a.roll) comp.roll = x.roll;
    if (a.stars) { comp.targets = x.targets; comp.core = x.core; comp.late = x.late; comp.ones = x.ones; comp.bridge = [...ids].filter((id) => !x.targets[id]); }
    const now = { ...comp, talent: {} };
    if (a.talent) { const t = C.talentTips(db, empty(comp.roll), now); comp.talent = Object.fromEntries([15, 25, 35].map((r) => [r, t[r].side])); }
    if (a.ban) { const g = comp.roll < 9 ? banFor(db, comp) : null; comp.srcBan = g || ''; comp.noBan = !g; }
    if (a.items) comp.items = autoItems(db, comp, [...ids]);
    return comp;
  }

  // ---------- Khắc chế ----------
  // foes: danh sách đội địch đang gặp. Gộp quân nên thêm, đồ nên lấy, cách xếp.
  function counter(db, foes) {
    const map = C.byId(db), add = {}, list = foes.map((f) => byFoe[f]).filter(Boolean);
    for (const f of list) for (const [id, why] of f.add) if (map[id] && !map[id].hidden) { const x = (add[id] ||= { id, why: [], foes: [] }); x.why.push(why); x.foes.push(f.name); }
    const items = {};
    for (const f of list) for (const id of f.items) (items[id] ||= { id, foes: [] }).foes.push(f.name);
    const most = (o) => Object.values(o).sort((a, b) => b.foes.length - a.foes.length);
    return { add: most(add), items: most(items), foes: list };
  }

  // ---------- Hướng dẫn từng giai đoạn ----------
  // Đội mẫu còn giữ chủ lực và cấp roll của nguồn thì dùng bài hướng dẫn, đội khác dùng nhịp chơi chung theo cấp roll.
  function guideOf(comp, samples) {
    const s = samples.find((x) => x.id === comp.id), g = G.GUIDES[comp.id];
    return s && g && s.roll === comp.roll && s.core[0] === comp.core?.[0] ? g : null;
  }
  // Mỗi giai đoạn thêm: nhóm cấm, tướng cần gom, đồ cần lấy theo phẩm, talent rơi vào khoảng vòng đó
  function stages(db, comp, board, foes, samples) {
    const g = guideOf(comp, samples), map = C.byId(db), want = wantOf(db, comp, board, foes), tips = C.talentTips(db, empty(comp.roll), comp);
    const list = g ? g.steps : G.BY_ROLL[comp.roll <= 6 ? 'low' : comp.roll <= 8 ? 'mid' : 'high'];
    const targets = Object.keys(comp.targets).filter((id) => map[id]), late = (comp.late || []).filter((id) => map[id] && !comp.targets[id]);
    const DROPS = [[3, 'N'], [3, 'R'], [15, 'R'], [21, recastOf(comp)], [25, 'SR'], [35, 'SSR']]; // vòng nhận đồ, vòng 21 trở đi là đúc lại
    return list.map((x) => {
      const inside = (r) => r >= x.r[0] && r <= x.r[1];
      return {
        ...x,
        ban: x.ban ? (comp.noBan || !comp.srcBan ? { group: null } : { group: comp.srcBan }) : null,
        gom: x.gom ? [...targets.map((id) => ({ id, star: comp.targets[id] })), ...(comp.roll >= 9 ? late.map((id) => ({ id, star: 2 })) : [])] : x.late ? late.map((id) => ({ id, star: 3 })) : [],
        items: [...new Set(DROPS.filter(([r]) => inside(r)).map((d) => d[1]))].map((rar) => ({ rar, recast: rar === recastOf(comp) && inside(21), list: want[rar].slice(0, 4) })).filter((y) => y.list.length),
        talents: [5, 15, 25, 35].filter(inside).map((r) => ({ r, side: r === 5 ? null : tips[r].side, why: tips[r].why })),
      };
    });
  }

  // ---------- Đấu với một đội địch ----------
  // Tướng hợp nhất trên bàn để đeo một món
  function holder(db, comp, board, item) {
    const map = C.byId(db), fit = byItem[item].fit, v = (id) => (fit[kindOf(map[id])] || 0) * 10 + (comp.core?.includes(id) ? 6 : 0) + (comp.targets[id] || 0);
    const id = [...new Set(board.map((x) => x.id))].filter((x) => (fit[kindOf(map[x])] || 0) >= 2).sort((a, b) => v(b) - v(a))[0];
    return id || null;
  }
  // Thêm một quân thì bỏ con nào ra: không bỏ chủ lực hay tướng cần gom, mất ít mốc tộc hệ nhất
  function swap(db, comp, board, id) {
    if (board.some((x) => x.id === id)) return null;
    const map = C.byId(db);
    const score = (d) => d.reduce((s, x) => s + (x.show[x.to - 1] || 0) - (x.show[x.from - 1] || 0), 0);
    return board.filter((x) => !comp.targets[x.id] && !comp.core?.includes(x.id) && !comp.late?.includes(x.id)).map((x) => {
      const diff = C.traitDiff(db, board, [...board.filter((y) => y !== x), { key: id, id, r: x.r, c: x.c }]);
      return { out: x.id, diff, v: score(diff) - map[x.id].cost * 0.1 };
    }).sort((a, b) => b.v - a.v)[0] || null;
  }
  // side: 1 đội mình có lợi, -1 bất lợi, 0 nguồn không nói rõ
  function duel(db, comp, board, foe, samples) {
    const f = byFoe[foe], g = guideOf(comp, samples);
    if (!f) return null;
    const known = samples.some((x) => x.id === comp.id) && g;
    return {
      foe: f, side: known ? (f.good.includes(comp.id) ? 1 : f.bad.includes(comp.id) ? -1 : 0) : 0,
      tip: g?.vs[foe] || '',
      add: f.add.filter(([id]) => C.byId(db)[id] && !C.byId(db)[id].hidden).map(([id, why]) => ({ id, why, on: board.some((x) => x.id === id), swap: swap(db, comp, board, id) })),
      items: f.items.map((id) => ({ id, who: holder(db, comp, board, id) })),
    };
  }

  // ---------- Nên chơi đội nào ----------
  // a: { items, fives, ups: mã đã chạm; relic: 'gom' | 'tien' | ''; low: máu thấp, bài xấu; foes }
  const signOf = (db, comp, samples) => {
    if (guideOf(comp, samples)) return G.SIGNS[comp.id];
    const map = C.byId(db); // đội tự tạo: dựa vào chính quân của đội
    return { ups: Object.keys(comp.targets).filter((id) => map[id]?.cost < 5), fives: [...new Set(C.layout(db, comp).map((x) => x.id))].filter((id) => map[id].cost === 5) };
  };
  // Các mục cho người chơi chạm: chỉ những thứ làm thay đổi kết quả
  function signList(db, comps, samples) {
    const all = comps.map((c) => signOf(db, c, samples)), map = C.byId(db), of = (k) => [...new Set(all.flatMap((s) => s[k] || []))];
    const pieces = (l) => l.filter((id) => map[id]).sort((x, y) => map[x].cost - map[y].cost);
    return { items: of('items'), fives: pieces([...new Set([...of('fives'), ...of('avoid')])]), ups: pieces(of('ups')) };
  }
  function suggest(db, a, comps, samples) {
    const map = C.byId(db), nm = (id) => map[id]?.name || byItem[id]?.name || id, names = (l) => l.map(nm).join(', ');
    const vs = Object.fromEntries(recommend(db, { own: {}, seen: {}, foes: a.foes, got: [] }, comps).map((x) => [x.comp.id, x]));
    return comps.filter((c) => !signOf(db, c, samples).late && C.layout(db, c).length).map((comp, k) => {
      const s = signOf(db, comp, samples), hit = (key) => (s[key] || []).filter((id) => a[key].includes(id)), why = [], bad = [];
      const items = hit('items'), fives = hit('fives'), ups = hit('ups'), avoid = (s.avoid || []).filter((id) => a.fives.includes(id));
      const miss = (s.need || []).filter((id) => !a.items.includes(id) && !a.fives.includes(id));
      let score = -k * 0.01;
      if (items.length) { score += 4 + items.length; why.push(`Có ${names(items)}`); }
      if (ups.length) { score += Math.min(8, ups.reduce((t, id) => t + (comp.core?.includes(id) ? 4 : 3), 0)); why.push(`${names(ups)} về nhiều`); }
      if (fives.length) { score += Math.min(7, 2.5 + fives.length * 1.5); why.push(`Trận có ${names(fives)}`); }
      if (a.relic) {
        const fit = (a.relic === 'tien') === (comp.roll >= 9);
        score += fit ? 5 : -5;
        (fit ? why : bad).push(a.relic === 'tien' ? (fit ? 'Thánh vật giúp lên cấp 9 kịp vòng 21' : 'Thánh vật kinh nghiệm, tiền hợp với đội cấp 9 hơn') : (fit ? `Thánh vật giúp gom 3★ ở cấp ${comp.roll}` : 'Không có thánh vật kinh nghiệm, tiền thì khó lên cấp 9 kịp'));
      }
      if (a.low && s.low) { score += 5; why.push('Đủ bài sớm ở cấp 7, dễ thoát nhóm cuối'); }
      if (avoid.length) { score -= 5; bad.push(`Trận có ${names(avoid)} nên kém hợp`); }
      if (miss.length) { score -= 10; bad.push(`Bắt buộc có ${names(miss)}`); }
      const v = vs[comp.id];
      score += (v.score + comps.indexOf(comp) * 0.01) * 0.7;
      return { comp, score, why: [...why, ...v.why], bad: [...bad, ...v.bad], miss };
    }).sort((x, y) => y.score - x.score);
  }

  // Xếp hạng đội hình theo quân đang có, đồ đang có và đội địch: [{ comp, score, why, bad }]
  function recommend(db, m, comps) {
    const map = C.byId(db), foes = (m.foes || []).map((f) => byFoe[f]).filter(Boolean), got = m.got || [];
    return comps.map((comp, k) => {
      const ids = [...new Set([...C.layout(db, comp).map((x) => x.id), ...Object.keys(comp.targets)])], why = [], bad = [];
      let score = -k * 0.01;
      const have = ids.filter((id) => m.own[id]), up = have.filter((id) => m.own[id] >= 3);
      for (const id of have) score += Math.min(m.own[id], 9) * (comp.targets[id] ? 1.5 : 0.7);
      if (have.length) why.push(`Đã có ${have.length} tướng${up.length ? `, ${up.length} con từ 2★` : ''}`);
      for (const h of I.HOOKS) if (got.includes(h.item) && h.comps.includes(comp.id)) { score += 8; why.push(`Đang có ${byItem[h.item].name}`); }
      const good = foes.filter((f) => f.good.includes(comp.id)), weak = foes.filter((f) => f.bad.includes(comp.id));
      score += good.length * 6 - weak.length * 6;
      if (good.length) why.push(`Lợi khi gặp ${good.map((f) => f.name).join(', ')}`);
      if (weak.length) bad.push(`Thiệt khi gặp ${weak.map((f) => f.name).join(', ')}`);
      const same = foes.filter((f) => C.traits(db, C.layout(db, comp)).some((x) => x.group === f.syn && x.tier >= 2));
      if (same.length) { score -= 4; bad.push(`Trùng tướng với địch chơi ${same.map((f) => f.name).join(', ')}`); }
      const held = Object.keys(comp.targets).filter((id) => map[id] && (m.seen[id] || 0) >= 4);
      if (held.length) { score -= held.length * 3; bad.push(`Địch đang giữ nhiều ${held.map((id) => map[id].name).join(', ')}`); }
      return { comp, score, why, bad };
    }).sort((a, b) => b.score - a.score);
  }

  const API = { MAX_ITEMS, AUTO, KINDS, byItem, byFoe, kindOf, autoItems, itemsOf, wantOf, recastOf, autoFill, applyAuto, banFor, counter, recommend, guideOf, stages, holder, swap, duel, signList, suggest, bySlot };
  if (node) module.exports = API; else root.Plan = API;
})(this);
