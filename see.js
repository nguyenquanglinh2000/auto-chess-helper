// Đọc màn hình game từ một khung hình { data (RGBA), width, height }. Chỉ xem hình, không chạm vào game.
// Nhận tướng trong shop bằng biểu tượng tộc hệ và giá nên không phụ thuộc ngôn ngữ.
(function (root) {
  function make() {
  // Khoảng cách gốc đo trên ảnh có khung game cao 620 px, tính từ tâm hàng biểu tượng trong shop (657, 234.5).
  const REF = { H: 620, r: 12.7, slot: 146.2, half: 18.25, top: 234.5 };
  const LAY = { 1: [0], 2: [-1, 1], 3: [-2, 0, 2] };
  const BOX = { round: [-196, 8, -166, 33], gold: [187, 8, 228, 35], pop: [101, 9, 136, 31], timer: [-21, 7, 21, 34] };
  const OK = 0.72;

  // Tổng tích lũy theo 3 màu, để lấy trung bình một ô bất kỳ thật nhanh
  function sums(f, x0, y0, x1, y1) {
    x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(f.width, Math.ceil(x1)); y1 = Math.min(f.height, Math.ceil(y1));
    const w = Math.max(0, x1 - x0), h = Math.max(0, y1 - y0), W = w + 1, a = [0, 1, 2].map(() => new Float64Array(W * (h + 1)));
    for (let y = 0; y < h; y++) {
      const row = [0, 0, 0];
      for (let x = 0; x < w; x++) {
        const p = ((y + y0) * f.width + x + x0) * 4, q = (y + 1) * W + x + 1;
        for (let c = 0; c < 3; c++) { row[c] += f.data[p + c]; a[c][q] = a[c][q - W] + row[c]; }
      }
    }
    return { a, x0, y0, w, h, W };
  }
  const keeps = {};
  const keep = (n) => (keeps[n] ||= Array.from({ length: n * n }, (_, i) => i).filter((i) => (i % n - n / 2 + 0.5) ** 2 + ((i / n | 0) - n / 2 + 0.5) ** 2 < (n * 0.44) ** 2));
  function norm(v, flat = 0) {
    let m = 0, s = 0;
    for (const x of v) m += x;
    m /= v.length;
    for (let i = 0; i < v.length; i++) { v[i] -= m; s += v[i] * v[i]; }
    if (s < flat * flat * v.length) return null; // vùng phẳng, không thể là biểu tượng
    s = Math.sqrt(s) || 1;
    for (let i = 0; i < v.length; i++) v[i] /= s;
    return v;
  }
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  // Hình tròn bán kính r quanh (cx, cy), thu về n x n
  function patch(S, cx, cy, r, n) {
    const L = cx - r - S.x0, T = cy - r - S.y0, d = 2 * r / n;
    if (L < 0 || T < 0 || L + 2 * r > S.w || T + 2 * r > S.h) return null;
    const xs = [], ys = [];
    for (let i = 0; i <= n; i++) { xs.push(Math.round(L + i * d)); ys.push(Math.round(T + i * d)); }
    const k = keep(n), v = new Float32Array(k.length * 3);
    for (let i = 0; i < k.length; i++) {
      const x = k[i] % n, y = k[i] / n | 0, a = ys[y] * S.W, b = Math.max(ys[y + 1], ys[y] + 1) * S.W, l = xs[x], q = Math.max(xs[x + 1], xs[x] + 1), area = (b - a) / S.W * (q - l);
      for (let c = 0; c < 3; c++) { const A = S.a[c]; v[i + c * k.length] = (A[b + q] - A[b + l] - A[a + q] + A[a + l]) / area; }
    }
    return norm(v, 16);
  }

  const bytes = (s) => (typeof Buffer !== 'undefined' ? new Uint8Array(Buffer.from(s, 'base64')) : Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
  // Mẫu biểu tượng 14x14 RGB và mẫu chữ số
  function load(data) {
    const icons = Object.entries(data.icons).map(([name, s]) => {
      const b = bytes(s), n = 14;
      const make = (m) => { const f = n / m, k = keep(m), v = new Float32Array(k.length * 3); k.forEach((i, j) => { for (let c = 0; c < 3; c++) { let t = 0; for (let y = 0; y < f; y++) for (let x = 0; x < f; x++) t += b[(((i / m | 0) * f + y) * n + i % m * f + x) * 3 + c]; v[j + c * k.length] = t; } }); return norm(v); };
      return { name, big: make(14), small: make(7) };
    });
    return { icons, digits: (data.digits || []).map(([ch, ratio, s]) => ({ ch, ratio, v: norm(Float32Array.from(bytes(s))) })) };
  }

  // ---------- Tìm vị trí shop ----------
  // Vị trí chuẩn khi chụp đúng cửa sổ game, và quét rộng khi khung hình có viền hoặc giao diện khác cỡ
  const NEAR = { scales: [0.96, 1, 1.04], far: 0.02, y0: 0.34, y1: 0.41 };
  const WIDE = { scales: [0.925, 1.08, 0.89, 0.855, 0.82, 1.125, 0.79, 0.76, 1.17, 0.73, 0.7, 1.22, 1], far: 0.06, y0: 0.26, y1: 0.5 };
  // wide: true quét mọi cỡ (chậm), số k: chỉ thử thêm cỡ thứ k để mỗi khung hình tốn ít thời gian
  function locate(f, T, wide = true) {
    return scan(f, T, NEAR) || (wide === true ? scan(f, T, WIDE) : Number.isInteger(wide) ? scan(f, T, { ...WIDE, scales: [WIDE.scales[wide % WIDE.scales.length]] }) : null);
  }
  // Vị trí shop tính theo tỉ lệ khung hình, để lần sau dùng lại ngay
  const pack = (g) => ({ cx: g.cx / g.w, y: g.y / g.h, u: g.u / g.h, shape: g.w / g.h });
  const unpack = (p, w, h) => (p && Math.abs(p.shape / (w / h) - 1) < 0.01 ? { cx: p.cx * w, y: p.y * h, u: p.u * h, w, h, old: true } : null);
  // Khung hình đen: game toàn màn hình độc quyền hoặc cửa sổ bị thu nhỏ
  function dark(f) {
    const step = Math.max(1, Math.floor(f.data.length / 4 / 2000)) * 4;
    for (let i = 0; i < f.data.length; i += step) if (f.data[i] + f.data[i + 1] + f.data[i + 2] > 60) return false;
    return true;
  }
  function scan(f, T, area) {
    const H = f.full || f.height; // khung gửi tới có thể chỉ là nửa trên
    let win = null, top = 1;
    for (const s of area.scales) {
      const u = H / REF.H * s, r = REF.r * u, st = Math.max(1, r / 7), span = (REF.slot * 2 + REF.half * 2) * u, mid = f.width / 2, far = f.width * area.far;
      const x0 = mid - far - span, y0 = H * area.y0, nx = Math.ceil((2 * far + 2 * span) / st), ny = Math.ceil(H * (area.y1 - area.y0) / st);
      const S = sums(f, x0 - r, y0 - r, x0 + nx * st + r, y0 + ny * st + r), h = Math.round(REF.half * u / st), gap = REF.slot * u / st;
      const rows = [];
      for (let j = 0; j < ny; j++) {
        let best = null;
        const m = new Float32Array(nx), slot = new Float32Array(nx);
        for (let i = 0; i < nx; i++) { const v = patch(S, x0 + i * st, y0 + j * st, r, 7); if (v) for (const t of T.icons) { const d = dot(v, t.small); if (d > m[i]) m[i] = d; } }
        for (let i = h; i < nx - h; i++) slot[i] = Math.max(0, Math.max((m[i - h] + m[i + h]) / 2, i >= 2 * h && i + 2 * h < nx ? (m[i - 2 * h] + m[i] + m[i + 2 * h]) / 3 : 0) - 0.55);
        for (let c = Math.round((mid - far - x0) / st); c <= (mid + far - x0) / st; c++) {
          let score = 0; const hit = [];
          for (let k = -2; k <= 2; k++) {
            const at = Math.round(c + k * gap), lag = Math.ceil(Math.abs(k) * gap * 0.04) + 1; let b = 0, e = at;
            for (let i = Math.max(0, at - lag); i <= Math.min(nx - 1, at + lag); i++) if (slot[i] > b) { b = slot[i]; e = i; }
            score += b; if (b > 0.05) hit.push([k, e]);
          }
          if (hit.length > 1 && (!best || score > best.score)) best = { score, hit, j };
        }
        if (best?.score >= 0.25) rows.push(best);
      }
      // Vài hàng khớp nhất, cách nhau để không trùng một chỗ
      rows.sort((x, y) => y.score - x.score);
      const tries = [];
      for (const x of rows) if (tries.length < 4 && tries.every((y) => Math.abs(y.j - x.j) > 1)) tries.push(x);
      for (const best of tries) for (const side of [0, 1, -1]) { // hàng biểu tượng đều nhau nên có khi bắt lệch đúng nửa cặp
        if (side && best.score < 1.2) break;
      // Đường thẳng qua các ô tìm được cho ra tâm và tỉ lệ
      const n = best.hit.length, a = best.hit.reduce((t, x) => t + x[0], 0) / n, b = best.hit.reduce((t, x) => t + x[1], 0) / n;
      const slope = best.hit.reduce((t, x) => t + (x[0] - a) * (x[1] - b), 0) / best.hit.reduce((t, x) => t + (x[0] - a) ** 2, 0);
      const c = { at: Object.fromEntries(best.hit.map(([k, e]) => [k, x0 + e * st + side * REF.half * u])), score: best.score, cx: x0 + (b - slope * a) * st + side * REF.half * u, y: y0 + best.j * st, u: slope * st / REF.slot };
      // Chỉnh mịn ứng viên bằng mẫu rõ hơn
      const F = sums(f, 0, c.y - 40 * c.u, f.width, c.y + 40 * c.u);
      const rate = (q) => { let t = 0; for (let k = -2; k <= 2; k++) t += Math.max(0, Math.max(...[2, 3].map((n) => Math.min(...slotIcons(F, q, k, n, T).map((x) => x.best)))) - 0.55); return t; };
      // Dò riêng từng ô quanh chỗ đoán, rồi lấy đường thẳng qua hai ô nào khớp cả hàng nhất
      const pin = [];
      for (let k = -2; k <= 2; k++) for (const off of new Set([0, c.at[k] === undefined ? 0 : (c.at[k] - c.cx) / c.u - k * REF.slot])) {
        let b = { s: 0.6 };
        for (let dx = -4; dx <= 4; dx++) for (let dy = -2; dy <= 2; dy++) for (const n of [2, 3]) {
          const s = Math.min(...slotIcons(F, { cx: c.cx + (off + dx) * c.u, y: c.y + dy * c.u, u: c.u }, k, n, T).map((x) => x.best));
          if (s > b.s) b = { s, k, x: c.cx + (k * REF.slot + off + dx) * c.u, y: c.y + dy * c.u };
        }
        if (b.k !== undefined) pin.push(b);
      }
      let g = c, high = 0;
      for (const p of pin) for (const q of pin) if (q.k > p.k) {
        const u = (q.x - p.x) / (q.k - p.k) / REF.slot, t = { cx: p.x - p.k * REF.slot * u, y: (p.y + q.y) / 2, u };
        if (Math.abs(u / c.u - 1) < 0.08) { const r = rate(t); if (r > high) { high = r; g = t; } }
      }
      if (high < 0.4) continue;
      for (const [d, z] of [[1.5, 0.01], [0.7, 0.005], [0.35, 0.0025]]) for (let turn = 0; turn < 3; turn++) {
        const from = g; let moved = false;
        for (const dx of [-d, 0, d]) for (const dy of [-d, 0, d]) for (const du of [-z, 0, z]) {
          const q = { cx: from.cx + dx * from.u, y: from.y + dy * from.u, u: from.u * (1 + du) }, t = rate(q);
          if (t > high + 1e-6) { high = t; g = q; moved = true; }
        }
        if (!moved) break;
      }
      if (high > top) { top = high; win = g; }
      if (top > 1.4) break;
      }
      if (top > 1.4) break;
    }
    return win && { cx: win.cx, y: win.y, u: win.u, w: f.width, h: H, score: top };
  }
  function slotIcons(S, g, k, n, T, wide) {
    return LAY[n].map((o) => {
      const all = new Float32Array(T.icons.length).fill(-1), step = wide ? [-1.2, 0, 1.2] : [0];
      for (const dx of step) for (const dy of step) {
        const v = patch(S, g.cx + (k * REF.slot + o * REF.half + dx) * g.u, g.y + dy * g.u, REF.r * g.u, 14);
        if (v) T.icons.forEach((t, i) => { const d = dot(v, t.big); if (d > all[i]) all[i] = d; });
      }
      return { all, best: Math.max(...all) };
    });
  }

  // ---------- Chữ số ----------
  // Vùng ảnh phóng về 4 px cho mỗi px gốc, tách từng ký tự sáng
  function glyphs(f, x0, y0, x1, y1, u, level, tall) {
    const w = Math.round((x1 - x0) / u * 4), h = Math.round((y1 - y0) / u * 4), g = new Float32Array(w * h);
    let hi = 0;
    const lum = (x, y) => { const p = (Math.min(f.height - 1, Math.max(0, y)) * f.width + Math.min(f.width - 1, Math.max(0, x))) * 4; return Math.min(f.data[p], f.data[p + 1], f.data[p + 2]); }; // chữ trắng, còn nền xanh có kênh đỏ thấp
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = x0 + (x + 0.5) * u / 4 - 0.5, Y = y0 + (y + 0.5) * u / 4 - 0.5, i = Math.floor(X), j = Math.floor(Y), a = X - i, b = Y - j;
      const v = g[y * w + x] = (lum(i, j) * (1 - a) + lum(i + 1, j) * a) * (1 - b) + (lum(i, j + 1) * (1 - a) + lum(i + 1, j + 1) * a) * b;
      if (v > hi) hi = v;
    }
    if (hi < 120) return [];
    const th = hi * level, seen = new Uint8Array(w * h), out = [];
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) {
      if (seen[y * w + x] || g[y * w + x] <= th) continue;
      const st = [y * w + x]; let l = x, r = x, t = y, b = y; seen[st[0]] = 1;
      while (st.length) {
        const q = st.pop(), X = q % w, Y = q / w | 0;
        l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
        for (const [i, j] of [[X + 1, Y], [X - 1, Y], [X, Y + 1], [X, Y - 1]]) if (i >= 0 && j >= 0 && i < w && j < h && !seen[j * w + i] && g[j * w + i] > th) { seen[j * w + i] = 1; st.push(j * w + i); }
      }
      const cw = r - l + 1, ch = b - t + 1;
      if (ch < tall * 4 * 0.72 || ch > tall * 4 * 1.35) continue;
      const v = new Float32Array(216);
      for (let y2 = 0; y2 < 18; y2++) for (let x2 = 0; x2 < 12; x2++) {
        let s = 0, n = 0;
        for (let Y = t + Math.floor(y2 * ch / 18); Y < Math.max(t + Math.floor(y2 * ch / 18) + 1, t + (y2 + 1) * ch / 18); Y++) for (let X = l + Math.floor(x2 * cw / 12); X < Math.max(l + Math.floor(x2 * cw / 12) + 1, l + (x2 + 1) * cw / 12); X++) { s += g[Y * w + X]; n++; }
        v[y2 * 12 + x2] = s / n;
      }
      out.push({ x: l, ratio: cw / ch, raw: v, v: norm(v.slice()) });
    }
    return out.sort((a, b) => a.x - b.x);
  }
  function digit(q, T) {
    let b = null;
    for (const t of T.digits) { const s = dot(q.v, t.v) - 1.2 * Math.abs(q.ratio - t.ratio); if (!b || s > b.s) b = { s, ch: t.ch }; }
    return b && b.s > 0.6 ? b : null;
  }
  const areaOf = (g, [a, b, c, d]) => [g.cx + a * g.u, g.y + (b - REF.top) * g.u, g.cx + c * g.u, g.y + (d - REF.top) * g.u];
  // Chữ trong một vùng. good: mẫu hợp lệ, lấy ngưỡng sáng cho điểm cao nhất
  function text(f, area, u, tall, good, T) {
    let best = null;
    for (const level of [0.62, 0.68, 0.74, 0.8, 0.86]) {
      let s = '', score = 1;
      for (const q of glyphs(f, ...area, u, level, tall)) { const d = digit(q, T); if (!d) break; s += d.ch; score = Math.min(score, d.s); }
      if (good.test(s) && (!best || score > best.score)) best = { s, score };
    }
    return best?.s ?? null;
  }

  // ---------- Đọc một khung hình ----------
  // Trung bình các biểu tượng, nhưng không biểu tượng nào được quá lệch
  const fit = (v) => (Math.min(...v) < 0.55 ? -1 : v.reduce((a, b) => a + b, 0) / v.length);
  function read(f, g, T, pieces) {
    const S = sums(f, g.cx - 350 * g.u, g.y - 20 * g.u, g.cx + 350 * g.u, g.y + 20 * g.u);
    const index = Object.fromEntries(T.icons.map((t, i) => [t.name, i])), shop = [];
    const groups = {};
    for (const p of pieces) { const s = [...p.race, ...p.cls].map((x) => x.toLowerCase().replace(/ /g, '-')); if (s.length && s.length < 4 && p.inShop !== false && !p.hidden) (groups[s.join('+')] ||= { s, list: [] }).list.push(p); }
    for (let k = -2; k <= 2; k++) {
      const icons = { 1: slotIcons(S, g, k, 1, T, true), 2: slotIcons(S, g, k, 2, T, true), 3: slotIcons(S, g, k, 3, T, true) };
      const rank = Object.values(groups).map((q) => ({ list: q.list, s: fit(q.s.map((n, i) => icons[q.s.length][i].all[index[n]] ?? -1)) })).sort((a, b) => b.s - a.s);
      if (rank[0].s < OK) { shop.push(null); continue; }
      const c = g.cx + k * REF.slot * g.u, price = +text(f, [c - 2 * g.u, g.y + 53 * g.u, c + 14 * g.u, g.y + 73 * g.u], g.u, 10, /^[1-5]$/, T) || null;
      const list = rank[0].list, hit = price ? list.filter((p) => p.cost === price) : [], cheap = price ? list.filter((p) => p.cost === price + 1) : [];
      shop.push({ ids: (hit.length ? hit : cheap.length ? cheap : list).map((p) => p.id), price, score: rank[0].s });
    }
    const top = (k, tall, good) => text(f, areaOf(g, BOX[k]), g.u, tall, good, T);
    const pop = top('pop', 10, /^\d{1,2}\/\d{1,2}$/)?.split('/').map(Number);
    const n = (x) => (x === null ? null : +x);
    return { shop: shop.some(Boolean) ? shop : null, round: n(top('round', 12.5, /^\d{1,2}$/)), gold: n(top('gold', 14, /^\d{1,3}$/)), level: pop && pop[1] <= 16 ? pop[1] : null };
  }

  // ---------- Theo dõi thay đổi, đoán lượt mua ----------
  const sig = (r) => JSON.stringify([r.shop?.map((x) => x?.ids.join()), r.gold]);
  // state: { prev, base, wait }. Trả về [{ type: 'buy' | 'maybe', id }]. costOf(id): giá gốc.
  function track(state, r, costOf) {
    const same = state.prev === sig(r);
    state.prev = sig(r);
    if (!same || !r.shop || r.gold === null) return []; // chỉ tin khi hai lần đọc liền nhau giống nhau
    const b = state.base, key = (x) => x?.ids.join() || '';
    const done = (events = []) => { state.base = r; state.wait = 0; return events; };
    if (!b || (r.round && b.round && r.round !== b.round)) return done();
    const gone = b.shop.filter((x, i) => x && !r.shop[i]), other = r.shop.some((x, i) => x && key(x) !== key(b.shop[i])), drop = b.gold - r.gold;
    if (other) return done();
    if (gone.length && drop > 0) {
      const sum = gone.reduce((s, x) => s + (x.price || costOf(x.ids[0])), 0);
      if (drop === sum) return done(gone.map((x) => ({ type: x.ids.length === 1 ? 'buy' : 'maybe', id: x.ids[0], ids: x.ids })));
    }
    // Vàng và thẻ có thể đổi lệch nhau một nhịp nên chờ thêm rồi mới bỏ qua
    if ((gone.length || drop > 0) && ++state.wait < 5) return [];
    return done(gone.length && drop > 0 ? gone.map((x) => ({ type: 'maybe', id: x.ids[0], ids: x.ids })) : []);
  }

  // Chạy trong worker: nhận khung hình, tự nhớ vị trí shop, trả về kết quả đọc
  function serve(post) {
    let T, pieces, lock = null, miss = 0, turn = 0, hint = null;
    return (m) => {
      if (m.init) { T = load(m.init); pieces = m.pieces; hint = m.hint || null; lock = null; miss = turn = 0; return; }
      const f = m.frame, H = f.full || f.height;
      if (dark(f)) return post({ shop: null, round: null, gold: null, level: null, found: false, dark: true });
      if (lock && (lock.w !== f.width || lock.h !== H)) lock = null;
      if (!lock) { lock = unpack(hint, f.width, H) || locate(f, T, turn++); hint = null; miss = 0; }
      const r = read(f, lock || { cx: f.width / 2, y: REF.top / REF.H * H, u: H / REF.H }, T, pieces);
      miss = r.shop || r.round !== null ? 0 : miss + 1;
      if (miss > (lock?.good ? 240 : 12)) lock = null; // vị trí đã từng đọc được shop thì giữ lâu, vì lúc đánh nhau không có gì để đọc
      if (r.shop && lock) { lock.old = false; lock.good = true; }
      post({ ...r, found: !!lock && !lock.old, tries: turn, spot: lock && r.shop ? pack(lock) : null });
    };
  }

  return { REF, BOX, WIDE, load, locate, read, track, glyphs, areaOf, serve, pack, unpack, dark };
  }
  const API = { ...make(), workerSource: `const See = (${make})(); onmessage = ((run) => (e) => run(e.data))(See.serve((r) => postMessage(r)));` };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.See = API;
})(this);
