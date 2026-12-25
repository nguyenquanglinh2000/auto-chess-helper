// Phần tính toán: hàm thuần, không đụng giao diện.
(function (root) {
  const COPIES = { 1: 1, 2: 3, 3: 9 };
  const ROLL_COST = 2;
  const LEGENDS_PER_MATCH = 10;
  const BAN_FROM_LEVEL = 4; // trước cấp này chưa đủ vàng để cấm

  const synergies = (p) => [...p.race, ...p.cls];
  const inGroup = (p, group) => !p.noBan && synergies(p).includes(group);
  const mid = ([a, b]) => (a + b) / 2;

  // m: { level, own: {id: n}, seen: {id: n}, legends: [id], ban, fish }
  const taken = (m, id) => (m.own[id] || 0) + (m.seen[id] || 0);

  function left(db, m, p, bound = 'mid') {
    const range = db.pool[p.cost];
    const total = bound === 'low' ? range[0] : bound === 'high' ? range[1] : mid(range);
    return Math.max(0, total - taken(m, p.id));
  }

  // Tướng 3★ đang ở trên bàn không ra shop nữa, trừ Druid.
  const maxed = (m, p) => (m.own[p.id] || 0) >= 9 && !p.cls.includes('Druid');

  // Tổng số bản còn lại của các tướng cùng giá có thể ra trong shop.
  function tierTotal(db, m, cost, ban) {
    const pieces = db.pieces.filter((p) => p.cost === cost && p.inShop !== false && !p.hidden);
    const count = (list) => list
      .filter((p) => !(ban && inGroup(p, ban)) && !maxed(m, p))
      .reduce((s, p) => s + left(db, m, p), 0);
    if (cost !== 5) return count(pieces);
    // Mỗi trận chỉ có 10 tướng 5$: tính con đã lộ, phần chưa lộ coi như chưa ai lấy.
    const known = pieces.filter((p) => m.legends.includes(p.id));
    const unknown = Math.max(0, Math.min(LEGENDS_PER_MATCH, pieces.length) - known.length);
    return count(known) + unknown * mid(db.pool[5]);
  }

  // Elite Forces: ra tướng như cao hơn 1 cấp. Bảng tỉ lệ chỉ có tới cấp 12, cao hơn dùng số của cấp 12.
  const oddsAt = (db, m, level) => db.odds[Math.min(12, level + (m.talent?.[15] === 1 ? 1 : 0))];

  // Honor the Worthy: tướng đang có thì mua rẻ hơn 1$.
  const buyGold = (m, p, n) => n * p.cost - (m.talent?.[15] === 0 ? Math.max(0, n - (m.own[p.id] ? 0 : 1)) : 0);

  // Xác suất MỘT ô shop ra tướng p.
  function slotChance(db, m, p, opt = {}) {
    const { level = m.level, ban = m.ban, bound = 'mid', extra = 0 } = opt;
    if (p.inShop === false || (ban && inGroup(p, ban))) return 0;
    const mine = Math.max(0, left(db, m, p, bound) - extra);
    const total = tierTotal(db, m, p.cost, ban) - left(db, m, p) + mine;
    if (mine <= 0 || total <= 0) return 0;
    return (oddsAt(db, m, level)[p.cost - 1] / 100) * Math.min(1, mine / total);
  }

  const shopChance = (db, m, p, opt) => 1 - (1 - slotChance(db, m, p, opt)) ** db.slots;

  const need = (m, id, star) => Math.max(0, COPIES[star] - (m.own[id] || 0));

  // Số lượt shop trung bình để gom đủ, mỗi bản lấy được làm kho vơi đi.
  function shopsNeeded(db, m, p, star, opt = {}) {
    let shops = 0;
    for (let i = 0; i < need(m, p.id, star); i++) {
      const c = slotChance(db, m, p, { ...opt, extra: i });
      if (!c) return Infinity;
      shops += 1 / (c * db.slots);
    }
    return shops;
  }

  function targetInfo(db, m, p, star, opt = {}) {
    const n = need(m, p.id, star);
    const low = left(db, m, p, 'low');
    const high = left(db, m, p, 'high');
    const shops = shopsNeeded(db, m, p, star, opt);
    return {
      id: p.id, star, need: n, goal: COPIES[star], low, high, shops,
      chance: shopChance(db, m, p, opt),
      chanceLow: shopChance(db, m, p, { ...opt, bound: 'low' }),
      chanceHigh: shopChance(db, m, p, { ...opt, bound: 'high' }),
      rollGold: shops * ROLL_COST,
      buyGold: buyGold(m, p, n),
      // out: chắc chắn không đủ; tight: chỉ đủ nếu kho trận này nhiều
      // noShop: tướng không bán trong shop (Undead, Pandaman 4$)
      status: n === 0 ? 'done' : p.inShop === false ? 'noShop' : high < n ? 'out' : low < n ? 'tight' : 'ok',
      hiddenLegend: p.cost === 5 && !m.legends.includes(p.id),
    };
  }

  // Giá cấm: 2$ mỗi tướng của nhóm, không tính tướng 5$ chưa lộ.
  function banCost(db, m, group) {
    return 2 * db.pieces.filter((p) => !p.hidden && inGroup(p, group)
      && (p.cost !== 5 || m.legends.includes(p.id))).length;
  }

  const byId = (db) => Object.fromEntries(db.pieces.map((p) => [p.id, p]));

  // Số lượt shop của tướng khó gom nhất còn thiếu, vì các tướng được tìm cùng lúc.
  function bottleneck(db, m, comp, opt) {
    const map = byId(db);
    const all = Object.entries(comp.targets)
      .filter(([id, star]) => map[id] && need(m, id, star) > 0)
      .map(([id, star]) => shopsNeeded(db, m, map[id], star, opt))
      .filter(Number.isFinite);
    return all.length ? Math.max(...all) : 0;
  }

  // Lợi ích của lệnh cấm: mức tăng tỉ lệ trung bình trên mỗi bản còn thiếu,
  // tướng xếp trước trong đội hình được tính nặng hơn (1, 1/2, 1/3...).
  // Vàng tiết kiệm chỉ tính trên số shop thực tế còn xem trong trận (db.horizon).
  function rankBans(db, m, comp) {
    const map = byId(db);
    const level = Math.max(m.level, comp.roll);
    const wanted = Object.entries(comp.targets)
      .map(([id, star], i) => [id, star, i])
      .filter(([id, star]) => map[id] && need(m, id, star) > 0)
      .map(([id, star, i]) => ({ p: map[id], n: need(m, id, star) / (i + 1), base: slotChance(db, m, map[id], { level, ban: null }) }))
      .filter((t) => t.base > 0);
    if (!wanted.length) return [];
    const copies = wanted.reduce((s, t) => s + t.n, 0);
    const shops = Math.min(db.horizon, bottleneck(db, m, comp, { level, ban: null }));
    const groups = [...new Set(db.pieces.filter((p) => !p.hidden).flatMap(synergies))];
    return groups
      .filter((g) => !wanted.some((t) => inGroup(t.p, g)))
      .map((group) => {
        const listed = banCost(db, m, group);
        const cost = m.fish ? 0 : listed;
        const gain = wanted.reduce((s, t) => s + t.n * (slotChance(db, m, t.p, { level, ban: group }) / t.base - 1), 0) / copies;
        const saved = shops * ROLL_COST * gain;
        return {
          group, cost, listed, gain, saved, net: saved - cost,
          breakEven: cost === 0 ? 0 : gain > 0 ? cost / (ROLL_COST * gain) : Infinity,
          warn: (comp.bridge || []).filter((id) => map[id] && inGroup(map[id], group)),
        };
      })
      .filter((b) => b.listed > 0 && b.gain > 0.001)
      .sort((x, y) => (x.warn.length > 0) - (y.warn.length > 0) || y.net - x.net || y.gain - x.gain);
  }

  // ---------- Bàn cờ ----------
  // Khóa của quân trên bàn là id; con thứ hai cùng tên là "id#2".
  const idOf = (key) => key.split('#')[0];
  const isFront = (p) => p.range <= 200 && !p.cls.includes('Assassin');
  const COLS = [3, 4, 2, 5, 1, 6, 0, 7];

  function freeCell(p, used) {
    for (const r of isFront(p) ? [0, 1, 2, 3] : [3, 2, 1, 0]) for (const x of COLS) if (!used.has(`${r},${x}`)) return [r, x];
    return null;
  }

  // Bàn cờ của đội hình cộng các thay đổi trong trận. pos: { khóa: [hàng, cột] hoặc null khi đã bỏ ra }
  // Đội hình chưa xếp bàn thì tự xếp: cận chiến lên trước, tầm xa và Assassin ra sau.
  function layout(db, comp, pos = {}) {
    const map = byId(db), out = [], used = new Set(), count = {}, wait = [];
    const put = (key, r, x) => { out.push({ key, id: idOf(key), r, c: x }); used.add(`${r},${x}`); };
    const base = comp.board || [...Object.keys(comp.targets), ...(comp.bridge || [])].map((id) => [id, null, null]);
    const keys = base.filter(([id]) => map[id]).map(([id, r, x]) => { count[id] = (count[id] || 0) + 1; return [count[id] > 1 ? `${id}#${count[id]}` : id, r, x]; });
    for (const [key, at] of Object.entries(pos)) if (at && map[idOf(key)]) { if (used.has(`${at}`)) wait.push(key); else put(key, ...at); }
    for (const [key, r, x] of keys) if (!(key in pos)) { if (r === null || used.has(`${r},${x}`)) wait.push(key); else put(key, r, x); }
    for (const key of wait) { const at = freeCell(map[idOf(key)], used); if (at) put(key, ...at); }
    return out;
  }

  // Tướng ngoài bàn có thể ghép: có trong đội hình này, hoặc chung tộc/hệ với quân trên bàn. Wizard bù được hệ khác nên luôn hợp.
  function fits(db, m, comp, board) {
    const map = byId(db), on = new Set(board.map((x) => x.id)), n = {};
    for (const id of on) for (const g of synergies(map[id])) n[g] = (n[g] || 0) + 1;
    const mine = new Set([...Object.keys(comp.targets), ...(comp.bridge || [])]);
    const now = board.map((x) => ({ id: x.id, r: x.r }));
    return db.pieces.filter((p) => !p.hidden && !on.has(p.id)).map((p) => {
      const gain = traitDiff(db, now, [...now, { id: p.id, r: isFront(p) ? 0 : 3 }]).filter((x) => x.to > x.from);
      const shared = synergies(p).filter((g) => n[g]).sort((a, b) => n[b] - n[a]);
      const banned = !!(m.ban && inGroup(p, m.ban)), planned = mine.has(p.id), own = m.own[p.id] || 0;
      const score = (own ? 1000 : 0) + (comp.targets[p.id] ? 500 : planned ? 300 : 0) - (banned || p.inShop === false ? 200 : 0)
        + shared.reduce((s, g) => s + n[g], 0) * 5 + gain.reduce((s, g) => s + (g.show[g.to - 1] > 2 ? 60 : 10), 0) + p.cost;
      return { p, shared, gain, banned, planned, own, score, ok: own > 0 || planned || shared.length > 0 || gain.length > 0 || p.cls.includes('Wizard') };
    }).filter((x) => x.ok).sort((a, b) => b.score - a.score);
  }

  // ---------- Tộc hệ đang kích hoạt ----------
  // list: các quân { id, r }. Trùng tên chỉ tính một. Trả về mọi tộc/hệ có mặt, mạnh nhất trước:
  // n = số tướng khác tên, tier = số mốc đã đạt, at = các mốc thật sự cần (đã trừ nhờ Wizard), next = còn thiếu mấy con tới mốc kế.
  function traits(db, list) {
    const map = byId(db), rules = db.synergies || {}, has = {};
    for (const { id, r = 0 } of list) {
      if (!map[id]) continue;
      for (const g of synergies(map[id])) {
        const name = g === 'Armed Stance' ? (r < 2 ? 'Warrior' : 'Assassin') : g; // The Exile đổi hệ theo hàng đứng
        (has[name] ||= new Set()).add(id);
      }
    }
    const wiz = has.Wizard?.size || 0;
    // Luật trong game: Wizard 2 giảm 1 quân cho mọi mốc từ 4 trở lên, kể cả của chính Wizard, trừ Druid.
    const out = Object.entries(has).filter(([g]) => rules[g]).map(([group, ids]) => {
      const rule = rules[group], n = ids.size;
      const at = rule.at.map((x) => (wiz >= 2 && group !== 'Druid' && x >= 4 ? x - 1 : x));
      const tier = rule.solo ? +(n === 1) : at.filter((x) => n >= x).length;
      return { group, ids: [...ids], n, at, show: rule.at, tier, max: at.length, alone: !!rule.alone, solo: !!rule.solo };
    });
    const others = out.filter((x) => x.tier && x.group !== 'Wizard');
    if (out.find((x) => x.group === 'Wizard')?.tier === 2 && others.length === 1) others[0].tier = others[0].max;
    for (const x of out) if (x.alone && out.some((y) => y !== x && y.tier)) { x.blocked = x.tier > 0; x.tier = 0; }
    for (const x of out) x.next = x.solo || x.tier >= x.max || x.blocked ? 0 : x.at[x.tier] - x.n;
    return out.sort((a, b) => (b.tier > 0) - (a.tier > 0) || b.tier / b.max - a.tier / a.max || (a.next || 9) - (b.next || 9) || b.n - a.n || a.group.localeCompare(b.group));
  }

  // Thêm quân vào bàn thì tộc/hệ nào lên hoặc xuống mốc.
  function traitDiff(db, before, after) {
    const was = Object.fromEntries(traits(db, before).map((x) => [x.group, x])), now = Object.fromEntries(traits(db, after).map((x) => [x.group, x]));
    return [...new Set([...Object.keys(was), ...Object.keys(now)])]
      .map((group) => ({ group, from: was[group]?.tier || 0, to: now[group]?.tier || 0, show: (now[group] || was[group]).show }))
      .filter((x) => x.from !== x.to).sort((a, b) => (b.to - b.from) - (a.to - a.from));
  }

  // Xếp tướng theo giá, rồi tộc, rồi hệ, rồi tên. Giá vàng cũng là phẩm (1$ trắng ... 5$ cam).
  const word = (x) => x.join() || '~';
  const byCost = (x, y) => x.cost - y.cost || word(x.race).localeCompare(word(y.race)) || word(x.cls).localeCompare(word(y.cls)) || x.name.localeCompare(y.name);
  // Chia nhóm theo mode cost | race | cls: [{ key, list }]. Tướng hai tộc nằm ở cả hai nhóm, không có thì vào nhóm ''.
  function groupPieces(list, mode) {
    const out = {};
    for (const p of [...list].sort(byCost)) {
      const keys = mode === 'cost' ? [p.cost] : p[mode].length ? p[mode] : [''];
      for (const k of keys) (out[k] ||= []).push(p);
    }
    return Object.entries(out).map(([key, l]) => ({ key, list: l })).sort((x, y) => !x.key - !y.key || (mode === 'cost' ? x.key - y.key : x.key.localeCompare(y.key)));
  }

  // Tướng vừa ra shop: { act: 'buy' | 'maybe' | 'skip', why }. on: quân trên bàn của đội hình.
  function shopAdvice(db, m, comp, on, id) {
    const own = m.own[id] || 0, target = comp.targets[id], late = !target && (comp.late || []).includes(id);
    const planned = on.some((x) => x.id === id) || (comp.bridge || []).includes(id);
    const goal = target || (late ? 3 : (comp.ones || []).includes(id) ? 1 : planned ? 2 : 0), need = [0, 1, 3, 9][goal];
    const up = own === 8 ? 'Lên 3★' : own === 2 ? 'Lên 2★' : '';
    if (!goal) return up ? { act: 'maybe', why: up } : { act: 'skip', why: own ? `Có ${own}` : 'Không cần' };
    if (own >= need) return { act: 'skip', why: 'Đủ rồi' };
    if (up) return { act: 'buy', why: up };
    if (target || own === 0) return { act: 'buy', why: own || target ? `${own}/${need}` : 'Đủ bàn' };
    return { act: 'maybe', why: `${own}/${need}` };
  }

  // Nhánh talent nên chọn ở mỗi mốc: { 5|15|25|35: { side: 0 trái | 1 phải, why, src: theo nguồn đội hình } }.
  function talentTips(db, m, comp) {
    const map = byId(db), src = comp.talent || {};
    const ids = Object.keys(comp.targets).filter((id) => map[id]);
    const pairs = ids.filter((id) => (m.own[id] || 0) >= 3).length;
    const cheap = ids.filter((id) => map[id].cost <= 2).length * 2 >= ids.length;
    const bigLate = [...ids.filter((id) => comp.targets[id] === 3), ...(comp.late || [])].some((id) => map[id]?.cost >= 4);
    const tip = (r, side, why) => (r in src ? { side: src[r], why: src[r] === side ? why : comp.src ? 'Theo bài hướng dẫn đội hình' : 'Theo đội hình bạn đã lưu', src: true } : { side, why, src: false });
    return {
      // Mốc 5 nguồn luôn dặn nhìn bài đầu trận, nên tính theo tướng đang có.
      5: pairs >= 2 ? { side: 0, why: `Đã có ${pairs} tướng cần gom lên 2★`, src: false } : { side: 1, why: 'Chưa có 2 tướng cần gom lên 2★', src: false },
      15: cheap ? tip(15, 0, 'Đội này gom nhiều tướng 1$, 2$') : tip(15, 1, 'Đội này cần tướng giá cao'),
      25: tip(25, 0, 'Đang thua nhiều thì đổi sang Cocoon'),
      35: bigLate ? tip(35, 0, 'Còn tướng 4$, 5$ cần lên 3★') : tip(35, 1, 'Lên quá cấp 10 để thêm tộc hệ'),
    };
  }

  // Mốc kế tiếp chưa chọn, sau mốc cao nhất đã chọn.
  const nextTalent = (m) => [5, 15, 25, 35].find((r) => r > Math.max(0, ...Object.keys(m.talent || {}).map(Number)));

  // Kết luận một dòng cho màn hình chính.
  function verdict(db, m, comp) {
    const map = byId(db);
    const level = Math.max(m.level, comp.roll);
    const infos = Object.entries(comp.targets).filter(([id]) => map[id])
      .map(([id, star]) => targetInfo(db, m, map[id], star, { level }));
    const open = infos.filter((t) => t.status !== 'done');
    const bans = rankBans(db, m, comp);
    if (!infos.length) return { ban: null, action: 'empty', open, bans, level };
    if (!open.length) return { ban: null, action: 'done', open, bans, level };
    const now = bottleneck(db, m, comp, { level });
    // Nhóm cấm người dùng tự chọn cho đội hình thì theo, miễn là còn có ích
    const best = (comp.myBan && bans.find((b) => b.group === comp.srcBan)) || bans.find((b) => !b.warn.length);
    // Chỉ khuyên cấm khi vàng tiết kiệm lớn hơn giá cấm; đổi cấm thì trừ phần lợi đang có.
    const blocked = !!m.ban && open.some((t) => inGroup(map[t.id], m.ban));
    const current = blocked ? null : bans.find((b) => b.group === m.ban);
    const canBan = !comp.noBan && (m.fish || m.level >= BAN_FROM_LEVEL);
    const ban = canBan && best && best.group !== m.ban && best.net - (current ? current.saved : 0) > 0 ? best : null;
    return {
      ban, blocked, open, bans, level, shops: now,
      action: m.level < comp.roll ? 'level' : 'roll',
      trouble: open.find((t) => t.status === 'out') || open.find((t) => t.status === 'tight') || null,
    };
  }

  const API = { COPIES, ROLL_COST, LEGENDS_PER_MATCH, synergies, inGroup, left, tierTotal, slotChance, shopChance, need, shopsNeeded, targetInfo, banCost, bottleneck, rankBans, verdict, byId, oddsAt, idOf, freeCell, layout, fits, traits, traitDiff, talentTips, nextTalent, groupPieces, shopAdvice };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Calc = API;
})(this);
