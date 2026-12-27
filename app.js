{
  const KEY = 'auto-chess-helper';
  const C = Calc;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const num = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString('vi-VN', { maximumFractionDigits: d }) : '–');
  const MAX_TARGETS = 8;

  // ---------- Lưu trữ ----------
  let S = { comps: clone(COMPS), compId: COMPS[0].id, db: null, foes: [], stage: 0, pick: null };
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
  // Từ bản này app không đếm quân và không xem hình game nữa: giữ đội địch đã chọn, bỏ dữ liệu trận cũ
  if (S.v < 9) {
    S.foes = (S.match?.foes || []).filter((x) => Plan.byFoe[x]);
    for (const k of ['match', 'history', 'eye']) delete S[k];
    S.v = 9;
  }
  // Thêm các đội meta mới, giữ nguyên đội đang có. Đội mẫu cũ đã xóa thì không thêm lại.
  if (S.v < 10) {
    const add = ['s-warrior', 's-knight-star', 's-knight-ice', 's-heli', 's-wings-pure', 's-divinity', 's-civet', 's-insect', 's-shaman', 's-primordial'];
    S.comps.push(...clone(COMPS.filter((x) => add.includes(x.id) && !S.comps.some((c) => c.id === x.id))));
    refresh(S.db);
    S.v = 10;
  }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* trình duyệt chặn lưu */ } };
  const save = () => { store(); if (S.sync && dirty()) syncSoon(); }; // chọn đội, đổi giai đoạn không gọi server
  const db = () => S.db || DATA;
  const editDb = () => (S.db ||= clone(DATA));
  const comp = () => S.comps.find((c) => c.id === S.compId) || S.comps[0];

  const board = (c = comp()) => C.layout(db(), c);
  // Bàn cờ sau khi thả quân vào ô, dùng để xem trước tộc hệ
  function after(list, key, r, c) {
    const from = list.find((x) => x.key === key), to = list.find((x) => x.r === r && x.c === c && x !== from);
    return [...list.filter((x) => x !== from && x !== to), { key, id: C.idOf(key), r, c }, ...(to && from ? [{ ...to, r: from.r, c: from.c }] : [])];
  }
  const step = (x) => (x.to > x.from ? `+${x.group} ${x.show[x.to - 1]}` : x.to ? `${x.group} còn ${x.show[x.to - 1]}` : `mất ${x.group}`);
  // ---------- Mảnh giao diện ----------
  let sel = null, syn = null, tab = 'play'; // sel: tướng đang xem, syn: tộc/hệ đang soi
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
  const foes = () => S.foes;
  const gearOf = (c = comp(), on = board()) => Plan.itemsOf(db(), c, on, foes());

  // Vai trò của một tướng trong đội hình
  const isCore = (c, id) => !!c.core?.includes(id);
  const isLate = (c, id) => !c.targets[id] && !!c.late?.includes(id);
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

  // ---------- Màn chính: chọn đội mình, đội địch, xem cách chơi ----------
  const stagesNow = () => Plan.stages(db(), comp(), board(), foes(), COMPS);
  function use(id) { S.compId = id; tab = 'play'; save(); render(); }
  function setFoes(list) { S.foes = list; save(); render(); }
  const flip = (l, x) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
  const foeGrid = () => `<div class="foes">${Items.FOES.map((f) => `<button class="foe ${foes().includes(f.id) ? 'on' : ''}" data-foe="${f.id}" aria-pressed="${foes().includes(f.id)}">${synImg(f.syn)}<span>${esc(f.name)}</span></button>`).join('')}</div>`;
  const itemRow = (id, note, vs) => `<div class="row itRow">${itemImg(id)}<span><b>${esc(itemOf(id).name)}</b>${vs?.length ? ` <span class="tag">Trị ${esc(vs.join(', '))}</span>` : ''}<br><span class="dim">${esc(itemOf(id).what)}${note ? `. <b class="hi">${esc(note)}</b>` : ''}</span></span></div>`;
  const WHEN = { N: 'đầu trận', R: 'vòng 3 và 15', SR: 'vòng 25', SSR: 'vòng 35', UR: 'nhờ đúc lại' };

  // Một giai đoạn: việc chính, rồi lên cấp, roll, cấm, gom, đồ, talent, ra bài
  function stageHtml(list, at) {
    const map = C.byId(db()), x = list[at], next = list[at + 1], c = comp();
    const info = Plan.guideOf(c, COMPS) && Guide.CORES[c.id], gear = gearOf(c), pct = (v) => num(v * 100, 0);
    const ban = (b) => {
      const names = (l) => l.map((g) => `<b>${esc(g)}</b>`).join(', '), hero = x.core?.ids[0], keep = b.keep.length ? `<small>Đừng cấm ${names(b.keep)}, vì đó là tộc hệ của chủ lực.</small>` : '';
      if (!b.group) return `Không cấm. Để dành vàng lên cấp 9 tìm ${hero ? esc(map[hero].name) : 'chủ lực'}${keep}`;
      return `<span class="banTag">${synImg(b.group)}${esc(b.group)}</span> tốn ${b.cost}$${b.id ? `<small>${b.core ? `Shop ra <b class="hi">${esc(map[b.id].name)}</b> nhiều hơn ${pct(b.gain)}%` : `Shop ra ${esc(map[b.id].name)} nhiều hơn ${pct(b.gain)}%. Lệnh này không làm chủ lực dễ ra hơn`}</small>` : ''}${keep}`;
    };
    const line = (name, html, cls = '') => `<div class="todo ${cls}"><b>${name}</b><div>${html}</div></div>`;
    const talent = (t) => {
      if (t.side === null) return `<p>Vòng 5: đang có bài đẹp thì <b class="hi">${esc(DATA.talents[5][0][0])}</b>, bài xấu thì <b class="hi">${esc(DATA.talents[5][1][0])}</b></p>`;
      const [name, what] = DATA.talents[t.r][t.side], other = DATA.talents[t.r][1 - t.side];
      return `<p>Vòng ${t.r}: <b class="hi">${esc(name)}</b><small>${esc(what)}${t.r === 25 ? `. ${esc(other[2])} thì chọn ${esc(other[0])}` : ''}</small></p>`;
    };
    return `<nav class="stages" aria-label="Các giai đoạn">${list.map((s, k) => `<button data-stage="${k}" class="${k === at ? 'on' : k < at ? 'past' : ''}" aria-current="${k === at ? 'step' : 'false'}"><i>${k + 1}</i>${esc(s.at)}</button>`).join('')}</nav>
      <h2 class="now">${esc(x.head)}</h2>
      ${x.core ? `<button class="heroBar" data-t="board">${x.core.ids.slice(0, 1).map((id) => face(map[id], goalStar(c, id))).join('')}<span><b>♛ ${x.core.ids.map((id) => esc(map[id].name)).join(', ')}</b><span>${esc(x.core.text)}</span></span>${gear[x.core.ids[0]] ? `<span class="its">${gear[x.core.ids[0]].slice(0, 4).map(itemImg).join('')}</span>` : ''}</button>` : ''}
      ${line('Lên cấp', esc(x.up))}
      ${line('Roll', esc(x.roll))}
      ${x.ban ? line('Cấm', ban(x.banInfo)) : ''}
      ${line('Ra bài', esc(x.play))}
      ${x.gom.length ? line('Gom', `<div class="gom">${x.gom.map((g, k) => `<button data-see="${esc(g.id)}" class="${isCore(c, g.id) ? 'core' : ''}">${face(map[g.id])}<span>${x.gom.length > 1 ? `${k + 1}. ` : ''}${esc(map[g.id].name)}<small>${isCore(c, g.id) ? '♛ ' : ''}${'★'.repeat(g.star)}</small></span></button>`).join('')}</div>`) : ''}
      ${x.items.length ? line('Đồ', x.items.map((y) => `<div class="drop"><small class="t${y.rar}">${y.recast ? `Đúc lại ra ${y.rar}` : `${y.rar}, ${WHEN[y.rar]}`}</small><div class="picks">${y.list.map((i, k) => `<button data-it="${esc(i.id)}" class="${i.vs.length ? 'vs' : ''}">${itemImg(i.id)}<small>${k + 1}. ${esc(itemOf(i.id).name)}${i.who ? `<em class="${isCore(c, i.who) ? 'hi' : ''}">${isCore(c, i.who) ? '♛ ' : ''}${esc(map[i.who].name)}</em>` : ''}</small></button>`).join('')}</div></div>`).join('') + '<p id="itInfo" class="dim">Lấy từ trái sang phải. Dòng dưới tên món là quân nên đeo. Chạm một món để xem tác dụng.</p>') : ''}
      ${x.talents.length ? line('Talent', x.talents.map(talent).join('')) : ''}
      <div class="step2">${at ? '<button data-stage="' + (at - 1) + '">‹ Trước</button>' : ''}${next ? `<button class="primary" data-stage="${at + 1}">Tiếp: ${esc(next.at)} ›</button>` : ''}</div>`;
  }
  function playHtml() {
    const c = comp(), g = Plan.guideOf(c, COMPS), info = g && Guide.CORES[c.id], list = stagesNow(), li = (l) => `<ul>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    return `${stageHtml(list, Math.min(S.stage, list.length - 1))}
      ${info ? `<h3>Chưa ra chủ lực thì sao</h3><p>${esc(info.fail)}</p>` : ''}
      ${g ? `<h3>Cách xếp quân</h3>${li(g.place)}<h3>Bài cuối trận</h3><p>${esc(g.end)}</p><h3>Khi nào nên đi đội này</h3>${li(g.when)}` : `<p class="dim">Đội này không có bài hướng dẫn riêng nên app dùng nhịp chơi chung cho đội roll ở cấp ${c.roll}.</p>`}
      ${c.note ? `<h3>Ghi chú</h3><p>${esc(c.note)}</p>` : ''}`;
  }
  function vsHtml() {
    const d = db(), map = C.byId(d), c = comp(), on = board();
    const rank = Plan.recommend(d, { own: {}, seen: {}, foes: foes(), got: [] }, S.comps).filter((x) => x.why.length && x.comp.id !== c.id).slice(0, 3);
    if (!foes().length) return `<h2 class="now">Địch đang chơi đội nào?</h2><p class="dim">Chọn một hoặc nhiều đội bạn thấy trong trận.</p>${foeGrid()}`;
    const one = (id) => {
      const x = Plan.duel(d, c, on, id, COMPS), f = x.foe;
      const lose = (y) => y.swap?.diff.filter((z) => z.to < z.from).map(step), win = (y) => y.swap?.diff.filter((z) => z.to > z.from).map(step);
      return `<section class="duel"><header>${synImg(f.syn)}<h2>${esc(f.name)}</h2><span class="edge ${x.side > 0 ? 'good' : x.side < 0 ? 'bad' : ''}">${x.side > 0 ? 'Bạn có lợi' : x.side < 0 ? 'Bạn bất lợi' : 'Ngang cơ hoặc chưa rõ'}</span></header>
        <p><b>Nguy hiểm:</b> ${esc(f.risk)}.</p>${x.tip ? `<p class="mineTip"><b>${esc(c.name)} đánh thế này:</b> ${esc(x.tip)}</p>` : ''}<p><b>Cách xếp:</b> ${esc(f.place)}</p>
        ${x.add.length ? `<h3>Quân nên thêm</h3>${x.add.map((y) => `<div class="row">${face(map[y.id])}<span><b>${esc(map[y.id].name)}</b><br><span class="dim">${esc(y.why)}</span>${y.on ? '<br><b class="hi">Đã có trong đội</b>' : y.swap ? `<br><span>Thay cho <b>${esc(map[y.swap.out].name)}</b>${lose(y).length ? `, <span class="err">${esc(lose(y).join(', '))}</span>` : ''}${win(y).length ? `, <span class="hi">${esc(win(y).join(', '))}</span>` : ''}</span>` : ''}</span></div>`).join('')}` : ''}
        <h3>Đồ trị</h3>${x.items.map((y) => itemRow(y.id, y.who ? `Đeo cho ${map[y.who].name}` : '')).join('')}</section>`;
    };
    return `${foes().map(one).join('')}${rank.length ? `<h3>Đội khác hợp hơn khi gặp địch này</h3>${rank.map((x) => `<div class="row"><span><b>${esc(x.comp.name)}</b><br><span class="hi">${esc(x.why.join('. '))}</span>${x.bad.length ? `<br><span class="err">${esc(x.bad.join('. '))}</span>` : ''}</span><button data-use="${esc(x.comp.id)}">Đổi sang</button></div>`).join('')}` : ''}<div class="acts"><button data-pick>Đổi đội địch</button></div>`;
  }
  // Đội hình: chủ lực trước, rồi quân bảo vệ, quân hỗ trợ, quân thay thế
  const HANG = ['đầu', 'hai', 'ba', 'cuối'];
  let how = null; // chủ lực đang mở phần cách dùng, null: con đầu tiên, '': đóng hết
  function heroHtml(c, on, id) {
    const x = Plan.heroOf(db(), c, on, id, foes()), map = C.byId(db());
    const it = (y) => `<li>${itemImg(y.id)}<span><b>${esc(itemOf(y.id).name)}</b> <small>${esc(y.why)}</small></span></li>`, part = (name, html) => (html ? `<div class="todo"><b>${name}</b><div>${html}</div></div>` : '');
    return `<div class="how">${x.own ? '' : '<p class="dim">Tướng này chưa có bài riêng nên đây là lời khuyên chung theo kiểu đánh.</p>'}
      ${part('Đứng', `${esc(x.pos)}<small>Trên bàn này: hàng ${x.rows.map((r) => HANG[r]).join(', ')}</small>`)}
      ${part('Cách đánh', `<ul>${x.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`)}
      ${part('Đồ', x.items.length ? `<ul class="howIt">${x.items.map(it).join('')}</ul>` : '')}
      ${part(x.items.length ? 'Món khác' : 'Đồ hợp', x.more.length ? `<ul class="howIt">${x.more.map(it).join('')}</ul>` : '')}
      ${part('Đi cùng', x.mates.length ? `<div class="gom">${x.mates.map((m) => `<${m.on ? `button data-see="${esc(m.id)}"` : 'span'} class="mate">${face(map[m.id])}<span>${esc(map[m.id].name)}<small>${m.on ? 'Đã có trên bàn' : 'Quân thay thế'}</small></span></${m.on ? 'button' : 'span'}>`).join('')}</div>` : '')}
      ${part('Sợ gì', esc(x.fear))}
      ${x.vs.map((v) => part(`Gặp ${esc(v.name)}`, `<span class="hi">${esc(v.text)}</span>`)).join('')}</div>`;
  }
  function teamHtml() {
    const c = comp(), on = board(), map = C.byId(db()), gear = gearOf(c, on), r = Plan.roster(db(), c, on);
    const row = (x, hero) => `<button class="row man ${hero ? 'hero' : ''}" data-see="${esc(x.id)}">${face(map[x.id], goalStar(c, x.id))}<span><b>${hero ? '♛ ' : ''}${esc(map[x.id].name)}${x.count > 1 ? ` ×${x.count}` : ''}</b> <small class="dim">${role(c, x.id).replace('♛ Chủ lực, ', '')}</small><br><span class="dim">${esc(x.what)}</span>${x.need?.length ? `<br><span class="need2">Giữ ${esc(x.need.join(', '))}</span>` : ''}${gear[x.id] ? `<span class="its">${gear[x.id].map(itemImg).join('')}</span>` : ''}</span></button>`;
    const spare = (x) => `<div class="row man">${face(map[x.id])}<span><b>${esc(map[x.id].name)}</b><br><span class="dim">${esc(x.what)}</span>${x.up.length ? `<br><span class="need2">Thêm vào được ${esc(x.up.join(', '))}</span>` : ''}</span></div>`;
    const part = (name, note, l, f) => (l.length ? `<h3>${name} <small class="dim">${note}</small></h3><div class="men">${l.map(f).join('')}</div>` : '');
    return `${part('Chủ lực', 'dồn sao và đồ vào đây trước', r.core, (x, k) => { const open = how === null ? !k : how === x.id; return `<div class="heroBox">${row(x, true)}<button class="howBtn" data-how="${open ? '' : esc(x.id)}" aria-expanded="${open}">${open ? 'Thu gọn' : `Cách dùng ${esc(map[x.id].name)} tối ưu`} <i>${open ? '▴' : '▾'}</i></button>${open ? heroHtml(c, on, x.id) : ''}</div>`; })}${part('Bảo vệ chủ lực', 'đỡ đòn, khống chế', r.guard, (x) => row(x))}${part('Hỗ trợ và sát thương phụ', '', r.help, (x) => row(x))}${part('Thay thế', 'dùng khi chưa đủ quân hoặc còn ô trống', r.spare, spare)}`;
  }
  function gearHtml() {
    const c = comp(), on = board(), map = C.byId(db()), gear = gearOf(c, on), want = Plan.wantOf(db(), c, on, foes());
    const lead = Plan.coreOf(db(), c, on)[0];
    return `<h3>Ai cầm gì</h3>${lead ? `<p class="dim">Đủ đồ cho <b class="hi">${esc(map[lead].name)}</b> trước, dư mới chia cho quân khác.</p>` : ''}${Object.entries(gear).sort((a, b) => isCore(c, b[0]) - isCore(c, a[0])).map(([id, l]) => `<div class="row">${face(map[id])}<span><b>${isCore(c, id) ? '♛ ' : ''}${esc(map[id].name)}</b><span class="itLine">${l.map((x) => `<button class="itBtn" data-it="${esc(x)}">${itemImg(x)}<small>${esc(itemOf(x).name)}</small></button>`).join('')}</span></span></div>`).join('') || '<p class="dim">Đội này chưa có quân.</p>'}
      <p id="itInfo" class="dim">Chạm một món để xem tác dụng.</p><div class="acts"><button data-gear>Sửa đồ của đội này</button></div>
      <h3>Nên lấy món nào</h3><p class="dim">Món đầu ưu tiên nhất.${foes().length ? ` Đã xếp lại theo địch: ${esc(foes().map((f) => Plan.byFoe[f].name).join(', '))}.` : ''} Đồ thừa thì đúc lại ra <b>${Plan.recastOf(c)}</b>.</p>
      ${Items.RARITY.map((r) => `<h3 class="t${r}">${r} <small class="dim">${WHEN[r]}</small></h3>${want[r].slice(0, 6).map((x) => itemRow(x.id, x.who ? `Đeo cho ${isCore(c, x.who) ? '♛ ' : ''}${map[x.who].name}` : '', x.vs)).join('')}`).join('')}
      <p class="dim">Tên đồ tạm dịch từ bản tiếng Nhật nên có thể khác trong game, hãy nhận theo hình.</p>`;
  }

  // Dòng dưới bàn cờ: tướng hoặc tộc hệ vừa chạm
  function peek(c, on, gear, traits) {
    const map = C.byId(db()), t = traits.find((x) => x.group === syn), p = map[sel];
    if (t) { const r = db().synergies[syn]; return `${synImg(syn)}<div class="info"><b>${esc(syn)} <span class="mile">${t.show.map((x, k) => `<i class="${k < t.tier ? 'f' : ''}">${x}</i>`).join('')}</span></b><small class="wrap">${esc(r.what || 'Tộc hệ này chưa có mô tả')}${r.guess ? ' (mốc chưa kiểm chứng)' : ''}</small></div>`; }
    if (!p || !on.some((x) => x.id === sel)) return '<span class="dim">Chạm một quân hoặc một tộc hệ để xem.</span>';
    return `${face(p)}<div class="info"><b>${esc(p.name)} <span class="g g${p.cost}">${p.cost}$</span></b><span>${role(c, p.id)}</span>${gear[p.id] ? `<small class="tags its">${gear[p.id].map(itemImg).join('')}</small>` : `<small class="tags">${C.synergies(p).map((g) => `${synImg(g)}${esc(g)}`).join(' ')}</small>`}${Guide.ROLES[p.id] ? `<small>${esc(Guide.ROLES[p.id].text)}</small>` : ''}</div>`;
  }

  let shown = S.compId; // đổi sang đội khác thì bắt đầu lại từ giai đoạn đầu
  function render() {
    if (shown !== S.compId) { shown = S.compId; S.stage = 0; sel = syn = how = null; store(); }
    const c = comp(), map = C.byId(db()), on = board(), gear = gearOf(c, on), traits = C.traits(db(), on), focus = traits.find((x) => x.group === syn);
    const head = (c.core || []).filter((id) => map[id]).slice(0, 1).map((id) => face(map[id])).join('');
    $('comp').innerHTML = `${head}<span><small>Đội của bạn</small><b>${esc(c.name)}</b></span>`;
    const f = foes().map((x) => Plan.byFoe[x]);
    $('foe').innerHTML = f.length ? `<span class="foeIcons">${f.slice(0, 3).map((x) => synImg(x.syn)).join('')}</span><span><small>Đội địch</small><b>${esc(f.length === 1 ? f[0].name : `${f[0].name} +${f.length - 1}`)}</b></span>` : '<span><small>Đội địch</small><b>Chọn</b></span>';
    $('board').innerHTML = cells(on, (q) => `<button class="pc ${focus ? (focus.ids.includes(q.id) ? 'lit' : 'fade') : ''} ${sel === q.id ? 'sel' : ''} ${isCore(c, q.id) ? 'core' : ''} ${c.targets[q.id] === 3 ? 'three' : ''}" data-see="${esc(q.id)}" aria-label="${esc(map[q.id].name)}, ${role(c, q.id)}">${face(map[q.id])}${crown(c, q.id)}${gear[q.id] ? `<span class="its">${gear[q.id].slice(0, 4).map(itemImg).join('')}</span>` : ''}${starRow(c, q.id, isLate(c, q.id) ? 2 : 3)}</button>`);
    $('syn').innerHTML = synBar(on, on, { focus: syn });
    $('peek').innerHTML = peek(c, on, gear, traits);
    $('app').dataset.tab = tab;
    for (const b of $('tabs').children) { b.classList.toggle('on', b.dataset.t === tab); b.setAttribute('aria-pressed', b.dataset.t === tab); }
    $('body').innerHTML = on.length || tab === 'vs' ? { play: playHtml, vs: vsHtml, gear: gearHtml, board: teamHtml }[tab]() : '<p>Đội này chưa có quân. Chạm Sửa bàn để kéo quân lên.</p>';
    const nav = document.querySelector('.stages'), now = nav?.querySelector('.on');
    if (now) nav.scrollLeft = now.offsetLeft - nav.offsetLeft - (nav.clientWidth - now.offsetWidth) / 2;
  }
  const toTop = () => { const t = $('tabs'), y = t.getBoundingClientRect().top; if (y < 0) t.scrollIntoView(); $('side').scrollTop = 0; };
  $('tabs').onclick = (e) => { const t = e.target.closest('[data-t]')?.dataset.t; if (t) { tab = t; render(); toTop(); } };
  $('edit').onclick = () => editComp(comp());
  $('app').addEventListener('click', (e) => {
    const t = e.target.closest('button')?.dataset;
    if (!t) return;
    if (t.t && !e.target.closest('#tabs')) { tab = t.t; render(); toTop(); }
    else if (t.see) { sel = sel === t.see && e.target.closest('#board') ? null : t.see; syn = null; if (!$('board').offsetParent) tab = 'board'; render(); }
    else if ('how' in t) { how = t.how; render(); }
    else if (t.s) { syn = syn === t.s ? null : t.s; render(); }
    else if (t.stage) { S.stage = +t.stage; save(); render(); toTop(); }
    else if (t.foe) { const y = $('side').scrollTop; setFoes(flip(foes(), t.foe)); $('side').scrollTop = y; }
    else if (t.use) { use(t.use); toTop(); }
    else if (t.it) { const x = itemOf(t.it), w = Plan.holder(db(), comp(), board(), t.it); $('itInfo').innerHTML = `<b>${esc(x.name)}</b> (${x.rar}): ${esc(x.what)}${w ? `. Hợp với ${esc(piece(w).name)}` : ''}`; }
    else if ('pick' in t) pickFoe();
    else if ('gear' in t) editComp(comp(), { gear: true });
  });
  function pickFoe() {
    sheet('Đội địch', `<p class="dim">Chọn một hoặc nhiều đội bạn đang gặp.</p>${foeGrid()}<div class="acts"><button data-none>Bỏ chọn hết</button></div>`, (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.foe) S.foes = flip(foes(), t.dataset.foe); else if ('none' in t.dataset) S.foes = []; else return;
      tab = foes().length ? 'vs' : 'play'; save(); pickFoe();
    });
  }
  $('foe').onclick = pickFoe;

  // ---------- Nên chơi đội nào: chạm những gì đang có, xếp hạng lại ngay ----------
  const NO_PICK = { items: [], fives: [], ups: [], relic: '', low: false };
  const answers = () => ({ ...NO_PICK, ...S.pick, foes: foes() });
  function which() {
    const d = db(), map = C.byId(d), a = answers(), l = Plan.signList(d, S.comps, COMPS);
    const any = a.items.length || a.fives.length || a.ups.length || a.relic || a.low || a.foes.length;
    const top = any ? Plan.suggest(d, a, S.comps, COMPS).filter((x) => x.why.length && !x.miss.length && x.score > 0).slice(0, 3) : [];
    const chip = (k, id, img, name) => `<button class="foe ${a[k].includes(id) ? 'on' : ''}" data-k="${k}" data-id="${esc(id)}" aria-pressed="${a[k].includes(id)}">${img}<span>${esc(name)}</span></button>`;
    const one = (k, v, name, note) => `<button class="foe big ${a[k] === v ? 'on' : ''}" data-one="${k}" data-v="${v}" aria-pressed="${a[k] === v}"><span>${name}<small>${note}</small></span></button>`;
    const tiles = (k, list) => `<div class="pks">${list.map((id) => `<button class="pk ${a[k].includes(id) ? 'on' : ''}" data-k="${k}" data-id="${esc(id)}" aria-pressed="${a[k].includes(id)}">${face(map[id])}<span>${esc(map[id].name)}</span></button>`).join('')}</div>`;
    const ups = [1, 2, 3, 4].map((g) => `<h4 class="g${g}">${g}$</h4>${tiles('ups', l.ups.filter((id) => map[id].cost === g))}`).join('');
    sheet('Nên chơi đội nào?', `<div class="pickWrap"><div class="rank" aria-live="polite">${top.length ? top.map((x, k) => `<div class="row ${k ? '' : 'best'}"><span><b>${k + 1}. ${esc(x.comp.name)}</b> <small>roll cấp ${x.comp.roll}</small><br><span class="hi">${esc(x.why.slice(0, k ? 1 : 4).join('. '))}</span>${x.bad.length && !k ? `<br><span class="err">${esc(x.bad.join('. '))}</span>` : ''}</span><button data-use="${esc(x.comp.id)}">${x.comp.id === S.compId ? 'Đang chơi' : 'Chơi'}</button></div>`).join('') : `<p>${any ? 'Chưa có đội nào thật hợp. Chạm thêm những gì bạn đang có.' : 'Chạm những gì bạn đang có, không cần trả lời hết. Đội hợp nhất hiện ở đây.'}</p>`}</div>
      <div class="pickAsk"><h3>Đồ có từ vòng 3</h3><div class="foes">${l.items.map((id) => chip('items', id, itemImg(id), itemOf(id).name)).join('')}</div>
      <h3>Quân về nhiều, đã 2★ hoặc sắp 2★</h3>${ups}
      <h3>Tướng 5$ có trong trận này</h3>${tiles('fives', l.fives)}
      <h3>Thánh vật vòng 10</h3><div class="foes">${one('relic', 'gom', 'Giúp gom quân hoặc cho đồ', 'Hợp đội roll cấp 6, 7')}${one('relic', 'tien', 'Cho kinh nghiệm hoặc tiền', 'Hợp đội cấp 9')}</div>
      <h3>Tình hình ở vòng 10</h3><div class="foes">${one('low', true, 'Máu thấp hoặc bài xấu', 'Cần đội đủ bài sớm')}</div>
      <h3>Địch đang chơi</h3>${foeGrid()}
      <div class="acts"><button data-clear>Trận mới, bỏ chọn hết</button></div></div></div>`, (e) => {
      const t = e.target.closest('button')?.dataset;
      if (!t) return;
      if (t.use) { use(t.use); $('sheet').close(); return toTop(); }
      const p = { ...NO_PICK, ...S.pick };
      if (t.k) p[t.k] = flip(p[t.k], t.id);
      else if (t.one === 'low') p.low = !p.low;
      else if (t.one) p.relic = p.relic === t.v ? '' : t.v;
      else if (t.foe) S.foes = flip(foes(), t.foe);
      else if ('clear' in t) { Object.assign(p, NO_PICK); S.foes = []; }
      else return;
      S.pick = p; save();
      const ask = () => document.querySelector('.pickAsk'), y = 'clear' in t ? 0 : $('sheetBody').scrollTop, z = 'clear' in t ? 0 : ask().scrollTop;
      which(); $('sheetBody').scrollTop = y; ask().scrollTop = z; // xoay ngang thì chỉ phần chọn cuộn
    });
  }
  $('which').onclick = which;

  // ---------- Kéo thả trong màn sửa đội hình ----------
  // Mỗi vùng: drop(key, hàng, cột), out(key) khi thả ra ngoài, tap(key).
  const piece = (key) => C.byId(db())[C.idOf(key)];
  const zones = {};
  let press = null; // { key, zone, id, x, y, ghost }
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
  const endPress = () => { press?.ghost?.remove(); mark(null); document.body.classList.remove('dragging'); press = null; };
  const zoneOf = (e) => zones[e.target.closest?.('[data-zone]')?.dataset.zone];
  addEventListener('pointerdown', (e) => {
    const zone = zoneOf(e), el = zone && e.target.closest('[data-key]');
    if (!el || e.button !== 0 || press) return;
    press = { key: el.dataset.key, zone, x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  addEventListener('contextmenu', (e) => { if (zoneOf(e)) e.preventDefault(); });
  addEventListener('pointermove', (e) => {
    if (!press || e.pointerId !== press.id) return;
    if (!press.ghost) {
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) < 8) return;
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
    const { key, zone, ghost } = press, cell = ghost && cellAt(e);
    endPress();
    if (!ghost) zone.tap(key); else if (cell) zone.drop(key, +cell.dataset.r, +cell.dataset.c); else zone.out(key);
  });
  addEventListener('pointercancel', (e) => { if (press && e.pointerId === press.id) { endPress(); render(); } });
  // Bàn phím: Enter hoặc Space giống như chạm.
  addEventListener('click', (e) => { const el = e.detail === 0 && e.target.closest?.('[data-key]'); if (el) zoneOf(e)?.tap(el.dataset.key); });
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

  // Chọn và soạn đội hình
  $('comp').onclick = function comps() {
    const map = C.byId(db());
    const rolls = [...new Set(S.comps.map((c) => c.roll))].sort((x, y) => x - y);
    sheet('Đội hình', `<div class="compList">${rolls.map((r) => `<h3>Roll ở cấp ${r}</h3>${S.comps.filter((c) => c.roll === r).map((c) => `<div class="row ${c.id === S.compId ? 'sel' : ''}"><button class="pick" data-use="${esc(c.id)}"><b>${esc(c.name)}</b> <span class="dim">${c.src ? `mùa ${esc(c.src)}` : ''}</span><span class="synRow">${C.traits(db(), C.layout(db(), c)).filter((x) => x.tier).slice(0, 6).map((x) => `<i>${synImg(x.group)}${x.show[x.tier - 1]}</i>`).join('')}</span><span class="faces">${Object.keys(c.targets).filter((i) => map[i]).map((i) => `<span class="fc ${isCore(c, i) ? 'core' : ''}">${face(map[i])}${crown(c, i)}${starRow(c, i)}</span>`).join('') || '<span class="dim">Chưa có tướng</span>'}</span></button><span class="rowActs"><button data-edit="${esc(c.id)}">Sửa</button>${S.comps.length > 1 ? `<button data-del="${esc(c.id)}" aria-label="Xóa ${esc(c.name)}">Xóa</button>` : ''}</span></div>`).join('')}`).join('')}
      </div><div class="acts"><button class="primary" data-new>Tạo đội hình</button>${COMPS.some((x) => !S.comps.some((c) => c.id === x.id)) ? '<button data-restore>Lấy lại đội hình mẫu đã xóa</button>' : ''}</div><p class="dim">Đội hình mẫu lấy từ bài tổng hợp của người chơi Nhật きんぴら, mùa S40 (11 và 12/2026) và S39 (10/2026). Chọn theo thánh vật vòng 10: loại giúp gom quân thì đi đội roll cấp 6, 7, loại cho kinh nghiệm hoặc tiền thì đi đội cấp 9.</p>`,
    (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.use) { if (t.dataset.use !== S.compId) { use(t.dataset.use); } $('sheet').close(); }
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
      else if ('reset' in t.dataset) { Object.assign(c, clone({ board: sample.board, targets: sample.targets, bridge: sample.bridge, core: sample.core, late: sample.late, ones: sample.ones || [], talent: sample.talent || {}, srcBan: sample.srcBan || '', noBan: !!sample.noBan, roll: sample.roll })); for (const k of ['items', 'auto', 'myBan']) delete c[k]; setup = false; keep(); draw(); }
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
      sheet('Cách dùng', `${tabs(tab)}<h3>Trong trận</h3>${li('Cách dùng chủ lực', 'Tab Đội hình: chỗ đứng, cách đánh, đồ kèm lý do, quân đi cùng, điểm yếu. Chọn đội địch để có thêm lưu ý riêng.')}${li('Nên chơi đội nào?', 'Chạm đồ, quân, tướng 5$, thánh vật đang có. App xếp hạng ba đội hợp nhất và nói lý do. Sang trận mới thì chạm Bỏ chọn hết ở cuối bảng.')}${li('Đội của bạn', 'Chạm để chọn. Phần Giai đoạn mở đầu bằng việc cần làm với chủ lực, rồi cho biết lúc nào lên cấp, lúc nào roll, cấm gì, gom con nào, lấy đồ gì. Qua giai đoạn mới thì chạm mốc tiếp theo.')}${li('Đội địch', 'Chọn các đội đang gặp. Phần Khắc chế chỉ cách đánh, quân nên thêm và đồ trị, danh sách đồ cũng xếp lại theo địch.')}${li('Chạm một quân trên bàn', 'Xem vai trò và đồ của quân đó. Chạm một tộc hệ để xem tác dụng.')}
        <h3>Nhiều máy</h3>${li('Đồng bộ', 'Đội hình tự lưu lên server. Muốn máy khác thấy cùng đội thì sao chép link ở bảng Đồng bộ rồi mở ở máy kia, hoặc nhập mã.')}
        <h3>Khi xếp bàn</h3>${li('Kéo quân', 'Từ dãy dưới lên bàn để thêm, sang ô khác để đổi chỗ, ra ngoài để bỏ. Trong lúc kéo, dải tộc hệ hiện sẵn mốc được hoặc mất.')}${li('Dấu + trên tướng', 'Đưa con này lên bàn là tộc hệ đó lên mốc 3 quân trở lên.')}${li('Chạm một tộc hệ', 'Sáng các quân thuộc tộc đó và lọc ra tướng còn thêm được.')}
        ${li('Tự điền', 'Chỉ cần kéo quân lên bàn. Sao, đồ, talent, cấm và cấp roll tự điền, chạm dòng "Tự điền" để sửa.')}
        <h3>Vạch của tộc hệ</h3>${li('Vàng đặc', 'Mốc bàn này đạt được.')}${li('Xám', 'Bàn này chưa tới.')}`, goTab);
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
            S.comps = x.comps; S.db = x.db; refresh(S.db); S.comps.forEach(oneBoard); S.stage = 0; S.compId = x.comps[0].id;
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
    const join = (label) => `<label>${label}<input id="syncIn" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX"></label><div class="acts"><button data-sync="join">Dùng mã này</button></div>${S.db ? '<p class="dim">Máy này có sửa thông tin tướng. Dùng mã có sẵn sẽ thay phần sửa đó bằng bản của mã.</p>' : ''}`;
    return s ? `<p>Mọi đội hình tự lưu lên server mỗi khi bạn tạo, sửa, xóa hoặc nhập. Mở link hoặc nhập mã này trên máy khác để dùng chung:</p><p class="code">${Sync.showCode(s.code)}</p><p class="dim">Ai có mã đều xem và sửa được, đừng cho người lạ.</p>
      <div class="acts"><button class="primary" data-sync="link">Sao chép link</button><button data-sync="copy">Sao chép mã</button><button data-sync="now">Lưu ngay</button><button data-sync="off">Tắt trên máy này</button></div><p id="syncMsg">${syncBusy ? 'Đang lưu…' : syncMsg || (s.at ? `Đã lưu lên server lúc ${new Date(s.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}` : 'Chưa lưu lần nào')}</p>${join('Chuyển sang mã của máy khác, đội trên máy này được gộp vào')}`
      : `<p>Đang tắt lưu lên server. Bật lại để đội hình tự lưu và dùng chung được giữa các máy, không cần tài khoản.</p><div class="acts"><button class="primary" data-sync="new">Bật tự lưu</button></div>
      ${join('Đã có mã từ máy khác')}<p id="syncMsg">${syncMsg}</p>`;
  }
  async function syncTap(t) {
    const k = t.dataset.sync, say = (x) => { $('syncMsg').innerHTML = x; };
    if (k === 'copy' || k === 'link') { let ok = false; try { await navigator.clipboard.writeText(k === 'link' ? `${location.origin}${location.pathname}#ma=${S.sync.code}` : Sync.showCode(S.sync.code)); ok = true; } catch { /* trình duyệt chặn */ } t.textContent = ok ? 'Đã sao chép' : 'Hãy chép mã bằng tay'; return; }
    if (k === 'off') { S.sync = null; syncMsg = 'Đã tắt. Đội hình vẫn còn trên máy này.'; store(); $('syncBox').innerHTML = syncHtml(); return; }
    if (k === 'now') { say('Đang lưu…'); return sync(); }
    const code = k === 'new' ? Sync.newCode() : Sync.readCode($('syncIn').value);
    if (!code) return say('<span class="err">Mã phải đủ 16 ký tự</span>');
    if (k === 'join' && code === S.sync?.code) return say('Máy này đang dùng mã đó rồi');
    t.disabled = true; say('Đang kiểm tra…');
    try { await useCode(code, k === 'join'); } catch (e) { t.disabled = false; say(`<span class="err">${esc(e instanceof TypeError ? 'Không có mạng' : e.message)}</span>`); }
  }
  // Chuyển sang một mã. known: mã của máy khác, phải có dữ liệu sẵn
  async function useCode(code, known) {
    const got = await call('GET', code); // thử trước để không bật khi trang chưa sẵn sàng
    if (known && !got.ver) throw new Error('Không thấy dữ liệu của mã này, kiểm tra lại từng ký tự');
    S.sync = { code, base: {}, db: Sync.sig(plainDb(S.db)), at: 0 }; store(); // vào mã có sẵn thì lấy dữ liệu tướng của mã đó
    await sync();
  }
  // Tự bật khi mở app lần đầu. S.sync là null khi người dùng đã tự tắt thì để yên.
  function autoSync() {
    if (S.sync === undefined) { S.sync = { code: Sync.newCode(), base: {}, db: 'chưa có', at: 0 }; store(); }
    sync();
  }
  // Mở bằng link có mã (#ma=...): hỏi trước rồi mới gộp. Phần sau dấu # không gửi lên server.
  function openLink() {
    const code = Sync.readCode(new URLSearchParams(location.hash.slice(1)).get('ma') || '');
    if (location.hash.startsWith('#ma=')) history.replaceState(null, '', location.pathname + location.search);
    if (!code || code === S.sync?.code) return false;
    sheet('Dùng chung đội hình', `<p>Link này chứa mã của một máy khác. Nếu dùng chung, đội trên máy này được gộp với máy đó, và cả hai cùng thấy mọi thay đổi về sau.</p><p class="code">${Sync.showCode(code)}</p><p class="dim">Chỉ đồng ý khi đây là link của bạn hoặc của người bạn tin.</p>${S.db ? '<p class="dim">Máy này có sửa thông tin tướng. Phần sửa đó sẽ được thay bằng bản của mã.</p>' : ''}<div class="acts"><button class="primary" data-yes>Dùng chung</button><button data-no>Không, giữ riêng</button></div><p id="linkMsg"></p>`, async (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      if ('no' in t.dataset) { $('sheet').close(); return autoSync(); }
      t.disabled = true; $('linkMsg').textContent = 'Đang gộp…';
      try { await useCode(code, true); $('sheet').close(); await sync(); } catch (err) { t.disabled = false; $('linkMsg').innerHTML = `<span class="err">${esc(err instanceof TypeError ? 'Không có mạng' : err.message)}</span>`; }
    });
    return true;
  }
  addEventListener('online', () => sync());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });


  render();
  if (!openLink()) autoSync();
  addEventListener('hashchange', openLink);
  if (isSecureContext) navigator.serviceWorker?.register('sw.js').catch(() => {}); // mở được khi mất mạng
}
