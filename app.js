{
  const KEY = 'auto-chess-helper';
  const C = Calc;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const num = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString('vi-VN', { maximumFractionDigits: d }) : '–');
  const pct = (x) => `${num(x * 100, x < 0.1 ? 1 : 0)}%`;
  const MIN_LEVEL = 5, MAX_LEVEL = 16, SOFT_CAP = 10; // quá cấp 10 cần talent Limit Break
  const newMatch = () => ({ level: MIN_LEVEL, own: {}, seen: {}, legends: [], ban: null, fish: false, talent: {}, pos: {}, foes: [], got: [] });
  const MAX_TARGETS = 8;

  // ---------- Lưu trữ ----------
  let S = { comps: clone(COMPS), compId: COMPS[0].id, db: null, match: newMatch(), history: [] };
  try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* dữ liệu hỏng: dùng mặc định */ }
  // Dữ liệu lưu hoặc sao lưu từ bản cũ: đổi sang art trong máy, đánh dấu tướng không bán trong shop.
  const refresh = (d) => {
    if (d) d.synergies = DATA.synergies;
    for (const p of d?.pieces || []) {
      const base = DATA.pieces.find((x) => x.id === p.id);
      if (base && p.icon !== base.icon) { p.icon = base.icon; if (base.inShop === false) p.inShop = false; }
    }
  };
  // Bản lưu trước 2.43.2: thay đội hình mẫu S34 bằng mẫu mới, giữ đội hình tự tạo hoặc đã sửa.
  if (!(S.v >= 2)) {
    const old = { bomber: 'heaven-bomber3god-of-war3stone-spirit3', assassin: 'sun-chaser-samurai3abyssalcrawler3ancient-dominator3', halforc: 'unicorn3god-of-war3sand-queen3goddess-of-light3', darkmage: 'dark-lord3light-dragon3ogre-mage3the-source3', beast: 'razorclaw3venomancer2' };
    const same = (c) => old[c.id] === Object.entries(c.targets).flat().join('');
    S.comps = [...clone(COMPS), ...S.comps.filter((c) => !same(c) && !COMPS.some((x) => x.id === c.id))];
    if (!S.comps.some((c) => c.id === S.compId)) S.compId = S.comps[0].id;
    refresh(S.db);
    S.v = 2;
  }
  // Mỗi đội hình một bàn cờ. Bản cũ chia theo cấp (boards) thì lấy cấp cao nhất, gộp thế đã lưu (pos).
  const flat = (l) => l.map((x) => [x.id, x.r, x.c]);
  function oneBoard(c) {
    const top = Object.keys(c.boards || {}).map(Number).sort((x, y) => y - x)[0];
    if (top && c.boards[top].every(Array.isArray)) c.board ||= c.boards[top];
    if (c.pos) c.board = flat(C.layout(S.db || DATA, c, c.pos));
    delete c.boards; delete c.pos;
    return c;
  }
  if (!(S.v >= 5)) {
    for (const c of S.comps) {
      const x = COMPS.find((y) => y.id === c.id);
      if (x && !c.pos) { // đội hình mẫu: bổ sung bàn cờ, giữ tướng bạn đã thêm nếu đã sửa
        const same = JSON.stringify(c.targets) === JSON.stringify(x.targets);
        if (!c.boards || !Object.values(c.boards).flat().every(Array.isArray)) c.board = clone(x.board);
        c.bridge = [...new Set(same ? x.bridge : [...x.bridge, ...c.bridge])].filter((i) => !c.targets[i]);
        if (same) c.note = x.note;
      }
      oneBoard(c);
    }
    for (const m of [S.match, ...S.history.map((h) => h.match)]) { m.level = Math.max(MIN_LEVEL, m.level); m.talent ||= {}; m.pos ||= {}; }
    S.v = 5;
  }
  // Bản lưu trước khi có chủ lực: lấy theo đội hình mẫu, sắp lại thứ tự gom nếu bạn chưa đổi tướng.
  if (S.v < 6) {
    for (const c of S.comps) {
      const x = COMPS.find((y) => y.id === c.id), on = new Set((c.board || []).map((q) => q[0]));
      const key = (t) => Object.entries(t).sort().join();
      if (x && key(x.targets) === key(c.targets)) c.targets = clone(x.targets);
      c.core ||= x ? x.core.filter((i) => on.has(i)) : Object.keys(c.targets).slice(0, 1);
      c.late ||= x ? x.late.filter((i) => on.has(i)) : [];
    }
    S.v = 6;
  }
  // Meta mới 12/2026: đội hình mẫu bạn chưa sửa thì thay bằng bản mới, thêm đội hình mới. Đội hình đã sửa hoặc tự tạo giữ nguyên.
  if (S.v < 7) {
    const sig = (b) => (b || []).map((q) => `${q[0]}${q[1]}${q[2]}`).sort().join();
    const old = {
      's-knight': 'argali-knight05,berserker16,cannon-granny36,dwarf-sniper30,frost-knight01,goddess-of-war04,hell-knight07,light-blade37,sacred-lancer27,the-exile34',
      's-wings': 'carnation-elf01,doom-arbiter15,grimtouch07,mist-phantom-king21,mist-phantom-king26,qin-xuan02,soul-devourer36,taboo-witcher06,warpwood-sage04',
      's-cave': 'argali-knight04,god-of-war36,goddess-of-light16,grand-herald27,grimtouch07,lava-shaman05,omen-of-disaster17,redaxe-chief03,storm-shaman37,swordman06',
    };
    const goals = (t) => Object.entries(t).sort().join();
    S.comps = S.comps.map((c) => {
      const x = COMPS.find((y) => y.id === c.id);
      return x && goals(x.targets) === goals(c.targets) && sig(c.board) === (old[c.id] || sig(x.board)) ? { ...clone(x), name: c.name } : c;
    });
    S.comps.push(...clone(COMPS.filter((x) => x.id.startsWith('s-dragon') && !S.comps.some((c) => c.id === x.id))));
    const at = (c) => { const k = COMPS.findIndex((x) => x.id === c.id); return k < 0 ? 99 : k; };
    S.comps.sort((x, y) => at(x) - at(y));
    refresh(S.db);
    S.v = 7;
  }
  // Đơn vị vàng đổi từ G sang $: sửa ghi chú đã lưu
  if (S.v < 8) {
    for (const c of S.comps) if (c.note) c.note = c.note.replace(/(\d)G(?![\p{L}\d])/gu, (_, n) => `${n}$`);
    refresh(S.db);
    S.v = 8;
  }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* trình duyệt chặn lưu */ } };
  const save = () => { store(); if (S.sync && dirty()) syncSoon(); }; // thao tác trong trận không gọi server
  const db = () => S.db || DATA;
  const editDb = () => (S.db ||= clone(DATA));
  const comp = () => S.comps.find((c) => c.id === S.compId) || S.comps[0];

  // Mọi thao tác trong trận đi qua đây để hoàn tác được.
  function act(label, fn) {
    S.history.push({ label, match: clone(S.match), compId: S.compId });
    S.history = S.history.slice(-60);
    fn(S.match);
    save(); render();
  }
  function undo() {
    const h = S.history.pop();
    if (!h) return;
    S.match = h.match;
    if (S.comps.some((c) => c.id === h.compId)) S.compId = h.compId;
    save(); render();
  }
  const bump = (m, key, id, d) => { m[key][id] = Math.max(0, (m[key][id] || 0) + d); };
  function buy(p) { if ((S.match.own[p.id] || 0) < 9) act(`+1 ${p.name}`, (m) => bump(m, 'own', p.id, 1)); }
  function foe(p) { navigator.vibrate?.(25); act(`Địch +1 ${p.name}`, (m) => bump(m, 'seen', p.id, 1)); }
  function setLevel(d) {
    const to = Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, S.match.level + d));
    if (to !== S.match.level) act(to > SOFT_CAP && S.match.talent[35] !== 1 ? `Cấp ${to}, Limit Break` : `Cấp ${to}`, (m) => { m.level = to; if (to > SOFT_CAP) m.talent[35] = 1; });
  }
  function drop1(p, key = 'own') { if (S.match[key][p.id]) act(`${key === 'own' ? '−1' : 'Địch −1'} ${p.name}`, (m) => bump(m, key, p.id, -1)); }

  // Bàn cờ lưu trong đội hình (c.board); thay đổi trong trận nằm ở match.pos nên hoàn tác được.
  const posOf = () => S.match.pos[S.compId] || {};
  const board = () => C.layout(db(), comp(), posOf());
  const move = (label, changes) => act(label, (m) => { m.pos[S.compId] = { ...m.pos[S.compId], ...changes }; });
  // Bàn cờ sau khi thả quân vào ô, dùng để xem trước tộc hệ
  function after(list, key, r, c) {
    const from = list.find((x) => x.key === key), to = list.find((x) => x.r === r && x.c === c && x !== from);
    return [...list.filter((x) => x !== from && x !== to), { key, id: C.idOf(key), r, c }, ...(to && from ? [{ ...to, r: from.r, c: from.c }] : [])];
  }
  const step = (x) => (x.to > x.from ? `+${x.group} ${x.show[x.to - 1]}` : x.to ? `${x.group} còn ${x.show[x.to - 1]}` : `mất ${x.group}`);
  const told = (was, now) => { const d = C.traitDiff(db(), was, now); return d.length ? `, ${d.slice(0, 2).map(step).join(', ')}` : ''; };
  // Đưa quân vào ô. Từ bàn sang ô có quân thì đổi chỗ; từ ngoài vào thì thay quân đó.
  function place(key, r, c) {
    const now = board(), from = now.find((x) => x.key === key), to = now.find((x) => x.r === r && x.c === c);
    if (from && to === from) return;
    const name = C.byId(db())[C.idOf(key)].name;
    // Ghi cả vị trí các quân khác để không con nào tự nhảy ô.
    const keep = Object.fromEntries(now.filter((x) => key in posOf() || x.key in posOf()).map((x) => [x.key, [x.r, x.c]]));
    move(`${from ? `Chuyển ${name}` : `${name} lên bàn`}${told(now, after(now, key, r, c))}`, { ...keep, [key]: [r, c], ...(to ? { [to.key]: from ? [from.r, from.c] : null } : {}) });
    sel = C.idOf(key); render();
  }
  function autoPlace(p) {
    const at = C.freeCell(p, new Set(board().map((x) => `${x.r},${x.c}`)));
    if (at) place(p.id, ...at);
  }
  function takeOff(key) { const now = board(); move(`Bỏ ${C.byId(db())[C.idOf(key)].name}${told(now, now.filter((x) => x.key !== key))}`, { [key]: null }); }
  function toggleBan(g) { act(S.match.ban === g ? `Bỏ cấm ${g}` : `Cấm ${g}`, (m) => { m.ban = m.ban === g ? null : g; }); }

  // ---------- Mảnh giao diện ----------
  let sel = null, selComp = null, syn = null; // syn: tộc/hệ đang soi
  // // tướng đang xem ở khung dưới bàn cờ, bỏ chọn khi đổi đội hình
  const initials = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join('');
  const face = (p, stars = 0) => `<span class="face" data-g="${p.cost}$" style="--c:var(--c${p.cost})">${esc(initials(p.name))}${/^art\/[a-z0-9-]+\.webp$/.test(p.icon || '') ? `<img src="${esc(p.icon)}" alt="" draggable="false">` : ''}${stars > 1 ? `<u>${'★'.repeat(stars)}</u>` : ''}</span>`;
  // Tướng tự thêm hoặc ảnh lỗi thì hiện chữ viết tắt.
  document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);

  const synImg = (g) => `<img src="art/syn/${encodeURIComponent(g.toLowerCase().replace(/ /g, '-'))}.webp" alt="" draggable="false">`;
  // Dấu + trên tướng ngoài bàn. Mốc 2 con quá dễ có nên không ghi, tránh dấu nào cũng hiện.
  const badge = (gain) => { const g = gain?.find((x) => x.show[x.to - 1] > 2); return g ? `<s class="gain">+${synImg(g.group)}</s>` : ''; };
  // Dải tộc hệ. list: quân trên bàn, mine: quân đã có trong tay, was: bàn trước khi kéo (để tô phần thay đổi)
  // Vạch vàng đặc = mốc đang có, viền vàng = có khi đủ quân trên bàn, xám = chưa tới.
  function synBar(list, mine, { was, focus } = {}) {
    const own = Object.fromEntries(C.traits(db(), mine).map((x) => [x.group, x]));
    // Chưa đủ quân trong tay thì ghi số đang có trên số cần, ví dụ Knight 3/6.
    const label = (x) => { const o = own[x.group], goal = x.at[x.tier - 1]; return !x.at[0] ? '' : !x.tier ? `${x.n}/${x.at[0]}` : (o?.tier || 0) >= x.tier || x.solo ? x.show[x.tier - 1] : `${o?.n || 0}/${Math.min(goal, x.n)}`; };
    const diff = Object.fromEntries(was ? C.traitDiff(db(), was, list).map((x) => [x.group, x.to - x.from]) : []);
    const all = C.traits(db(), list), seen = new Set(all.map((x) => x.group));
    const gone = Object.keys(diff).filter((g) => !seen.has(g)).map((g) => ({ group: g, n: 0, at: [0], show: [0], tier: 0, max: 1, next: 0 }));
    const shown = [...gone, ...all].filter((x) => x.tier || diff[x.group] || (x.next === 1 && x.n > 1) || x.group === focus);
    shown.sort((x, y) => Math.abs(diff[y.group] || 0) - Math.abs(diff[x.group] || 0));
    return shown.map((x) => {
      const got = Math.min(own[x.group]?.tier || 0, x.tier), d = diff[x.group] || 0;
      return `<button class="sy ${got ? 'on' : x.tier ? 'plan' : 'near'} ${d > 0 ? 'up' : d < 0 ? 'down' : ''} ${focus === x.group ? 'sel' : ''}" data-s="${esc(x.group)}" aria-label="${esc(x.group)}, ${x.n} tướng, ${x.tier ? `đủ mốc ${x.show[x.tier - 1]}` : 'chưa đủ mốc'}">${synImg(x.group)}<b>${esc(x.group)} ${label(x)}</b><span class="pips">${Array.from({ length: x.max }, (_, k) => `<i class="${k < got ? 'f' : k < x.tier ? 'o' : ''}"></i>`).join('')}</span></button>`;
    }).join('') || '<span class="dim">Chưa có tộc hệ nào kích hoạt</span>';
  }

  // Đồ: biểu tượng, đồ của đội đang chơi, đội địch đang gặp
  const itemOf = (id) => Plan.byItem[id];
  const itemImg = (id) => `<img class="it q${itemOf(id).rar}" src="${itemOf(id).icon}" alt="${esc(itemOf(id).name)}" title="${esc(itemOf(id).name)}: ${esc(itemOf(id).what)}" draggable="false">`;
  const foes = () => S.match.foes || [];
  const gearOf = (c = comp(), on = board()) => Plan.itemsOf(db(), c, on, foes());

  // Vai trò của một tướng trong đội hình
  const isCore = (c, id) => !!c.core?.includes(id);
  const isLate = (c, id) => !c.targets[id] && !!c.late?.includes(id);
  const starsOf = (n) => (n >= 9 ? 3 : n >= 3 ? 2 : n ? 1 : 0);
  const goalStar = (c, id) => c.targets[id] || (isLate(c, id) ? 3 : Array.isArray(c.ones) && c.ones.includes(id) ? 1 : 2);
  // Sao cần có: vàng đặc là đã đạt, rỗng là còn thiếu, xanh là để cuối trận.
  const starRow = (c, id, got = 0) => `<u class="need"><s style="color:var(--c${piece(id).cost})">${piece(id).cost}$</s>${Array.from({ length: goalStar(c, id) }, (_, k) => `<i class="${k < got ? 'got' : k === 2 && isLate(c, id) ? 'late' : ''}">${k < got ? '★' : '☆'}</i>`).join('')}</u>`;
  const crown = (c, id) => (isCore(c, id) ? '<s class="crown">♛</s>' : '');
  const role = (c, id) => `${isCore(c, id) ? '♛ Chủ lực, ' : ''}${isLate(c, id) ? '2★ trước, cuối trận 3★' : `cần ${goalStar(c, id)}★`}`.replace(/^c/, 'C');

  // 32 ô bàn cờ; draw(quân) trả về nút của quân đó
  const cells = (list, draw) => Array.from({ length: 32 }, (_, k) => {
    const r = k >> 3, x = k % 8, q = list.find((y) => y.r === r && y.c === x);
    return `<div class="cell ${(r + x) % 2 ? 'odd' : ''}" data-r="${r}" data-c="${x}">${q ? draw(q) : ''}</div>`;
  }).join('');

  function headline(v, map) {
    const t = v.trouble;
    if (v.action === 'empty') return ['Thêm tướng cần cho đội hình', 'Chạm tên đội hình ở trên để sửa'];
    if (v.action === 'done') return ['Đủ bài, dồn vàng lên cấp', 'Mọi tướng cần đã đủ sao'];
    if (t?.status === 'out') return [`Bỏ ${t.star}★ ${map[t.id].name}, kho không đủ`, `Kho còn tối đa ${t.high} bản, bạn cần thêm ${t.need}`, true];
    const doing = v.action === 'level' ? `chưa roll, lên cấp ${comp().roll}` : `roll ở cấp ${S.match.level}`;
    const first = v.blocked ? `Bỏ cấm ${S.match.ban}, ` : v.ban ? `Cấm ${v.ban.group}, ` : '';
    const main = first + doing;
    const next = v.open.find((x) => x.status !== 'noShop');
    const sub = v.blocked ? `Lệnh cấm ${S.match.ban} đang chặn tướng bạn cần`
      : t ? `${map[t.id].name} đang bị tranh: kho còn ${t.low}–${t.high}, cần thêm ${t.need}`
        : !next ? 'Các tướng còn thiếu không bán trong shop'
          : v.ban && !S.match.fish ? `Cấm khi dư trên 50$. Gom ${map[next.id].name} trước`
            : v.action === 'level' ? `Giữ 50$ lấy lãi, thấy ${map[next.id].name} thì mua`
              : `Ưu tiên ${map[next.id].name}, còn thiếu ${next.need} bản`;
    return [main[0].toUpperCase() + main.slice(1), sub, v.blocked];
  }

  function render() {
    if (typeof live === 'function' && W.on) live();
    const d = db(), m = S.match, c = comp(), map = C.byId(d);
    const v = C.verdict(d, m, c);
    const last = S.history.at(-1);
    $('comp').innerHTML = `<b>${esc(c.name)}</b><small>${last ? `Vừa xong: ${esc(last.label)}` : 'Chạm để đổi đội hình'}</small>`;
    $('undo').disabled = !last;
    $('undo').setAttribute('aria-label', last ? `Hoàn tác ${last.label}` : 'Hoàn tác');

    const [a, b, bad] = headline(v, map);
    $('verdict').innerHTML = `<b>${esc(a)}</b><small>${esc(b)}</small>`;
    $('say').classList.toggle('bad', !!bad);
    const tap = v.blocked ? m.ban : v.ban?.group;
    $('doBan').hidden = !tap;
    $('doBan').dataset.g = tap || '';
    $('doBan').innerHTML = v.blocked ? 'Bỏ<br>cấm' : 'Đã<br>cấm';

    $('lv').textContent = m.level;
    $('odds').innerHTML = C.oddsAt(d, m, m.level).map((x, i) => (x ? `<i style="flex:${x};background:var(--c${i + 1})" title="${i + 1}$: ${x}%">${x}</i>` : '')).join('');

    // Bàn cờ
    const on = board();
    if (selComp !== c.id) syn = null;
    if (selComp !== c.id || !map[sel] || map[sel].hidden) sel = v.open[0]?.id || on[0]?.id || null;
    selComp = c.id;
    const mine = on.filter((x) => m.own[x.id]), traits = C.traits(d, on), focus = traits.find((x) => x.group === syn);
    if (!focus) syn = null;
    const gear = gearOf(c, on);
    const troubled = new Set(v.open.filter((t) => t.status === 'out' || t.status === 'tight').map((t) => t.id));
    $('board').innerHTML = cells(on, (q) => {
      const p = map[q.id], own = m.own[q.id] || 0, got = starsOf(own), goal = goalStar(c, q.id);
      return `<button class="pc ${focus ? (focus.ids.includes(q.id) ? 'lit' : 'fade') : ''} ${own ? '' : 'miss'} ${got >= goal ? 'ok' : ''} ${sel === q.id ? 'sel' : ''} ${troubled.has(q.id) ? 'bad' : ''} ${isCore(c, q.id) ? 'core' : ''} ${c.targets[q.id] === 3 ? 'three' : ''}" data-key="${esc(q.key)}" aria-label="${esc(p.name)}, ${role(c, q.id)}, đang có ${own} bản. Chạm để thêm 1">${face(p)}${crown(c, q.id)}${own ? `<em>${own}</em>` : ''}${gear[q.id] ? `<span class="its">${gear[q.id].slice(0, 4).map(itemImg).join('')}</span>` : ''}${starRow(c, q.id, got)}</button>`;
    });

    $('syn').innerHTML = synBar(on, mine, { focus: syn });

    // Danh sách cần gom, theo thứ tự ưu tiên
    const goals = [...Object.keys(c.targets), ...(c.late || []).filter((id) => isLate(c, id))].filter((id) => map[id]);
    $('goals').innerHTML = goals.map((id, k) => {
      const own = m.own[id] || 0, n = goalStar(c, id), need = C.COPIES[n];
      return `<button class="goal ${isCore(c, id) ? 'core' : ''} ${isLate(c, id) ? 'late' : ''} ${own >= need ? 'ok' : ''} ${sel === id ? 'sel' : ''}" data-i="${esc(id)}">${isLate(c, id) ? 'Sau' : k + 1}. ${isCore(c, id) ? '♛ ' : ''}${esc(map[id].name)} <b>${n}★</b> ${own}/${need}</button>`;
    }).join('') || '<span class="dim">Chưa chọn tướng cần gom sao. Vào Sửa đội hình để chọn.</span>';

    // Khung tướng đang chọn
    const p = map[sel], key = on.find((x) => x.id === sel)?.key;
    if (focus) {
      const r = d.synergies[syn], o = C.traits(d, mine).find((x) => x.group === syn), got = o?.tier || 0, goal = focus.at[focus.tier - 1];
      const more = focus.blocked ? 'Đang tắt vì còn tộc hệ khác' : focus.solo ? (focus.tier ? 'Đang bật' : `Đang có ${focus.n} loại nên không bật`) : got < focus.tier && !focus.solo && (o?.n || 0) < focus.n ? `Đang có ${o?.n || 0}/${Math.min(goal, focus.n)}, còn thiếu các con xám` : focus.next ? `Thêm ${focus.next} tướng ${syn} là lên mốc ${focus.show[focus.tier]}` : 'Đã đạt mốc cao nhất';
      $('panel').innerHTML = `<span class="synBig">${synImg(syn)}</span><div class="info"><b>${esc(syn)} <span class="mile">${focus.show.map((x, k) => `<i class="${k < got ? 'f' : k < focus.tier ? 'o' : ''}">${x}</i>`).join('')}</span></b><span class="hi">${more}</span><small class="wrap">${esc(r.what || 'Kéo tướng sáng bên dưới lên bàn để thêm')}${r.guess ? ' (mốc chưa kiểm chứng)' : ''}</small></div><button class="shut" data-shut>Đóng</button>`;
    } else if (!p) $('panel').innerHTML = '<span class="dim">Đội hình này chưa có tướng. Kéo tướng bên dưới lên bàn hoặc sửa đội hình.</span>';
    else {
      const star = goalStar(c, p.id), own = m.own[p.id] || 0, t = C.targetInfo(d, m, p, star, { level: Math.max(m.level, c.roll) });
      const line = { done: `Đủ ${star}★`, noShop: 'Không bán trong shop', out: `Không đủ, kho còn ${t.low}–${t.high}`, tight: `Bị tranh, kho còn ${t.low}–${t.high}` }[t.status] || `${pct(t.chance)} ${m.level < c.roll ? `ở cấp ${c.roll}` : 'mỗi shop'}`;
      const step = (k, label, n, max) => `<div class="stp"><button data-do="${k}-" ${n ? '' : 'disabled'} aria-label="Bớt 1 bản ${label}">−</button><span>${label}<b>${n}</b></span><button data-do="${k}+" ${n >= max ? 'disabled' : ''} aria-label="Thêm 1 bản ${label}">+</button></div>`;
      $('panel').innerHTML = `${face(p, starsOf(own))}<div class="info"><b>${esc(p.name)} <span class="g g${p.cost}">${p.cost}$</span></b>${key || c.targets[p.id] ? `<span>${role(c, p.id)}</span>` : ''}<span class="${troubled.has(p.id) ? 'err' : 'hi'}">${line}</span>${gear[p.id] ? `<small class="tags its">${gear[p.id].map(itemImg).join('')}</small>` : `<small class="tags">${C.synergies(p).map((g) => `${synImg(g)}${esc(g)}`).join(' ')}</small>`}</div>
        <div class="stps">${step('own', 'Có', own, 9)}${step('seen', 'Địch', m.seen[p.id] || 0, 99)}</div>
        <div class="stps side"><button data-do="sell" ${own ? '' : 'disabled'}>Bán hết</button><button data-do="${key ? 'off' : 'on'}">${key ? 'Bỏ ra' : 'Lên bàn'}</button></div>`;
    }

    // Tướng ghép được
    const fit = C.fits(d, m, c, on).filter((x) => !syn || C.synergies(x.p).includes(syn));
    $('cap').innerHTML = `<b>${on.length}</b><small>quân</small><small>Tất cả ▸</small>`;
    $('tray').innerHTML = fit.map((x) => `<button class="tile ${x.banned || x.p.inShop === false ? 'off' : ''} ${sel === x.p.id ? 'sel' : ''} ${x.planned ? 'plan' : ''}" data-key="${esc(x.p.id)}" aria-label="${esc(x.p.name)}, kéo lên bàn">${face(x.p, starsOf(x.own))}${x.own ? `<em>${x.own}</em>` : ''}${badge(x.gain)}<span>${esc(x.p.name)}</span></button>`).join('') || '<span class="dim">Không còn tướng nào khác</span>';

    $('ban').innerHTML = m.ban ? `<small>Đang cấm</small>${esc(m.ban)}` : 'Cấm';
    $('ban').classList.toggle('on', !!m.ban);
const nx = C.nextTalent(m), side = nx && C.talentTips(d, m, c)[nx].side;
    $('talent').innerHTML = nx ? `<small>Talent vòng ${nx}</small>${side ? `${DATA.talents[nx][1][0].split(' ')[0]} ▸` : `◂ ${DATA.talents[nx][0][0].split(' ')[0]}`}` : `<small>Talent</small><span class="tl">${[5, 15, 25, 35].map((r) => `<i class="${m.talent[r] === undefined ? '' : 'on'}">${m.talent[r] === undefined ? '·' : m.talent[r] ? '▸' : '◂'}</i>`).join('')}</span>`;
    const hot = Plan.wantOf(d, c, on, foes());
    $('gear').innerHTML = `<small>Đồ</small><span class="its">${['SR', 'UR'].map((r) => (hot[r][0] ? itemImg(hot[r][0].id) : '')).join('')}</span>`;
    $('tips').classList.toggle('on', foes().length > 0);
    $('legends').innerHTML = `<small>5$ lộ</small>${m.legends.length}/10`;
  }

  // ---------- Thao tác trên bàn: chạm = +1, nhấn giữ = địch +1, kéo = đổi chỗ, kéo ra ngoài = bỏ ----------
  // Mỗi vùng: drop(key, hàng, cột), out(key) khi thả ra ngoài, tap(key), hold(key). Màn sửa đội hình khai báo vùng riêng.
  const piece = (key) => C.byId(db())[C.idOf(key)];
  const zones = {
    board: {
      list: board, bar: () => [$('syn'), S.match.own],
      drop: place, out: (key) => { sel = C.idOf(key); takeOff(key); },
      tap: (key) => { const p = piece(key); sel = p.id; syn = null; if ((S.match.own[p.id] || 0) < 9) buy(p); else render(); flash(p.id); },
      hold: (key) => { const p = piece(key); sel = p.id; syn = null; foe(p); flash(p.id); },
    },
    tray: { list: board, bar: () => [$('syn'), S.match.own], drop: place, out: () => {}, tap: (key) => { sel = C.idOf(key); syn = null; render(); } },
  };
  let press = null; // { key, zone, id, x, y, timer, ghost, done }
  const cellAt = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest('.cell');
  const mark = (cell) => { document.querySelectorAll('.cell.over').forEach((x) => x.classList.remove('over')); cell?.classList.add('over'); };
  // Đang kéo: dải tộc hệ hiện kết quả nếu thả ở đây, nhãn trên quân ghi mốc được hoặc mất
  function preview(cell) {
    const { key, zone, ghost } = press, at = cell ? `${cell.dataset.r}${cell.dataset.c}` : 'out';
    if (press.at === at) return;
    press.at = at;
    const now = zone.list(), next = cell ? after(now, key, +cell.dataset.r, +cell.dataset.c) : now.filter((x) => x.key !== key);
    const [el, own] = zone.bar(), has = (l) => (own ? l.filter((x) => own[x.id] || x.key === key) : l);
    el.innerHTML = synBar(next, has(next), { was: now });
    el.scrollLeft = 0;
    const d = C.traitDiff(db(), now, next);
    ghost.querySelector('.tip')?.remove();
    if (d.length) ghost.insertAdjacentHTML('beforeend', `<div class="tip">${d.slice(0, 3).map((x) => `<span class="${x.to > x.from ? 'up' : 'down'}">${esc(step(x))}</span>`).join('')}</div>`);
    ghost.classList.toggle('left', press.x2 > innerWidth - 130);
  }
  const endPress = () => { clearTimeout(press?.timer); press?.ghost?.remove(); mark(null); document.body.classList.remove('dragging'); press = null; };
  const zoneOf = (e) => zones[e.target.closest?.('[data-zone]')?.dataset.zone];
  addEventListener('pointerdown', (e) => {
    const zone = zoneOf(e), el = zone && e.target.closest('[data-key]');
    if (!el || e.button !== 0 || press) return;
    press = { key: el.dataset.key, zone, x: e.clientX, y: e.clientY, id: e.pointerId };
    if (zone.hold) press.timer = setTimeout(() => { press.done = true; zone.hold(press.key); }, 450);
  });
  addEventListener('contextmenu', (e) => { if (zoneOf(e)) e.preventDefault(); });
  addEventListener('pointermove', (e) => {
    if (!press || press.done || e.pointerId !== press.id) return;
    if (!press.ghost) {
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) < 8) return;
      clearTimeout(press.timer);
      press.ghost = Object.assign(document.createElement('div'), { className: 'ghost', innerHTML: face(piece(press.key)) });
      ($('sheet').open ? $('sheet') : document.body).append(press.ghost); document.body.classList.add('dragging');
    }
    press.ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    press.x2 = e.clientX;
    const cell = cellAt(e);
    mark(cell); preview(cell);
  });
  addEventListener('pointerup', (e) => {
    if (!press || e.pointerId !== press.id) return;
    const { key, zone, ghost, done } = press, cell = ghost && cellAt(e);
    endPress();
    if (ghost) render();
    if (done) return;
    if (!ghost) zone.tap(key); else if (cell) zone.drop(key, +cell.dataset.r, +cell.dataset.c); else zone.out(key);
  });
  addEventListener('pointercancel', (e) => { if (press && e.pointerId === press.id) { endPress(); render(); } });
  // Bàn phím: Enter hoặc Space giống như chạm.
  addEventListener('click', (e) => { const el = e.detail === 0 && e.target.closest?.('[data-key]'); if (el) zoneOf(e)?.tap(el.dataset.key); });
  const flash = (id) => document.querySelectorAll('.pc').forEach((x) => { if (C.idOf(x.dataset.key) === id) x.classList.add('hit'); });
  $('goals').addEventListener('click', (e) => { const id = e.target.closest('[data-i]')?.dataset.i; if (id) { sel = id; syn = null; render(); } });
  $('panel').addEventListener('click', (e) => {
    if (e.target.closest('[data-shut]')) { syn = null; render(); return; }
    const k = e.target.closest('[data-do]')?.dataset.do, p = C.byId(db())[sel];
    if (!k || !p) return;
    if (k === 'own+') buy(p); else if (k === 'own-') drop1(p); else if (k === 'seen+') foe(p); else if (k === 'seen-') drop1(p, 'seen');
    else if (k === 'sell') act(`Bán hết ${p.name}`, (m) => { m.own[p.id] = 0; });
    else if (k === 'on') autoPlace(p);
    else takeOff(board().find((x) => x.id === p.id).key);
  });

  // Mọi tướng ghép được, và lưu hoặc trả lại thế bàn
  $('cap').onclick = () => {
    let q = '';
    const list = () => {
      const on = board(), ids = new Set(on.map((x) => x.id)), fit = C.fits(db(), S.match, comp(), on), has = new Set(fit.map((x) => x.p.id));
      const hit = (p) => `${p.name} ${C.synergies(p).join(' ')} ${p.cost}$ ${p.cost}g`.toLowerCase().includes(q);
      const tile = (p, note) => `<button class="mem" data-i="${esc(p.id)}">${face(p)}<span>${esc(p.name)}</span><small>${esc(note)}</small></button>`;
      const block = (t, l) => (l.length ? `<h3>${t}</h3><div class="mems">${l.join('')}</div>` : '');
      const f = fit.filter((x) => hit(x.p)), why = (x) => (x.banned ? 'Đang bị cấm' : x.p.inShop === false ? 'Không bán' : x.shared.join(', ') || 'Wizard');
      return block('Có trong đội hình này', f.filter((x) => x.planned).map((x) => tile(x.p, why(x))))
        + block('Chung tộc/hệ với bàn cờ', f.filter((x) => !x.planned).map((x) => tile(x.p, why(x))))
        + block('Tướng khác', db().pieces.filter((p) => !p.hidden && !ids.has(p.id) && !has.has(p.id) && hit(p)).map((p) => tile(p, C.synergies(p).join(', ')))) || '<p class="dim">Không tìm thấy tướng.</p>';
    };
    const top = () => `${board().length} quân trên bàn. Chạm tướng để đưa lên bàn trong trận này.`;
    sheet('Tướng ghép được', `<p id="fTop" class="dim">${top()}</p><label>Tìm tên, tộc/hệ, giá<input id="fFind" type="search" autocomplete="off"></label><div class="acts"><button data-keep>Lưu bàn này vào đội hình</button><button data-orig>Bỏ thay đổi trong trận</button><button data-ed>Sửa đội hình</button></div><div id="fList">${list()}</div>`,
      (e) => {
        const t = e.target.closest('button');
        if (!t) return;
        if ('ed' in t.dataset) return editComp(comp());
        if ('keep' in t.dataset) { const c = comp(); c.board = flat(board()); for (const [id] of c.board) if (!c.targets[id] && !c.bridge.includes(id)) c.bridge.push(id); act('Lưu bàn cờ', (m) => { delete m.pos[c.id]; }); t.textContent = 'Đã lưu'; return; }
        if ('orig' in t.dataset) { act('Bỏ thay đổi bàn cờ', (m) => { delete m.pos[S.compId]; }); } else if (t.dataset.i) autoPlace(C.byId(db())[t.dataset.i]);
        $('fList').innerHTML = list(); $('fTop').textContent = top();
      },
      (e) => { if (e.target.id === 'fFind') { q = e.target.value.trim().toLowerCase(); $('fList').innerHTML = list(); } });
  };

  // Talent: mỗi mốc chọn nhánh trái hoặc phải, chạm lại để bỏ
  $('talent').onclick = function talents() {
    const m = S.match, tips = C.talentTips(db(), m, comp()), nx = C.nextTalent(m), name = (r, n) => DATA.talents[r][n][0];
    const rows = Object.entries(DATA.talents).map(([r, two]) => `<h3>Vòng ${r}</h3><div class="two">${two.map(([name, what, when], i) => `<button class="tal ${m.talent[r] === i ? 'on' : ''}" data-r="${r}" data-n="${i}" aria-pressed="${m.talent[r] === i}"><b>${i ? `${name} ▸` : `◂ ${name}`}</b><span>${what}</span><small>${tips[r].side === i ? `★ ${esc(tips[r].why)}${tips[r].src ? ' (nguồn khuyên)' : ''}` : `Khi: ${when[0].toLowerCase()}${when.slice(1)}`}</small></button>`).join('')}</div>`).join('');
    sheet('Talent', `${nx ? `<button class="primary quick" data-r="${nx}" data-n="${tips[nx].side}"><b>Vòng ${nx}: chọn ${name(nx, tips[nx].side)}</b><small>${esc(tips[nx].why)}</small></button>` : ''}${rows}<h3>Khác</h3><button class="tal wide ${m.fish ? 'on' : ''}" data-fish aria-pressed="${m.fish}"><b>Fishing Prohibited</b><span>Trận này được cấm tộc/hệ miễn phí</span></button><p class="dim">Honor the Worthy, Elite Forces và Limit Break được tính vào giá mua, tỉ lệ shop và cấp tối đa. Tỉ lệ từ cấp 13 trở lên chưa có số công bố, app dùng số của cấp 12.</p>`,
      (e) => {
        const t = e.target.closest('button');
        if (!t) return;
        if ('fish' in t.dataset) act(m.fish ? 'Tắt cấm miễn phí' : 'Bật cấm miễn phí', (x) => { x.fish = !x.fish; });
        else if (t.dataset.r) {
          const r = +t.dataset.r, n = +t.dataset.n, off = S.match.talent[r] === n;
          act(`${off ? 'Bỏ' : 'Chọn'} ${DATA.talents[r][n][0]}`, (x) => { if (off) delete x.talent[r]; else x.talent[r] = n; if (r === 35 && x.talent[35] !== 1) x.level = Math.min(x.level, SOFT_CAP); });
        } else return;
        talents();
      });
  };
  // ---------- Đồ và gợi ý ----------
  const itemRow = (id, note, vs) => `<div class="row itRow">${itemImg(id)}<span><b>${esc(itemOf(id).name)}</b>${vs?.length ? ` <span class="tag">Trị ${esc(vs.join(', '))}</span>` : ''}<br><span class="dim">${esc(note || itemOf(id).what)}</span></span></div>`;
  const WHEN = { N: 'đồ thường', R: 'vòng 3, 15', SR: 'từ vòng 25 hoặc đúc lại', SSR: 'từ vòng 35 hoặc đúc lại', UR: 'chủ yếu nhờ đúc lại' };
  $('gear').onclick = function gearSheet() {
    const c = comp(), on = board(), map = C.byId(db()), gear = gearOf(c, on), want = Plan.wantOf(db(), c, on, foes());
    const holders = Object.entries(gear).sort((a, b) => isCore(c, b[0]) - isCore(c, a[0]));
    sheet(`Đồ cho ${c.name}`, `<h3>Ai cầm gì</h3>${holders.map(([id, l]) => `<div class="row">${face(map[id])}<span><b>${isCore(c, id) ? '♛ ' : ''}${esc(map[id].name)}</b><span class="itLine">${l.map((x) => `<button class="itBtn" data-it="${esc(x)}">${itemImg(x)}<small>${esc(itemOf(x).name)}</small></button>`).join('')}</span></span></div>`).join('') || '<p class="dim">Bàn đang trống. Kéo quân lên bàn là có gợi ý đồ.</p>'}
      <p id="itInfo" class="dim">Chạm một món để xem tác dụng.</p>
      <div class="acts"><button class="primary" data-edit>Sửa đồ của đội này</button><button data-foe>${foes().length ? 'Đổi đội địch' : 'Chọn đội địch để chỉnh đồ'}</button></div>
      <h3>Nên lấy món nào</h3><p class="dim">Món đầu ưu tiên nhất.${foes().length ? ` Đã tính theo địch: ${esc(foes().map((f) => Plan.byFoe[f]?.name).filter(Boolean).join(', '))}.` : ''} Đồ thừa nên đúc lại thành phẩm <b>${Plan.recastOf(c)}</b>.</p>
      ${Items.RARITY.map((r) => `<h3 class="t${r}">${r} <small class="dim">${WHEN[r]}</small></h3>${want[r].slice(0, 6).map((x) => itemRow(x.id, '', x.vs)).join('')}`).join('')}
      <p class="dim">Tên đồ tạm dịch từ bản tiếng Nhật nên có thể khác trong game, hãy nhận theo hình.</p>`,
    (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.it) { const x = itemOf(t.dataset.it); $('itInfo').innerHTML = `<b>${esc(x.name)}</b> (${x.rar}): ${esc(x.what)}`; }
      else if ('edit' in t.dataset) editComp(comp(), { gear: true });
      else if ('foe' in t.dataset) $('tips').onclick();
    });
  };

  // Gợi ý đội hình và khắc chế: chọn đội địch, đồ đang có
  $('tips').onclick = function tipSheet() {
    const d = db(), m = S.match, map = C.byId(d), on = new Set(board().map((x) => x.id)), plan = Plan.counter(d, foes()), got = m.got || [], list = Plan.recommend(d, m, S.comps);
    const blank = !foes().length && !got.length && !Object.values(m.own).some(Boolean);
    const place = plan.foes.map((f) => `<div class="row"><span><b>${esc(f.name)}</b>: ${esc(f.risk)}.<br><span class="dim">${esc(f.place)}</span></span></div>`).join('');
    sheet('Gợi ý đội hình và khắc chế', `<h3>Địch đang chơi gì?</h3><p class="dim">Chạm các đội bạn thấy trong trận.</p><div class="foes">${Items.FOES.map((f) => `<button class="foe ${foes().includes(f.id) ? 'on' : ''}" data-foe="${f.id}" aria-pressed="${foes().includes(f.id)}">${synImg(f.syn)}<span>${esc(f.name)}</span></button>`).join('')}</div>
      ${plan.foes.length ? `<h3>Cách khắc chế</h3>${place}${plan.add.length ? `<h3>Quân nên thêm</h3><div class="adds">${plan.add.slice(0, 8).map((x) => `<button class="row add" data-add="${esc(x.id)}" ${on.has(x.id) ? 'disabled' : ''}>${face(map[x.id])}<span><b>${esc(map[x.id].name)}</b><br><span class="dim">${esc([...new Set(x.why)].join('. '))}. Trị ${esc(x.foes.join(', '))}</span></span><b>${on.has(x.id) ? 'Đã có' : 'Lên bàn'}</b></button>`).join('')}</div>` : ''}
      <h3>Đồ nên ưu tiên</h3>${plan.items.slice(0, 8).map((x) => itemRow(x.id, '', x.foes)).join('')}` : ''}
      <h3>Bạn có món nào sau đây không?</h3><div class="foes">${Items.HOOKS.map((h) => `<button class="foe ${got.includes(h.item) ? 'on' : ''}" data-got="${h.item}" aria-pressed="${got.includes(h.item)}">${itemImg(h.item)}<span>${esc(itemOf(h.item).name)}</span></button>`).join('')}</div>
      <h3>Đội hình nên chơi</h3><p class="dim">${blank ? 'Chưa có thông tin trận nên đang xếp theo mùa mới nhất. Ghi quân đang có hoặc chọn đội địch để xếp lại.' : 'Xếp theo quân đang có, đồ đang có và đội địch.'}</p>
      ${list.slice(0, 6).map((x, k) => `<div class="row ${x.comp.id === S.compId ? 'sel' : ''}"><span class="no">${k + 1}</span><div><b>${esc(x.comp.name)}</b><br>${x.why.length ? `<span class="hi">${esc(x.why.join('. '))}</span><br>` : ''}${x.bad.length ? `<span class="err">${esc(x.bad.join('. '))}</span><br>` : ''}${!x.why.length && !x.bad.length ? `<span class="dim">${esc(x.comp.note || `Roll ở cấp ${x.comp.roll}`)}</span><br>` : ''}<span class="faces">${Object.keys(x.comp.targets).filter((i) => map[i]).slice(0, 5).map((i) => face(map[i])).join('')}</span></div>${x.comp.id === S.compId ? '<b class="hi">Đang chơi</b>' : `<button data-use="${esc(x.comp.id)}">Dùng</button>`}</div>`).join('')}`,
    (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      const flip = (l = [], x) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
      if (t.dataset.foe) act(`Địch chơi ${Plan.byFoe[t.dataset.foe].name}`, (x) => { x.foes = flip(x.foes, t.dataset.foe); });
      else if (t.dataset.got) act(`Có ${itemOf(t.dataset.got).name}`, (x) => { x.got = flip(x.got, t.dataset.got); });
      else if (t.dataset.add) autoPlace(map[t.dataset.add]);
      else if (t.dataset.use) { act('Đổi đội hình', () => { S.compId = t.dataset.use; }); return $('sheet').close(); }
      else return;
      const y = $('sheetBody').scrollTop; tipSheet(); $('sheetBody').scrollTop = y;
    });
  };
  $('doBan').onclick = (e) => toggleBan(e.currentTarget.dataset.g);
  $('syn').addEventListener('click', (e) => { const g = e.target.closest('[data-s]')?.dataset.s; if (g) { syn = syn === g ? null : g; render(); $('tray').scrollLeft = 0; } });
  $('ban').onclick = function banSheet() {
    const d = db(), m = S.match, c = comp(), map = C.byId(d), list = C.rankBans(d, m, c);
    const groups = [...list, ...[...new Set(d.pieces.filter((p) => !p.hidden).flatMap(C.synergies))].filter((g) => !list.some((x) => x.group === g)).map((g) => ({ group: g, cost: C.banCost(d, m, g), gain: 0, warn: [] }))]
      .filter((x) => x.group === m.ban || C.banCost(d, m, x.group));
    const why = (x) => { const hit = Object.keys(c.targets).filter((i) => map[i] && C.inGroup(map[i], x.group)); return hit.length ? `Chặn ${hit.map((i) => map[i].name).join(', ')}` : x.warn.length ? `Chặn ${x.warn.map((i) => map[i].name).join(', ')}` : x.gain ? `Tướng cần ra nhiều hơn ${num(x.gain * 100)}%` : 'Không giúp gì'; };
    sheet('Cấm tộc hệ', `<p class="dim">${c.noBan ? 'Đội hình này không nên cấm, để dành vàng lên cấp.' : `Xếp theo mức lợi. ★ là nhóm ${c.src ? 'nguồn đội hình khuyên cấm' : 'đã chọn cho đội hình này'}.`} Chạm để ghi đã cấm, chạm lại để bỏ.</p>${groups.map((x) => `<button class="row banRow ${x.group === m.ban ? 'on' : ''}" data-g="${esc(x.group)}" aria-pressed="${x.group === m.ban}">${synImg(x.group)}<span><b>${esc(x.group)}${x.group === c.srcBan ? ' ★' : ''}</b><small>${esc(why(x))}</small></span><b>${m.fish ? 0 : x.cost}$</b></button>`).join('')}`,
      (e) => { const g = e.target.closest('[data-g]')?.dataset.g; if (g) { toggleBan(g); $('sheet').close(); } });
  };
  $('lvUp').onclick = () => setLevel(1);
  $('lvDown').onclick = () => setLevel(-1);
  $('pickLv').onclick = () => sheet('Bạn đang ở cấp mấy?', `<p class="dim">Cấp 11 trở lên cần talent Limit Break, app sẽ tự bật.</p><div class="lvs">${Array.from({ length: MAX_LEVEL - MIN_LEVEL + 1 }, (_, k) => [k + MIN_LEVEL, C.oddsAt(db(), S.match, k + MIN_LEVEL)]).map(([l, r]) => `<button data-l="${l}" class="${+l === S.match.level ? 'on' : ''}"><b>${l}</b><span class="odds">${r.map((x, i) => (x ? `<i style="flex:${x};background:var(--c${i + 1})">${x}</i>` : '')).join('')}</span></button>`).join('')}</div>`,
    (e) => { const l = +e.target.closest('[data-l]')?.dataset.l; if (l) { setLevel(l - S.match.level); $('sheet').close(); } });
  $('undo').onclick = undo;
  $('reset').onclick = () => { sel = null; act('Trận mới', () => { S.match = newMatch(); }); };
  document.addEventListener('keydown', (e) => {
    if ($('sheet').open || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = /^Digit([1-8])$/.exec(e.code)?.[1];
    const p = n && C.byId(db())[Object.keys(comp().targets)[n - 1]];
    if (p) (e.shiftKey ? foe : buy)(p);
    else if (e.key === 'Backspace' && sel) drop1(C.byId(db())[sel]);
    else if (e.key === '+' || e.key === '=') setLevel(1);
    else if (e.key === '-') setLevel(-1);
    else if (e.key.toLowerCase() === 'z') undo();
  });

  // ---------- Bảng phụ ----------
  let onClick = null, onInput = null;
  function sheet(title, html, click, input) {
    $('sheetTitle').textContent = title;
    $('sheetBody').innerHTML = html;
    onClick = click; onInput = input;
    if (!$('sheet').open) { $('sheet').showModal(); $('sheetBody').scrollTop = 0; }
  }
  $('sheetBody').addEventListener('click', (e) => onClick?.(e));
  $('sheetBody').addEventListener('input', (e) => onInput?.(e));
  $('close').onclick = () => $('sheet').close();
  $('sheet').addEventListener('close', () => {
    render();
    if (!$('sheet').open) $('sheetBody').innerHTML = ''; // sự kiện này đến trễ, có thể bảng khác đã mở
  });

  // Cách tính và chỉnh số bản
  $('verdict').onclick = function detail() {
    const d = db(), m = S.match, c = comp(), map = C.byId(d), v = C.verdict(d, m, c);
    const step = (key, id, label, n) => `<div class="step"><button data-k="${key}" data-i="${esc(id)}" data-d="-1" aria-label="Bớt ${label}">−</button><span><b>${n}</b>${label}</span><button data-k="${key}" data-i="${esc(id)}" data-d="1" aria-label="Thêm ${label}">+</button></div>`;
    const rows = Object.entries(c.targets).filter(([id]) => map[id]).map(([id, star]) => {
      const p = map[id], t = C.targetInfo(d, m, p, star, { level: v.level });
      return `<div class="row" style="flex-wrap:wrap">${face(p)}<div style="min-width:170px"><b>${esc(p.name)} ${star}★</b><br><span class="dim">${t.status === 'done' ? 'Đã đủ bản' : t.status === 'noShop' ? 'Không bán trong shop. Có thể lấy bằng Egersis Pact, lời mời Pandaman hoặc Thrill Box.' : `Thiếu ${t.need} bản, kho còn ${t.low}–${t.high}. Mỗi shop ra ${pct(t.chanceLow)}–${pct(t.chanceHigh)}. ${Number.isFinite(t.shops) ? `Trung bình ${num(t.shops)} shop (${num(t.rollGold)}$) và ${t.buyGold}$ mua.` : 'Kho không đủ để lên sao này.'}`}</span></div><div class="steps">${step('own', id, 'có', m.own[id] || 0)}${step('seen', id, 'địch', m.seen[id] || 0)}</div></div>`;
    }).join('');
    const bans = v.bans.slice(0, 8).map((b) => `<div class="row"><div><b>${esc(b.group)}</b>${b.group === c.srcBan ? ' ★' : ''}<br><span class="dim">Giá ${b.cost}$, tỉ lệ ra tướng cần tăng ${num(b.gain * 100, 1)}%. ${b.cost ? `Hòa vốn sau ${num(b.breakEven)} shop. ` : ''}${b.net >= 0 ? `Lời khoảng ${num(b.net, 1)}$` : `Lỗ khoảng ${num(-b.net, 1)}$`}.${b.warn.length ? ` Chặn tướng ghép thêm: ${esc(b.warn.map((i) => map[i].name).join(', '))}.` : ''}</span></div></div>`).join('');
    sheet('Vì sao gợi ý vậy', `<p class="dim">Tính ở cấp ${v.level}${m.ban ? `, đang cấm ${esc(m.ban)}` : ''}.${c.note ? ` ${esc(c.note)}` : ''}</p>${rows}
      <h3>Nhóm nên cấm</h3><p class="dim">Lời lỗ tính trên ${d.horizon} shop còn lại trong trận, gồm shop miễn phí đầu vòng. ★ là nhóm ${c.src ? 'mà nguồn đội hình khuyên cấm' : 'đã chọn cho đội hình này'}.</p>${bans || '<p class="dim">Không có nhóm nào giúp tăng tỉ lệ.</p>'}
      <h3>Chưa chắc chắn</h3><p class="dim">Số ô mỗi shop (đang tính ${d.slots}) và việc lệnh cấm chỉ áp dụng cho shop của bạn. Kiểm tra trong game rồi sửa ở menu, mục Luật. Hệ Druid ghép sao cần ít bản hơn, app chưa tính.</p>`,
    (e) => {
      const b = e.target.closest('[data-k]');
      if (!b) return;
      const { k, i, d: dd } = b.dataset;
      const next = (S.match[k][i] || 0) + +dd;
      if (next < 0 || (k === 'own' && next > 9)) return;
      act(`${k === 'own' ? 'Có' : 'Địch'} ${next} ${map[i].name}`, (x) => bump(x, k, i, +dd));
      detail();
    });
  };

  $('legends').onclick = function legends() {
    const list = db().pieces.filter((p) => p.cost === 5 && !p.hidden && p.inShop !== false);
    sheet('Tướng 5$ đã lộ', `<p class="dim">Chạm các tướng 5$ đã hiện trong trận (tối đa 10). Việc này làm giá cấm và tỉ lệ 5$ đúng hơn, bỏ qua cũng được.</p><div class="chips">${list.map((p) => `<button class="chip ${S.match.legends.includes(p.id) ? 'on' : ''}" data-i="${esc(p.id)}">${face(p)}<span>${esc(p.name)}<small>${esc(C.synergies(p).join(', '))}</small></span></button>`).join('')}</div>`,
      (e) => {
        const id = e.target.closest('.chip')?.dataset.i;
        if (!id) return;
        const has = S.match.legends.includes(id);
        if (!has && S.match.legends.length >= 10) return;
        act(`5$ ${C.byId(db())[id].name}`, (m) => { m.legends = has ? m.legends.filter((x) => x !== id) : [...m.legends, id]; });
        legends();
      });
  };

  // Chọn và soạn đội hình
  $('comp').onclick = function comps() {
    const map = C.byId(db());
    sheet('Đội hình', `${S.comps.map((c) => `<div class="row ${c.id === S.compId ? 'sel' : ''}"><button class="pick" data-use="${esc(c.id)}"><b>${esc(c.name)}</b> <span class="dim">roll cấp ${c.roll}${c.src ? `, mùa ${esc(c.src)}` : ''}</span><span class="synRow">${C.traits(db(), C.layout(db(), c)).filter((x) => x.tier).slice(0, 6).map((x) => `<i>${synImg(x.group)}${x.show[x.tier - 1]}</i>`).join('')}</span><span class="faces">${Object.keys(c.targets).filter((i) => map[i]).map((i) => `<span class="fc ${isCore(c, i) ? 'core' : ''}">${face(map[i])}${crown(c, i)}${starRow(c, i)}</span>`).join('') || '<span class="dim">Chưa có tướng</span>'}</span></button><span class="rowActs"><button data-edit="${esc(c.id)}">Sửa</button>${S.comps.length > 1 ? `<button data-del="${esc(c.id)}" aria-label="Xóa ${esc(c.name)}">Xóa</button>` : ''}</span></div>`).join('')}
      <div class="acts"><button class="primary" data-new>Tạo đội hình</button>${COMPS.some((x) => !S.comps.some((c) => c.id === x.id)) ? '<button data-restore>Lấy lại đội hình mẫu đã xóa</button>' : ''}</div><p class="dim">Đội hình mẫu lấy từ bài tổng hợp của người chơi Nhật きんぴら, mùa S40 (11 và 12/2026) và S39 (10/2026). Mùa mới đứng trước.</p>`,
    (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.use) { if (t.dataset.use !== S.compId) act('Đổi đội hình', () => { S.compId = t.dataset.use; }); $('sheet').close(); }
      else if (t.dataset.edit) editComp(S.comps.find((c) => c.id === t.dataset.edit));
      else if (t.dataset.del) {
        if (!t.classList.contains('sure')) { document.querySelectorAll('.sure').forEach((b) => { b.classList.remove('sure'); b.textContent = 'Xóa'; }); t.classList.add('sure'); t.textContent = 'Xóa hẳn?'; return; }
        removeComp(t.dataset.del); comps();
      }
      else if ('restore' in t.dataset) { S.comps.push(...clone(COMPS.filter((x) => !S.comps.some((c) => c.id === x.id)))); save(); comps(); }
      else if ('new' in t.dataset) { const c = { id: `c${Date.now()}`, name: 'Đội hình mới', roll: 7, targets: {}, bridge: [], core: [], late: [], note: '', auto: Object.fromEntries(Plan.AUTO.map((k) => [k, true])) }; editComp(c); }
    });
  };

  function removeComp(id) {
    if (S.comps.length < 2) return;
    S.comps = S.comps.filter((x) => x.id !== id);
    if (S.compId === id) S.compId = S.comps[0].id;
    save();
  }

  // Số hàng tướng vừa với chiều cao còn lại của màn sửa đội hình
  function trayRows() {
    const box = $('eTray'), h = box?.querySelector('.tile')?.offsetHeight;
    if (h) box.style.setProperty('--rows', Math.max(1, Math.floor((box.clientHeight - 12) / (h + 6))));
  }
  addEventListener('resize', trayRows);

  function editComp(c, open = {}) {
    // Đội hình mới chỉ được lưu khi bạn bắt đầu điền, tránh để lại đội hình trống.
    const keep = () => { if (!S.comps.includes(c)) { S.comps.push(c); S.compId = c.id; } save(); };
    const map = C.byId(db()), sample = COMPS.find((x) => x.id === c.id);
    let q = '', sure = false, cur = Object.keys(c.targets)[0] || null, msg = '';
    const items = () => C.layout(db(), c);

    function commit(list, changed) {
      c.board = flat(list);
      const on = new Set(list.map((x) => x.id));
      c.bridge = [...new Set([...c.bridge, ...on])].filter((id) => !c.targets[id] && (on.has(id) || !changed.includes(id)));
      c.core = (c.core || []).filter((id) => on.has(id) || !changed.includes(id));
      // Thay đổi tạm trong trận của các quân này nhường cho bàn vừa xếp.
      for (const key of Object.keys(S.match.pos[c.id] || {})) if (changed.includes(C.idOf(key))) delete S.match.pos[c.id][key];
      refill(); draw();
    }
    // Phần chưa sửa tay thì tự điền lại theo quân đang có trên bàn
    function refill() { Plan.applyAuto(db(), c, items()); if (c.auto?.ban) delete c.myBan; keep(); }
    // Sửa tay phần nào thì phần đó thôi tự động
    const own = (k) => { if (c.auto?.[k]) c.auto = { ...c.auto, [k]: false }; };
    // Muốn sửa đồ thì chép đồ đang gợi ý ra làm bản riêng của đội
    const gear = () => { own('items'); return (c.items = clone(Plan.itemsOf(db(), c, items()))); };
    let holder = null; // tướng đang chọn đồ
    const ALL = { stars: 'sao', items: 'đồ', talent: 'talent', ban: 'cấm', roll: 'cấp roll' };
    const banText = () => (c.noBan || !c.srcBan ? 'Không cấm' : `Cấm ${c.srcBan}`);
    const arrows = () => [15, 25, 35].map((r) => (r in (c.talent || {}) ? (c.talent[r] ? '▸' : '◂') : '·')).join('');
    // Dòng tóm tắt dưới bàn cờ, chạm để mở phần sửa
    function summary(gear) {
      const icons = Object.values(gear).flat().slice(0, 5).map(itemImg).join(''), auto = Plan.AUTO.some((k) => c.auto?.[k]);
      return `<button data-plan class="ePlan"><b>${auto ? 'Tự điền' : 'Đồ, talent, cấm'}</b><span class="its">${icons}</span><span>${arrows()}</span><span class="cut">${esc(banText())}</span><i>Sửa ›</i></button>`;
    }
    function pickList(id) {
      const kind = Plan.kindOf(map[id]), has = (c.items || {})[id] || [];
      const full = has.length >= Plan.MAX_ITEMS;
      return `<div class="itPick"><p class="dim">${full ? `Đã đủ ${Plan.MAX_ITEMS} món. Chạm một món ở trên để gỡ.` : `Hợp với ${esc(map[id].name)} (${Plan.KINDS[kind]}) xếp trước, món không hợp thì mờ.`}</p>${Items.RARITY.map((r) => `<h4 class="t${r}">${r}</h4><div class="itGrid">${Items.ITEMS.filter((x) => x.rar === r).sort((a, b) => (b.fit[kind] || 0) - (a.fit[kind] || 0)).map((x) => `<button data-give="${x.id}" class="${(x.fit[kind] || 0) < 2 ? 'off' : ''}" ${full ? 'disabled' : ''} title="${esc(x.what)}">${itemImg(x.id)}<small>${esc(x.name)}</small></button>`).join('')}</div>`).join('')}</div>`;
    }
    function planHtml() {
      const list = items(), on = [...new Set(list.map((x) => x.id))], gear = Plan.itemsOf(db(), c, list);
      if (holder && !on.includes(holder)) holder = null;
      const show = on.filter((id) => gear[id] || id === holder).sort((a, b) => isCore(c, b) - isCore(c, a)), rest = on.filter((id) => !show.includes(id));
      const autos = Plan.AUTO.filter((k) => c.auto?.[k]).map((k) => ALL[k]), mine = c.auto ? Plan.AUTO.filter((k) => !c.auto[k]).map((k) => ALL[k]) : [];
      const groups = [...new Set(db().pieces.filter((p) => !p.hidden && !p.noBan).flatMap(C.synergies))].sort(), hit = c.srcBan && !c.noBan ? on.filter((id) => C.inGroup(map[id], c.srcBan)) : [];
      return `<p class="dim">${autos.length ? `Tự điền theo quân trên bàn: <b class="hi">${autos.join(', ')}</b>. Sửa phần nào thì phần đó giữ theo ý bạn.` : c.auto ? 'Bạn đã tự sửa hết các phần.' : 'Sửa trực tiếp bên dưới, hoặc để app điền theo quân trên bàn.'}${mine.length && autos.length ? ` Đã sửa tay: ${mine.join(', ')}.` : ''}</p>
        <div class="acts"><button data-auto>${c.auto ? 'Tự điền lại tất cả' : 'Tự điền theo quân trên bàn'}</button></div>
        <h3>Đồ</h3>${show.map((id) => `<div class="row ${holder === id ? 'sel' : ''}">${face(map[id])}<span><b>${isCore(c, id) ? '♛ ' : ''}${esc(map[id].name)}</b><span class="itLine">${(gear[id] || []).map((x, k) => `<button class="itBtn" data-take="${esc(id)}" data-k="${k}" aria-label="Gỡ ${esc(itemOf(x).name)}">${itemImg(x)}<small>${esc(itemOf(x).name)}</small><i>×</i></button>`).join('')}<button class="itBtn plus" data-hold="${esc(id)}">${holder === id ? 'Đóng' : '+ Thêm đồ'}</button></span></span></div>${holder === id ? pickList(id) : ''}`).join('') || '<p class="dim">Kéo quân lên bàn trước đã.</p>'}
        ${rest.length ? `<p class="dim">Đưa đồ cho tướng khác:</p><div class="faces">${rest.map((id) => `<button class="fbtn" data-hold="${esc(id)}" aria-label="Thêm đồ cho ${esc(map[id].name)}" title="${esc(map[id].name)}">${face(map[id])}</button>`).join('')}</div>` : ''}
        <h3>Talent</h3>${[15, 25, 35].map((r) => `<div class="talRow"><b>${r}</b><div class="seg">${DATA.talents[r].map(([n], i) => `<button data-tal="${r}" data-n="${i}" class="${c.talent?.[r] === i ? 'on' : ''}" aria-pressed="${c.talent?.[r] === i}">${esc(n)}</button>`).join('')}</div></div>`).join('')}<p class="dim">Vòng 5 tùy bài đầu trận nên app nhắc trong lúc chơi.</p>
        <h3>Cấm tộc hệ</h3><select id="cBan" aria-label="Tộc hệ nên cấm"><option value="">Không cấm</option>${groups.map((g) => `<option ${!c.noBan && g === c.srcBan ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select>${hit.length ? `<p class="err">Cấm nhóm này sẽ chặn luôn ${esc(hit.map((id) => map[id].name).join(', '))} của bạn.</p>` : ''}`;
    }
    function drop(key, r, x) {
      const list = items(), from = list.find((y) => y.key === key), to = list.find((y) => y.r === r && y.c === x), id = C.idOf(key);
      cur = id; msg = '';
      if (from && from === to) return draw();
      if (from) { if (to) [to.r, to.c] = [from.r, from.c]; [from.r, from.c] = [r, x]; return commit(list, [id, ...(to ? [to.id] : [])]); }
      commit([...list.filter((y) => y !== to), { id, r, c: x }], [id, ...(to ? [to.id] : [])]);
    }
    const out = (key) => { cur = C.idOf(key); msg = ''; commit(items().filter((y) => y.key !== key), [cur]); };
    const add = (id) => { const at = C.freeCell(map[id], new Set(items().map((y) => `${y.r},${y.c}`))); if (at) drop(id, ...at); };
    const pick = (key) => { cur = C.idOf(key); msg = ''; draw(); };
    const bar = () => [$('eSyn'), null];
    zones.eBoard = { list: items, bar, drop, out, tap: pick };
    zones.eTray = { list: items, bar, drop, out: () => {}, tap: pick };

    function setStar(s) {
      msg = ''; own('stars');
      if (s && !c.targets[cur] && Object.keys(c.targets).length >= MAX_TARGETS) { msg = `Tối đa ${MAX_TARGETS} tướng gom sao`; return draw(); }
      c.late = (c.late || []).filter((i) => i !== cur);
      if (c.ones) c.ones = c.ones.filter((i) => i !== cur);
      const there = items().some((y) => y.id === cur);
      if (s) { c.targets[cur] = s; c.bridge = c.bridge.filter((i) => i !== cur); } else { delete c.targets[cur]; c.bridge = [...new Set([...c.bridge, cur])]; }
      refill();
      if (!there) add(cur); else draw();
    }

    function toggleCore() {
      msg = ''; own('stars');
      const now = isCore(c, cur);
      c.core = now ? c.core.filter((i) => i !== cur) : [...(c.core || []), cur];
      refill();
      if (!now && !items().some((y) => y.id === cur)) add(cur); else draw();
    }

    const tag = (id) => (c.targets[id] ? `${c.targets[id]}★` : '');
    const SORT = { cost: 'Giá', race: 'Tộc', cls: 'Hệ', fit: 'Gợi ý' };
    const mode = () => (SORT[S.sort] ? S.sort : 'cost');
    let find = false, redo = false, setup = !!open.gear, at = null; // at: nhóm vừa nhảy tới
    function title(n) {
      $('sheetTitle').innerHTML = `<button class="eTitle">${setup ? '<b>‹ Quay lại bàn cờ</b>' : `<b>${esc(c.name)} ✎</b><small>${n} quân, roll cấp ${c.roll}</small>`}</button>`;
      $('sheetTitle').firstChild.onclick = () => { setup = !setup; draw(); };
    }
    // Các nhóm tướng ngoài bàn theo cách xếp đang chọn
    function groups(ids, list) {
      const fits = C.fits(db(), { own: {}, ban: null }, c, list), gain = Object.fromEntries(fits.map((x) => [x.p.id, x.gain]));
      const ok = (x) => `${x.name} ${C.synergies(x).join(' ')} ${x.cost}g`.toLowerCase().includes(q);
      const rest = db().pieces.filter((x) => !x.hidden && !ids.has(x.id) && ok(x));
      if (mode() !== 'fit') return { gain, all: C.groupPieces(rest, mode()).map((g) => ({ ...g, name: mode() === 'cost' ? `${g.key}$` : g.key || 'Khác' })) };
      const box = { plan: [], up: [], same: [], other: [] }, info = Object.fromEntries(fits.map((x) => [x.p.id, x]));
      for (const p of [...fits.map((x) => x.p).filter((x) => rest.includes(x)), ...rest.filter((x) => !info[x.id])]) {
        const f = info[p.id];
        box[c.targets[p.id] || c.bridge.includes(p.id) ? 'plan' : badge(f?.gain) ? 'up' : f?.shared.length ? 'same' : 'other'].push(p);
      }
      const names = { plan: 'Trong đội hình', up: 'Lên mốc', same: 'Cùng tộc hệ', other: 'Khác' };
      return { gain, all: Object.entries(box).filter(([, l]) => l.length).map(([key, l]) => ({ key, name: names[key], list: l })) };
    }
    const chips = (key) => document.querySelectorAll('#eJump button').forEach((x) => { x.classList.toggle('on', x.dataset.jump === key); if (x.dataset.jump === key) $('eJump').scrollLeft = x.offsetLeft - $('eJump').offsetLeft - 60; });
    // Vuốt danh sách thì nhóm đang xem sáng theo
    function spy() {
      const box = $('eTray').getBoundingClientRect(), all = [...$('eTray').children].filter((x) => x.dataset.g !== undefined);
      const seen = all.filter((x) => { const b = x.getBoundingClientRect(); return b.right > box.left + 30 && b.left < box.right - 30 && b.bottom > box.top + 30 && b.top < box.bottom - 30; }).map((x) => x.dataset.g);
      if (seen.length && !seen.includes(at)) chips(at = seen[0]);
    }
    function jump(key) {
      at = key;
      const g = [...$('eTray').children].find((x) => x.dataset.g === key), box = $('eTray');
      if (g) box.scrollTo({ left: g.offsetLeft - box.offsetLeft, top: g.offsetTop - box.offsetTop });
      chips(key);
    }
    function draw() {
      const list = items(), ids = new Set(list.map((x) => x.id));
      title(list.length);
      $('ed').classList.toggle('setup', setup);
      $('eBoard').innerHTML = cells(list, (x) => `<button class="pc ${cur === x.id ? 'sel' : ''} ${isCore(c, x.id) ? 'core' : ''} ${c.targets[x.id] === 3 ? 'three' : ''}" data-key="${esc(x.key)}" aria-label="${esc(map[x.id].name)}, ${role(c, x.id)}">${face(map[x.id])}${crown(c, x.id)}${starRow(c, x.id)}</button>`);
      $('eSyn').innerHTML = synBar(list, list);
      const gears = Plan.itemsOf(db(), c, list);
      $('eSum').innerHTML = list.length ? summary(gears) : '';
      $('cRoll').value = c.roll;
      if (setup) $('eMore').innerHTML = planHtml();
      const look = (x) => JSON.stringify([x.board, x.targets, x.core, x.late, x.items || null, x.talent || {}, x.srcBan || '', !!x.noBan, x.roll]);
      $('eBack').hidden = !sample || look(c) === look(sample);
      const p = map[cur], s = c.targets[cur], rank = Object.keys(c.targets).indexOf(cur) + 1;
      $('ePanel').innerHTML = !p ? '<span class="dim">Kéo tướng bên dưới lên bàn, hoặc chạm một tướng để chọn.</span>'
        : `<div class="eWho">${face(p)}<div class="info"><b>${esc(p.name)} <span class="g g${p.cost}">${p.cost}$</span></b><small class="tags">${C.synergies(p).map((g) => `${synImg(g)}${esc(g)}`).join(' ')}</small></div><span class="${msg ? 'err' : 'hi'}">${msg || (rank ? `Gom thứ ${rank}` : '')}</span>${ids.has(cur) ? `<button data-gear class="its" aria-label="Đồ của ${esc(p.name)}">${(gears[cur] || []).slice(0, 3).map(itemImg).join('')}<b>${gears[cur] ? '✎' : '+ Đồ'}</b></button>` : ''}</div>
          <div class="eDo"><button data-core class="${isCore(c, cur) ? 'on' : ''}" aria-pressed="${isCore(c, cur)}">♛ Chủ lực</button><div class="seg">${[[3, '3★'], [2, '2★'], [0, 'Ghép']].map(([n, t]) => `<button data-star="${n}" class="${(s || 0) === n && (s || c.bridge.includes(cur)) ? 'on' : ''}">${t}</button>`).join('')}</div><button data-put class="put">${ids.has(cur) ? 'Bỏ ra' : 'Lên bàn'}</button></div>`;
      const { gain, all } = groups(ids, list), m = mode();
      document.querySelectorAll('#eSort [data-sort]').forEach((x) => { x.classList.toggle('on', x.dataset.sort === m); x.setAttribute('aria-pressed', x.dataset.sort === m); });
      $('eFindBtn').classList.toggle('on', find);
      $('cFind').hidden = !find; $('eJump').hidden = find;
      $('eJump').innerHTML = all.map((g) => `<button data-jump="${esc(g.key)}" class="${m === 'cost' ? `g${g.key}` : ''} ${at === g.key ? 'on' : ''}">${(m === 'race' || m === 'cls') && g.key ? synImg(g.key) : ''}${esc(g.name)}</button>`).join('');
      $('eTray').innerHTML = all.map((g) => `<section class="grp" data-g="${esc(g.key)}"><h4 class="${m === 'cost' ? `g${g.key}` : ''}">${esc(g.name)} <small>${g.list.length} tướng</small></h4><div>${g.list.map((x) => `<button class="tile ${x.inShop === false ? 'off' : ''} ${cur === x.id ? 'sel' : ''} ${c.targets[x.id] || c.bridge.includes(x.id) ? 'plan' : ''}" data-key="${esc(x.id)}" aria-label="${esc(x.name)}, ${x.cost}$">${face(x)}${tag(x.id) ? `<em>${tag(x.id)}</em>` : ''}${badge(gain[x.id])}${m === 'cost' ? '' : `<i class="g g${x.cost}">${x.cost}</i>`}<span>${esc(x.name)}</span></button>`).join('')}</div></section>`).join('') || '<span class="dim">Không tìm thấy</span>';
      trayRows();
    }

    sheet(S.comps.includes(c) ? 'Sửa đội hình' : 'Tạo đội hình', `<div class="ed" id="ed">
      <div class="eLeft"><div id="eBoard" class="board" data-zone="eBoard" aria-label="Bàn cờ, hàng trên là tuyến trước"></div>
      <div id="eSyn" class="syn" aria-label="Tộc hệ của bàn này"></div><div id="eSum"></div></div>
      <div id="ePanel" class="panel"></div>
      <div class="eList"><div id="eSort" class="eSort" aria-label="Xếp tướng theo"><div class="seg">${Object.entries(SORT).map(([k, n]) => `<button data-sort="${k}">${n}</button>`).join('')}</div><button id="eFindBtn" data-find>Tìm</button></div>
      <div id="eJump" class="eJump" aria-label="Nhảy tới nhóm"></div>
      <input id="cFind" type="search" autocomplete="off" placeholder="Tên, tộc, hệ hoặc giá (ví dụ 4$)" aria-label="Tìm tướng" hidden>
      <div id="eTray" class="tray" data-zone="eTray"></div></div>
      <div class="eSet"><div class="edTop"><label>Tên<input id="cName" maxlength="40" value="${esc(c.name)}"></label><label>Roll ở cấp<select id="cRoll">${[4, 5, 6, 7, 8, 9, 10].map((n) => `<option ${n === c.roll ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <label>Ghi chú<input id="cNote" maxlength="200" value="${esc(c.note)}"></label>
      <div id="eMore"></div>
      <div class="acts"><button data-back>Danh sách đội hình</button><button id="eBack" data-reset hidden>Về bàn mẫu</button>${S.comps.length > 1 && S.comps.includes(c) ? '<button data-del>Xóa đội hình này</button>' : ''}</div></div></div>`,
    (e) => {
      const t = e.target.closest('button');
      if (!t || t.dataset.key) return;
      if (t.dataset.s) { // chạm tộc hệ dưới bàn: tới đúng nhóm đó trong danh sách
        S.sort = db().pieces.some((x) => x.cls.includes(t.dataset.s)) ? 'cls' : 'race'; save();
        find = false; q = $('cFind').value = ''; draw(); return jump(t.dataset.s);
      }
      if (t.dataset.jump !== undefined) return jump(t.dataset.jump);
      if (t.dataset.sort) { S.sort = t.dataset.sort; at = null; save(); draw(); $('eTray').scrollTo(0, 0); $('eJump').scrollLeft = 0; return; }
      if ('find' in t.dataset) { find = !find; q = $('cFind').value = ''; draw(); if (find) $('cFind').focus(); return; }
      if ('back' in t.dataset) return $('comp').onclick();
      if ('del' in t.dataset) {
        if (!sure) { sure = true; t.textContent = 'Chạm lần nữa để xóa hẳn'; return; }
        removeComp(c.id); return $('comp').onclick();
      }
      if ('plan' in t.dataset || 'gear' in t.dataset) { holder = 'gear' in t.dataset ? cur : null; setup = true; draw(); const row = document.querySelector('#eMore .row.sel'); if (row) row.scrollIntoView({ block: 'start' }); return; }
      if ('auto' in t.dataset) {
        if (!redo && (!c.auto || Plan.AUTO.some((k) => !c.auto[k]))) { redo = true; t.textContent = 'Chạm lần nữa: thay sao, đồ, talent, cấm, roll'; return; }
        redo = false; holder = null; c.auto = Object.fromEntries(Plan.AUTO.map((k) => [k, true])); refill(); return draw();
      }
      if (t.dataset.hold) { holder = holder === t.dataset.hold ? null : t.dataset.hold; return draw(); }
      if (t.dataset.take) { const g = gear(), id = t.dataset.take; g[id] = g[id].filter((_, k) => k !== +t.dataset.k); if (!g[id].length) { delete g[id]; holder = id; } keep(); return draw(); }
      if (t.dataset.give) { const g = gear(), l = g[holder] || []; if (l.length < Plan.MAX_ITEMS) g[holder] = [...l, t.dataset.give].sort(Plan.bySlot); keep(); return draw(); }
      if (t.dataset.tal) { own('talent'); c.talent = { ...c.talent }; if (c.talent[t.dataset.tal] === +t.dataset.n) delete c.talent[t.dataset.tal]; else c.talent[t.dataset.tal] = +t.dataset.n; keep(); return draw(); }
      if ('core' in t.dataset) toggleCore();
      else if (t.dataset.star) setStar(+t.dataset.star);
      else if ('put' in t.dataset) { const x = items().find((y) => y.id === cur); if (x) out(x.key); else add(cur); }
      else if ('reset' in t.dataset) { Object.assign(c, clone({ board: sample.board, targets: sample.targets, bridge: sample.bridge, core: sample.core, late: sample.late, ones: sample.ones || [], talent: sample.talent || {}, srcBan: sample.srcBan || '', noBan: !!sample.noBan, roll: sample.roll })); for (const k of ['items', 'auto', 'myBan']) delete c[k]; delete S.match.pos[c.id]; setup = false; keep(); draw(); }
    },
    (e) => {
      const x = e.target.value;
      if (e.target.id === 'cFind') { q = x.trim().toLowerCase(); draw(); $('eTray').scrollTo(0, 0); return; }
      if (e.target.id === 'cName') c.name = x.trim() || 'Đội hình';
      if (e.target.id === 'cRoll') { own('roll'); c.roll = +x; refill(); return draw(); }
      if (e.target.id === 'cBan') { own('ban'); c.srcBan = x; c.noBan = !x; c.myBan = true; keep(); return draw(); }
      if (e.target.id === 'cNote') c.note = x;
      keep();
    });
    draw();
    $('eTray').addEventListener('scroll', spy, { passive: true });
  }

  // Dữ liệu game
  const TABS = { pieces: 'Tướng', odds: 'Tỉ lệ', rules: 'Luật', io: 'Đồng bộ', help: 'Cách dùng' };
  const tabs = (on) => `<div class="tabs">${Object.entries(TABS).map(([k, t]) => `<button data-tab="${k}" class="${k === on ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  const goTab = (e) => { const t = e.target.closest('[data-tab]')?.dataset.tab; if (t) { data(t); return true; } return false; };
  $('menu').onclick = () => data('pieces');

  function data(tab) {
    const d = db();
    const title = `Dữ liệu ${d.version}`;
    if (tab === 'pieces') {
      let q = '';
      const list = () => d.pieces.filter((p) => `${p.name} ${C.synergies(p).join(' ')} ${p.cost}$ ${p.cost}g`.toLowerCase().includes(q)).map((p) => `<button class="row" style="width:100%;text-align:left" data-p="${esc(p.id)}">${face(p)}<div><b>${esc(p.name)}</b>${p.nameGuess ? ' <span class="dim">(tên tạm dịch)</span>' : ''}${p.hidden ? ' <span class="err">đã ẩn</span>' : ''}${p.inShop === false ? ' <span class="dim">(không bán trong shop)</span>' : ''}<br><span class="dim">${esc(C.synergies(p).join(', ') || 'Không có tộc/hệ')}<br>Máu ${p.hp}, công ${esc(p.atk)}, nhịp đánh ${p.interval}, giáp ${p.armor}, kháng phép ${p.mr}%, tầm ${p.range}</span></div></button>`).join('') || '<p class="dim">Không tìm thấy tướng.</p>';
      sheet(title, `${tabs(tab)}<label>Tìm theo tên, tộc/hệ hoặc giá (ví dụ 4$)<input id="dFind" type="search" autocomplete="off"></label><p class="dim">Chỉ số 1★. Chạm để sửa.</p><div id="dList">${list()}</div><div class="acts"><button data-add>Thêm tướng</button></div>`,
        (e) => {
          if (goTab(e)) return;
          const id = e.target.closest('[data-p]')?.dataset.p;
          if (id) editPiece(id); else if (e.target.closest('[data-add]')) editPiece(null);
        },
        (e) => { q = e.target.value.trim().toLowerCase(); $('dList').innerHTML = list(); });
    } else if (tab === 'help') {
      const li = (h, t) => `<div class="row"><span><b>${h}</b><br><span class="dim">${t}</span></span></div>`;
      sheet('Cách dùng', `${tabs(tab)}<h3>Khi mua và bán</h3>${li('Chạm quân trên bàn', 'Mua thêm 1 bản. Chạm nhầm thì bấm mũi tên hoàn tác.')}${li('Nhấn giữ quân trên bàn', 'Địch có thêm 1 bản.')}${li('Dãy cần gom dưới bàn', 'Theo thứ tự ưu tiên. ♛ là chủ lực, "Sau" là để cuối trận.')}
        <h3>Theo dõi trận (trên máy tính)</h3>${li('Nút hình con mắt', 'Chọn cửa sổ game, app tự đọc shop, vòng, cấp, vàng và ghi Mua, Tùy, Bỏ cho từng tướng. Bấm lại để tắt. Lần đầu dò shop có thể mất nửa phút.')}${li('Không thấy shop', 'Bấm "Xem hình" rồi kéo khung quanh cửa sổ game. Nếu hình đen, hãy để game ở chế độ cửa sổ không viền.')}${li('Nổi trên game', 'Đưa bảng lời khuyên ra cửa sổ nhỏ luôn nằm trên game (Chrome, Edge).')}${li('Tự cộng số bản', 'Khi thẻ biến mất và vàng giảm đúng giá. Bán quân thì vẫn phải bớt bằng tay.')}
        <h3>Nhiều máy</h3>${li('Bảng Đồng bộ', 'Tạo mã trên một máy, nhập mã đó ở máy kia. Đội hình tự cập nhật khi mở app, trận đang chơi thì không.')}
        <h3>Khi xếp bàn</h3>${li('Kéo quân', 'Từ dãy dưới lên bàn để thêm, sang ô khác để đổi chỗ, ra ngoài để bỏ. Trong lúc kéo, dải tộc hệ hiện sẵn mốc được hoặc mất.')}${li('Dấu + trên tướng', 'Đưa con này lên bàn là tộc hệ đó lên mốc 3 quân trở lên.')}${li('Chạm một tộc hệ', 'Sáng các quân thuộc tộc đó và lọc ra tướng còn thêm được.')}
        <h3>Đồ, gợi ý, khắc chế</h3>${li('Nút Đồ', 'Ai cầm món gì và món nào nên lấy trước ở từng phẩm. Tên đồ tạm dịch, hãy nhận theo hình.')}${li('Nút Gợi ý', 'Chọn đội địch đang gặp để xem quân nên thêm, đồ trị và cách xếp. Bên dưới là các đội hình hợp nhất với quân bạn đang có.')}${li('Tạo đội hình', 'Chỉ cần kéo quân lên bàn. Sao, đồ, talent, cấm và cấp roll tự điền, chạm dòng "Tự điền" để sửa.')}
        <h3>Vạch của tộc hệ</h3>${li('Vàng đặc', 'Mốc đang có với quân trong tay.')}${li('Viền vàng', 'Sẽ có khi mua đủ quân trên bàn.')}${li('Xám', 'Bàn này chưa tới mốc đó.')}`, goTab);
    } else if (tab === 'odds') {
      const sum = (r) => r.reduce((a, b) => a + b, 0);
      sheet(title, `${tabs(tab)}<p class="dim">% mỗi ô shop ra tướng theo giá. Mỗi hàng phải cộng đúng 100.</p><div class="oddsT"><span></span>${[1, 2, 3, 4, 5].map((g) => `<b style="color:var(--c${g})">${g}$</b>`).join('')}<span></span>${Object.entries(d.odds).map(([l, r]) => `<b>${l}</b>${r.map((x, i) => `<input inputmode="decimal" aria-label="Cấp ${l}, ${i + 1}$" data-l="${l}" data-c="${i}" value="${x}">`).join('')}<span id="s${l}">${sum(r)}</span>`).join('')}</div>`,
        goTab,
        (e) => {
          const { l, c } = e.target.dataset;
          const row = [...document.querySelectorAll(`[data-l="${l}"]`)].map((i) => (i.value.trim() === '' ? NaN : +i.value.replace(',', '.')));
          const s = sum(row), ok = row.every((x) => x >= 0) && Math.abs(s - 100) < 0.01;
          $(`s${l}`).textContent = Number.isFinite(s) ? num(s, 1) : '?';
          $(`s${l}`).className = ok ? '' : 'err';
          if (ok && c) { editDb().odds[l] = row; save(); }
        });
    } else if (tab === 'rules') {
      const f = (id, label, val, w) => `<label class="${w || ''}">${label}<input id="${id}" inputmode="numeric" value="${esc(val)}"></label>`;
      sheet(title, `${tabs(tab)}<div class="form">${f('rVersion', 'Phiên bản dữ liệu', d.version, 'w')}${f('rSlots', 'Số ô mỗi shop', d.slots)}${f('rHorizon', 'Số shop còn xem trong trận', d.horizon)}</div><h3>Số bản mỗi tướng trong kho</h3><div class="form">${[1, 2, 3, 4, 5].map((g) => f(`rLo${g}`, `${g}$, ít nhất`, d.pool[g][0]) + f(`rHi${g}`, `${g}$, nhiều nhất`, d.pool[g][1])).join('')}</div><p id="rErr" class="err"></p>
        <p class="dim">Tướng Undead và Pandaman 4$ không bán trong shop nên không tính vào tỉ lệ.</p>`,
      goTab,
      () => {
        const n = (id) => +$(id).value;
        const slots = n('rSlots'), horizon = n('rHorizon'), pool = {};
        for (const g of [1, 2, 3, 4, 5]) pool[g] = [n(`rLo${g}`), n(`rHi${g}`)];
        const ok = slots >= 1 && slots <= 10 && horizon >= 1 && horizon <= 999 && Object.values(pool).every(([a, b]) => a >= 1 && b >= a && b < 100);
        $('rErr').textContent = ok ? '' : 'Có số chưa hợp lệ nên chưa lưu.';
        if (ok) { Object.assign(editDb(), { slots, horizon, pool, version: $('rVersion').value.slice(0, 20) }); save(); }
      });
    } else {
      let sure = false;
      sheet(title, `${tabs(tab)}<div id="syncBox">${syncHtml()}</div><h3>Sao lưu bằng tay</h3><p>Sao chép đoạn dưới để chuyển đội hình và dữ liệu sang máy khác.</p><textarea id="ioOut" readonly aria-label="Dữ liệu xuất">${esc(JSON.stringify({ comps: S.comps, db: S.db }))}</textarea><div class="acts"><button class="primary" data-copy>Sao chép</button></div>
        <h3>Nhập dữ liệu</h3><textarea id="ioIn" aria-label="Dữ liệu nhập" placeholder="Dán đoạn đã sao chép vào đây"></textarea><div class="acts"><button data-import>Nhập, thay dữ liệu hiện tại</button></div><p id="ioMsg"></p>
        ${S.db ? '<h3>Dữ liệu gốc</h3><div class="acts"><button data-base>Bỏ các chỉnh sửa, về dữ liệu gốc</button></div>' : ''}`,
      async (e) => {
        if (goTab(e)) return;
        const t = e.target.closest('button');
        if (!t) return;
        if (t.dataset.sync) return syncTap(t);
        if ('copy' in t.dataset) {
          $('ioOut').select();
          // Mở qua http trong mạng nhà thì clipboard API bị chặn, dùng cách cũ.
          let ok = false;
          try { await navigator.clipboard.writeText($('ioOut').value); ok = true; } catch { ok = document.execCommand('copy'); }
          t.textContent = ok ? 'Đã sao chép' : 'Hãy sao chép bằng tay';
        } else if ('import' in t.dataset) {
          try {
            const x = check(JSON.parse($('ioIn').value));
            S.comps = x.comps; S.db = x.db; refresh(S.db); S.comps.forEach(oneBoard); S.match.pos = {}; S.history = []; S.compId = x.comps[0].id;
            save(); data('io'); $('ioMsg').textContent = 'Đã nhập xong.';
          } catch (err) { $('ioMsg').innerHTML = `<span class="err">Không nhập được: ${esc(err instanceof SyntaxError ? 'đoạn dán không đúng định dạng' : err.message)}. Dữ liệu cũ vẫn giữ nguyên.</span>`; }
        } else if ('base' in t.dataset) {
          if (!sure) { sure = true; t.textContent = 'Chạm lần nữa để bỏ mọi chỉnh sửa'; return; }
          S.db = null; save(); data('io');
        }
      });
    }
  }

  // Kiểm tra dữ liệu nhập trước khi dùng, sai thì báo lỗi và không đổi gì.
  function check(x) {
    const must = (ok, msg) => { if (!ok) throw new Error(msg); };
    const inside = (r, k) => Number.isInteger(r) && r >= 0 && r < 4 && Number.isInteger(k) && k >= 0 && k < 8;
    const spots = (b) => b.filter((q) => Array.isArray(q) && inside(q[1], q[2])).map(([i, r, k]) => [String(i), r, k]);
    must(Array.isArray(x?.comps) && x.comps.length, 'thiếu danh sách đội hình');
    const comps = x.comps.map((c) => {
      must(c.id && c.name && c.targets && typeof c.targets === 'object', 'có đội hình thiếu thông tin');
      return { ...c, id: String(c.id), name: String(c.name), note: String(c.note || ''), roll: Math.min(12, Math.max(1, +c.roll || 7)), bridge: Array.isArray(c.bridge) ? c.bridge.map(String) : [],
        ones: Array.isArray(c.ones) ? c.ones.map(String) : [], talent: Object.fromEntries(Object.entries(c.talent && typeof c.talent === 'object' ? c.talent : {}).filter(([r, n]) => Object.hasOwn(DATA.talents, r) && (n === 0 || n === 1))),
        srcBan: typeof c.srcBan === 'string' ? c.srcBan : '', noBan: !!c.noBan, myBan: c.myBan ? true : undefined,
        items: c.items && typeof c.items === 'object' ? Object.fromEntries(Object.entries(c.items).filter(([, l]) => Array.isArray(l)).map(([id, l]) => [id, l.filter((i) => typeof i === 'string' && Object.hasOwn(Plan.byItem, i)).slice(0, Plan.MAX_ITEMS)])) : undefined,
        auto: c.auto && typeof c.auto === 'object' ? Object.fromEntries(Plan.AUTO.map((k) => [k, c.auto[k] === true])) : undefined,
        core: Array.isArray(c.core) ? c.core.map(String) : [], late: Array.isArray(c.late) ? c.late.map(String) : [],
        board: Array.isArray(c.board) ? spots(c.board) : undefined,
        boards: c.boards && typeof c.boards === 'object' ? Object.fromEntries(Object.entries(c.boards).filter(([, b]) => Array.isArray(b) && b.every(Array.isArray)).map(([l, b]) => [l, spots(b)])) : undefined,
        pos: c.pos && typeof c.pos === 'object' ? Object.fromEntries(Object.entries(c.pos).filter(([, at]) => at === null || (Array.isArray(at) && inside(...at)))) : undefined,
        targets: Object.fromEntries(Object.entries(c.targets).filter(([, s]) => s === 2 || s === 3).slice(0, MAX_TARGETS)) };
    });
    const d = x.db || null;
    if (d) {
      must(Array.isArray(d.pieces) && d.pieces.length && d.pieces.every((p) => p.id && p.name && [1, 2, 3, 4, 5].includes(p.cost) && Array.isArray(p.race) && Array.isArray(p.cls)), 'danh sách tướng bị lỗi');
      for (let l = 1; l <= 12; l++) must(Array.isArray(d.odds?.[l]) && d.odds[l].length === 5 && d.odds[l].every(Number.isFinite), `tỉ lệ cấp ${l} bị lỗi`);
      for (const g of [1, 2, 3, 4, 5]) must(d.pool?.[g]?.length === 2 && d.pool[g].every(Number.isFinite), 'số bản trong kho bị lỗi');
      must(d.slots >= 1 && d.horizon >= 1, 'luật bị lỗi');
    }
    return { comps, db: d };
  }

  function editPiece(id) {
    const p = id ? C.byId(db())[id] : { name: '', cost: 1, race: [], cls: [], hp: 500, atk: '50-60', interval: 1.3, armor: 5, mr: 0, range: 160 };
    const f = (k, label, v, w) => `<label class="${w || ''}">${label}<input id="p_${k}" value="${esc(v)}"></label>`;
    sheet(id ? 'Sửa tướng' : 'Thêm tướng', `<div class="form">${f('name', 'Tên', p.name, 'w')}<label>Giá<select id="p_cost">${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${n === p.cost ? 'selected' : ''}>${n}$</option>`).join('')}</select></label>${f('cls', 'Hệ', p.cls.join(', '))}${f('race', 'Tộc (cách nhau bằng dấu phẩy)', p.race.join(', '), 'w')}${f('hp', 'Máu 1★', p.hp)}${f('atk', 'Công 1★', p.atk)}${f('interval', 'Nhịp đánh', p.interval)}${f('armor', 'Giáp', p.armor)}${f('mr', 'Kháng phép %', p.mr)}${f('range', 'Tầm', p.range)}
      <label class="ck w"><input type="checkbox" id="p_shop" ${p.inShop !== false ? 'checked' : ''}>Có ra trong shop theo tỉ lệ thường</label><label class="ck w"><input type="checkbox" id="p_hidden" ${p.hidden ? 'checked' : ''}>Ẩn tướng này (không còn trong game)</label></div><p id="pErr" class="err"></p><div class="acts"><button class="primary" data-save>Lưu tướng</button><button data-cancel>Quay lại</button></div>`,
    (e) => {
      if (e.target.closest('[data-cancel]')) return data('pieces');
      if (!e.target.closest('[data-save]')) return;
      const val = (k) => $(`p_${k}`).value.trim(), n = (k) => +val(k).replace(',', '.'), many = (k) => val(k).split(',').map((s) => s.trim()).filter(Boolean);
      const next = { ...p, id: id || `x${Date.now()}`, name: val('name'), cost: n('cost'), race: many('race'), cls: many('cls'), hp: n('hp'), atk: val('atk'), interval: n('interval'), armor: n('armor'), mr: n('mr'), range: n('range'), inShop: $('p_shop').checked, hidden: $('p_hidden').checked };
      if (next.name !== p.name) delete next.nameGuess;
      if (!next.name) { $('pErr').textContent = 'Nhập tên tướng.'; return; }
      if (['hp', 'interval', 'armor', 'mr', 'range'].some((k) => !Number.isFinite(next[k]))) { $('pErr').textContent = 'Chỉ số phải là số.'; return; }
      const d = editDb(), i = d.pieces.findIndex((x) => x.id === id);
      if (i < 0) d.pieces.push(next); else d.pieces[i] = next;
      save(); data('pieces');
    });
  }

  // ---------- Đồng bộ đội hình giữa các máy bằng mã riêng ----------
  // S.sync: { code, base: { id: chuỗi so sánh }, db: chuỗi so sánh, at: lần đồng bộ cuối }
  let syncTimer = 0, syncBusy = false, syncAgain = false, syncMsg = '';
  const syncSoon = (ms = 2000) => { clearTimeout(syncTimer); syncTimer = setTimeout(() => sync(), ms); };
  const plainDb = (d) => { if (!d) return null; const { synergies, ...x } = d; return x; };
  const dirty = () => { const now = Sync.snap(S.comps), b = S.sync.base; return Object.keys({ ...now, ...b }).some((k) => now[k] !== b[k]) || Sync.sig(plainDb(S.db)) !== S.sync.db; };
  async function call(method, code, body) {
    const r = await fetch('api/sync', { method, headers: { 'x-sync-code': code }, body: body && JSON.stringify(body), cache: 'no-store' });
    if (r.status === 409) return null;
    if (r.ok && /json/.test(r.headers.get('content-type') || '')) return r.json();
    throw new Error({ 404: 'Đồng bộ chỉ chạy trên trang đã đưa lên mạng', 429: 'Đồng bộ quá nhiều lần, thử lại sau 1 phút', 413: 'Dữ liệu quá lớn', 501: 'Đồng bộ chỉ chạy trên trang đã đưa lên mạng', 503: 'Trang chưa nối với kho dữ liệu' }[r.status] || 'Server đang lỗi, thử lại sau');
  }
  // Đưa bản trên server vào máy này. Trả về true nếu cần gửi lại bản đã gộp.
  function takeRemote(data) {
    const x = check(data), rdb = Sync.sig(plainDb(x.db)), r = Sync.merge(S.sync.base, S.comps, x.comps, COMPS);
    if (r.comps.length) S.comps = r.comps;
    S.comps.forEach(oneBoard);
    if (Sync.sig(plainDb(S.db)) === S.sync.db) { S.db = x.db; refresh(S.db); } // dữ liệu tướng: máy nào sửa sau thì giữ
    S.sync.base = Sync.snap(x.comps); S.sync.db = rdb;
    if (!S.comps.some((c) => c.id === S.compId)) S.compId = S.comps[0].id;
    if (r.copies.length) syncMsg = `Hai máy cùng sửa ${r.copies.length} đội, đã giữ cả hai bản`;
  }
  // force: bấm tay trong bảng Đồng bộ. Khi đang mở bảng khác hoặc kéo quân thì chờ, tránh đổi dữ liệu dưới tay người dùng.
  const occupied = () => press || ($('sheet').open && !$('syncBox'));
  async function sync() {
    if (!S.sync) return;
    if (syncBusy) { syncAgain = true; return; }
    if (occupied()) return syncSoon(3000);
    syncBusy = true; syncMsg = '';
    const { code } = S.sync;
    try {
      for (let turn = 0; turn < 4; turn++) {
        const got = await call('GET', code);
        if (S.sync?.code !== code) return;
        if (occupied()) { syncAgain = true; return; }
        if (got.ver) takeRemote(got.data);
        else { S.sync.base = {}; S.sync.db = 'chưa có'; } // server chưa có gì: gửi bản máy này lên
        store();
        if (!dirty()) break;
        const base = Sync.snap(S.comps), dbSig = Sync.sig(plainDb(S.db));
        const sent = await call('POST', code, { ver: got.ver, data: { comps: S.comps, db: plainDb(S.db) } });
        if (S.sync?.code !== code) return;
        if (sent) { S.sync.base = base; S.sync.db = dbSig; break; } // null: máy khác vừa ghi, đọc lại rồi gộp
        if (turn === 3) throw new Error('Máy khác đang ghi liên tục, thử lại sau');
      }
      S.sync.at = Date.now(); store();
      if (!$('sheet').open) render();
    } catch (e) { syncMsg = `<span class="err">${esc(e instanceof TypeError ? 'Không có mạng, sẽ thử lại sau' : e.message)}</span>`; } finally {
      syncBusy = false;
      if (syncAgain) { syncAgain = false; syncSoon(); }
      if ($('syncBox')) { $('syncBox').innerHTML = syncHtml(); const o = $('ioOut'); if (o) o.value = JSON.stringify({ comps: S.comps, db: S.db }); }
    }
  }
  function syncHtml() {
    const s = S.sync;
    return s ? `<p>Đang đồng bộ đội hình. Nhập mã này trên máy khác để dùng chung:</p><p class="code">${Sync.showCode(s.code)}</p><p class="dim">Ai có mã đều xem và sửa được, đừng cho người lạ. Trận đang chơi không đồng bộ.</p>
      <div class="acts"><button class="primary" data-sync="copy">Sao chép mã</button><button data-sync="now">Đồng bộ ngay</button><button data-sync="off">Tắt trên máy này</button></div><p id="syncMsg">${syncBusy ? 'Đang đồng bộ…' : syncMsg || (s.at ? `Đã đồng bộ lúc ${new Date(s.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}` : '')}</p>`
      : `<p>Dùng chung đội hình giữa điện thoại và máy tính bằng một mã riêng, không cần tài khoản.</p><div class="acts"><button class="primary" data-sync="new">Tạo mã mới</button></div>
      <label>Đã có mã từ máy khác<input id="syncIn" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX"></label><div class="acts"><button data-sync="join">Dùng mã này</button></div>${S.db ? '<p class="dim">Máy này có sửa thông tin tướng. Dùng mã có sẵn sẽ thay phần sửa đó bằng bản của mã.</p>' : ''}<p id="syncMsg">${syncMsg}</p>`;
  }
  async function syncTap(t) {
    const k = t.dataset.sync, say = (x) => { $('syncMsg').innerHTML = x; };
    if (k === 'copy') { let ok = false; try { await navigator.clipboard.writeText(Sync.showCode(S.sync.code)); ok = true; } catch { /* trình duyệt chặn */ } t.textContent = ok ? 'Đã sao chép' : 'Hãy chép bằng tay'; return; }
    if (k === 'off') { S.sync = null; syncMsg = 'Đã tắt. Đội hình vẫn còn trên máy này.'; store(); $('syncBox').innerHTML = syncHtml(); return; }
    if (k === 'now') { say('Đang đồng bộ…'); return sync(); }
    const code = k === 'new' ? Sync.newCode() : Sync.readCode($('syncIn').value);
    if (!code) return say('<span class="err">Mã phải đủ 16 ký tự</span>');
    t.disabled = true; say('Đang kiểm tra…');
    try {
      const got = await call('GET', code); // thử trước để không bật khi trang chưa sẵn sàng
      if (k === 'join' && !got.ver) throw new Error('Không thấy dữ liệu của mã này, kiểm tra lại từng ký tự');
      S.sync = { code, base: {}, db: Sync.sig(plainDb(S.db)), at: 0 }; store(); // vào mã có sẵn thì lấy dữ liệu tướng của mã đó
      await sync();
    } catch (e) { t.disabled = false; say(`<span class="err">${esc(e instanceof TypeError ? 'Không có mạng' : e.message)}</span>`); }
  }
  addEventListener('online', () => sync());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });

  // ---------- Theo dõi trận: xem hình cửa sổ game, không chạm vào game ----------
  const liveBox = $('live'); // giữ sẵn vì khung này có thể nằm trong cửa sổ nổi
  const W = { on: false, r: {}, shop: null, gold: null, round: null, note: '', ask: null, track: {}, lv: [0, 0], fail: 0 };
  $('watch').hidden = !navigator.mediaDevices?.getDisplayMedia;
  $('watch').onclick = () => (W.on ? stopWatch() : sheet('Theo dõi trận', `<p>App xem hình cửa sổ game để tự đọc shop, vòng, cấp và vàng. Hình được xử lý trên máy này, không lưu và không gửi đi.</p>
    <p>Bước tiếp theo, chọn <b>đúng cửa sổ Auto Chess</b>, đừng chọn cả màn hình. Để game ở chế độ cửa sổ hoặc toàn màn hình không viền, không thu nhỏ xuống thanh tác vụ. Lần đầu, giữ shop mở khoảng nửa phút để app dò vị trí, sau đó app nhớ luôn.</p>
    <p class="err">Điều khoản của game cấm công cụ bên thứ ba chưa được cho phép, kể cả có thể khóa tài khoản. App chỉ xem hình, nhưng không có gì bảo đảm là an toàn.</p>
    <div class="acts"><button class="primary" data-go>Chọn cửa sổ game</button></div>`, (e) => { if ('go' in (e.target.closest('button')?.dataset || {})) { $('sheet').close(); startWatch(); } }));

  async function startWatch() {
    let stream;
    try { stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 8 }, audio: false }); } catch (e) {
      if (e.name === 'NotAllowedError' && !/system|policy/i.test(e.message)) return; // người dùng bấm hủy
      return sheet('Chưa chia sẻ được hình', `<p class="err">${{ NotAllowedError: 'Trình duyệt hoặc Windows đang chặn chia sẻ màn hình.', NotFoundError: 'Không có cửa sổ nào để chia sẻ.', NotReadableError: 'Windows không cho đọc hình cửa sổ này.', NotSupportedError: 'Trình duyệt này không chia sẻ được màn hình.' }[e.name] || 'Trình duyệt báo lỗi khi chia sẻ.'}</p><p>Mở trang này bằng Chrome hoặc Edge trên máy tính rồi thử lại. Nếu game chạy bằng quyền quản trị, hãy chia sẻ cả màn hình rồi chọn vùng game.</p><p class="dim">Mã lỗi: ${esc(e.name)} ${esc(e.message)}</p>`);
    }
    const video = Object.assign(document.createElement('video'), { srcObject: stream, muted: true }), box = document.createElement('canvas'), ctx = box.getContext('2d', { willReadFrequently: true });
    const track = stream.getVideoTracks()[0], surface = track.getSettings().displaySurface || 'window';
    let worker, fails = 0;
    Object.assign(W, { on: true, stream, video, worker: null, box, key: null, tries: 0, dark: false, r: {}, shop: null, gold: null, round: null, ask: null, track: {}, lv: [0, 0], fail: 0, found: false, broken: false });
    track.onended = stopWatch;
    // Bộ đọc gặp lỗi thì tự chạy lại vài lần rồi mới báo
    const boot = () => {
      const url = URL.createObjectURL(new Blob([See.workerSource], { type: 'text/javascript' }));
      W.worker?.terminate();
      W.worker = worker = new Worker(url);
      URL.revokeObjectURL(url);
      worker.onerror = () => { if (++fails < 4) { boot(); setTimeout(send, 1000); } else { W.broken = true; live(); } };
      worker.onmessage = (e) => { if (W.worker !== e.target) return; onRead(e.data); setTimeout(send, 250); };
      W.key = null;
    };
    const send = () => {
      if (!W.on || W.video !== video) return;
      const vw = video.videoWidth, vh = video.videoHeight;
      if (!vw) return setTimeout(send, 300);
      const key = `${surface} ${vw}x${vh}`;
      if (W.key !== key) { W.key = key; W.found = false; worker.postMessage({ init: SEE_DATA, pieces: db().pieces, hint: eye(key).spot }); }
      const [cx, cy, cw, ch] = eye(key).crop || [0, 0, 1, 1], sw = vw * cw, sh = vh * ch; // chỉ đọc vùng game nếu đã chọn
      const k = Math.min(1, 1080 / sh), w = Math.round(sw * k), full = Math.round(sh * k), h = Math.round(full * 0.62);
      if (box.width !== w || box.height !== h) { box.width = w; box.height = h; }
      ctx.drawImage(video, vw * cx, vh * cy, sw, sh, 0, 0, w, full);
      const { data } = ctx.getImageData(0, 0, w, h);
      worker.postMessage({ frame: { data, width: w, height: h, full } }, [data.buffer]);
    };
    await video.play().catch(() => {});
    boot(); send(); live();
  }
  // Vị trí shop và vùng game đã chọn, nhớ theo cỡ khung hình chia sẻ
  const eye = (key) => S.eye?.[key] || {};
  function setEye(key, x) { S.eye = { ...S.eye, [key]: { ...eye(key), ...x } }; store(); }

  // Xem đúng hình app nhận được và kéo khung quanh game
  function pickArea() {
    const v = W.video, key = W.key;
    if (!key || !v?.videoWidth) return;
    let box = eye(key).crop || [0, 0, 1, 1], from = null;
    sheet('Vùng game', `<p>Đây là hình app đang nhận. Nếu hình đen hoặc không phải game thì tắt theo dõi rồi chọn lại cửa sổ. Nếu quanh game còn phần thừa, kéo một khung ôm sát phần hình game.</p><canvas id="area" class="area"></canvas><div class="acts"><button class="primary" data-use>Dùng vùng này</button><button data-all>Lấy cả hình</button></div>`,
      (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if ('all' in b.dataset) { box = [0, 0, 1, 1]; return paint(); }
        setEye(key, { crop: box[2] > 0.999 && box[3] > 0.999 ? null : box, spot: null });
        W.key = null; $('sheet').close(); live();
      });
    const c = $('area'), g = c.getContext('2d'), shot = document.createElement('canvas');
    c.width = shot.width = Math.min(1280, v.videoWidth); c.height = shot.height = Math.round(c.width * v.videoHeight / v.videoWidth);
    shot.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    function paint() {
      const [x, y, w, h] = [box[0] * c.width, box[1] * c.height, box[2] * c.width, box[3] * c.height];
      g.drawImage(shot, 0, 0); g.fillStyle = 'rgb(8 27 30 / .7)'; g.fillRect(0, 0, c.width, c.height);
      if (w > 1 && h > 1) g.drawImage(shot, x, y, w, h, x, y, w, h);
      g.strokeStyle = '#ffc93c'; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, Math.max(0, w - 4), Math.max(0, h - 4));
    }
    const at = (e) => { const b = c.getBoundingClientRect(), f = (t) => Math.min(1, Math.max(0, t)); return [f((e.clientX - b.left) / b.width), f((e.clientY - b.top) / b.height)]; };
    c.onpointerdown = (e) => { from = at(e); c.setPointerCapture(e.pointerId); };
    c.onpointermove = (e) => { if (!from) return; const p = at(e); box = [Math.min(p[0], from[0]), Math.min(p[1], from[1]), Math.abs(p[0] - from[0]), Math.abs(p[1] - from[1])]; paint(); };
    c.onpointerup = c.onpointercancel = () => { from = null; if (box[2] < 0.15 || box[3] < 0.15) box = [0, 0, 1, 1]; paint(); }; // khung quá nhỏ: coi như chạm nhầm
    paint();
  }

  // Cửa sổ nhỏ luôn nằm trên game, để không phải chuyển qua lại
  async function floatLive() {
    if (W.pip) return W.pip.close();
    let pip;
    try { pip = await documentPictureInPicture.requestWindow({ width: 460, height: 172 }); } catch { return; }
    W.pip = pip;
    for (const l of document.querySelectorAll('link[rel="stylesheet"]')) pip.document.head.append(Object.assign(pip.document.createElement('link'), { rel: 'stylesheet', href: l.href }));
    pip.document.title = document.title;
    pip.document.body.className = 'pip';
    pip.document.body.append(liveBox);
    pip.addEventListener('pagehide', () => { W.pip = null; $('say').after(liveBox); live(); });
    live();
  }
  function stopWatch() {
    W.on = false;
    W.pip?.close();
    W.stream?.getTracks().forEach((t) => t.stop());
    W.worker?.terminate();
    W.worker = null;
    live();
  }

  function onRead(r) {
    if (press) return; // đang kéo quân, để lần sau
    W.found ||= r.found;
    W.tries = r.tries || 0; W.dark = !!r.dark;
    if (r.spot && !eye(W.key).spot) setEye(W.key, { spot: r.spot });
    if (r.dark) { W.r = r; return live(); }
    const cost = (id) => C.byId(db())[id]?.cost || 0, rich = S.match.talent[15] === 0;
    // Honor the Worthy: tướng đang có rẻ hơn 1$, giá trong shop đọc được đã là giá giảm
    const events = See.track(W.track, r, (id) => cost(id) - (rich && S.match.own[id] ? 1 : 0));
    for (const x of events) {
      if (x.type === 'buy' && (S.match.own[x.id] || 0) < 9) { const p = C.byId(db())[x.id]; act(`Đã mua ${p.name} (tự đọc)`, (m) => bump(m, 'own', x.id, 1)); W.ask = null; }
      if (x.type === 'maybe') W.ask = x.ids;
    }
    // Cấp: ba lần đọc giống nhau mới đổi
    W.lv = r.level === null ? W.lv : r.level === W.lv[0] ? [r.level, W.lv[1] + 1] : [r.level, 1];
    if (W.lv[1] === 3 && W.lv[0] >= MIN_LEVEL && W.lv[0] !== S.match.level) { S.match.level = W.lv[0]; save(); render(); }
    if (r.round !== null && r.round === W.r.round) { if (r.round <= 2 && W.round >= 5) W.fresh = true; W.round = r.round; }
    if (r.gold !== null && r.gold === W.r.gold) W.gold = r.gold;
    if (JSON.stringify(r.shop?.map((x) => x?.ids)) === JSON.stringify(W.r.shop?.map((x) => x?.ids))) W.shop = r.shop;
    W.r = r;
    live();
  }

  let drawn = '';
  function live() {
    $('watch').classList.toggle('on', W.on);
    $('watch').setAttribute('aria-label', W.on ? 'Dừng theo dõi trận' : 'Theo dõi trận');
    liveBox.hidden = !W.on;
    $('app').classList.toggle('watching', W.on);
    if (!W.on) { drawn = ''; return; }
    const d = db(), m = S.match, c = comp(), map = C.byId(d), on = board(), nx = C.nextTalent(m);
    const talent = W.round && nx && nx - W.round <= 1 ? `<button data-l="talent">${W.round >= nx ? 'Chọn' : 'Sắp chọn'} talent: ${esc(DATA.talents[nx][C.talentTips(d, m, c)[nx].side][0])}</button>` : '';
    const ask = W.ask ? W.ask.map((id) => `<button data-l="add" data-i="${esc(id)}">Vừa mua ${esc(map[id].name)}?</button>`).join('') + '<button data-l="no">Không</button>' : '';
    const head = `<div class="liveTop"><span>${W.round ? `Vòng <b>${W.round}</b>` : 'Đang chờ hình game'}</span>${W.gold === null ? '' : `<span><b>${W.gold}</b> vàng</span>`}${W.fresh ? '<button data-l="fresh">Trận mới? Xóa số bản cũ</button>' : ask || talent}<span class="liveEnd">${W.found ? '' : '<button data-l="area">Xem hình</button>'}${'documentPictureInPicture' in window ? `<button data-l="float">${W.pip ? 'Thu về' : 'Nổi trên game'}</button>` : ''}</span></div>`;
    const label = { buy: 'Mua', maybe: 'Tùy', skip: 'Bỏ' };
    const cards = W.shop ? W.shop.map((x) => {
      if (!x) return '<span class="deal none"></span>';
      // Hai tướng trùng cả biểu tượng lẫn giá: xét con có ích hơn và ghi dấu hỏi
      const order = { buy: 0, maybe: 1, skip: 2 }, [best] = x.ids.map((id) => ({ id, ...C.shopAdvice(d, m, c, on, id) })).sort((p, q) => order[p.act] - order[q.act]), p = map[best.id];
      const poor = best.act === 'buy' && W.gold !== null && W.gold < (x.price || p.cost);
      return `<button class="deal ${best.act}" data-l="card" data-i="${esc(best.id)}" aria-label="${label[best.act]} ${esc(p.name)}, ${esc(best.why)}">${face(p)}<b>${label[best.act]}</b><small>${poor ? 'Thiếu vàng' : esc(best.why)}</small><span>${esc(p.name)}${x.ids.length > 1 ? '?' : ''}</span></button>`;
    }).join('') : `<p class="dim">${W.broken ? 'Bộ đọc hình bị lỗi. Tắt rồi bật lại giúp mình.' : W.dark ? 'Hình nhận được đang đen. Để game ở chế độ cửa sổ hoặc toàn màn hình không viền, và đừng thu nhỏ game.' : W.found ? 'Mở shop trong game để xem gợi ý.' : W.tries < 16 ? `Đang dò vị trí shop, lượt ${W.tries}. Mở shop trong game và giữ nguyên.` : 'Vẫn chưa thấy shop. Bấm Xem hình để kiểm tra và khoanh vùng game.'}</p>`;
    const html = `${head}<div class="deals">${cards}</div>`;
    if (html !== drawn) liveBox.innerHTML = drawn = html;
  }
  liveBox.addEventListener('click', (e) => {
    const b = e.target.closest('[data-l]'), k = b?.dataset.l, id = b?.dataset.i;
    if (!k) return;
    if (k === 'card') { sel = id; syn = null; render(); }
    if (k === 'add') { W.ask = null; buy(C.byId(db())[id]); }
    if (k === 'no') W.ask = null;
    if (k === 'area') return pickArea();
    if (k === 'float') return floatLive();
    if (k === 'talent') $('talent').click();
    if (k === 'fresh') { W.fresh = false; $('reset').click(); }
    live();
  });

  // Giữ màn hình sáng khi trình duyệt cho phép (cần https hoặc localhost).
  const awake = () => { if (document.visibilityState === 'visible') navigator.wakeLock?.request('screen').catch(() => {}); };
  document.addEventListener('visibilitychange', awake);
  awake();

  render();
  sync();
  if (isSecureContext) navigator.serviceWorker?.register('sw.js').catch(() => {}); // mở được khi mất mạng
}
