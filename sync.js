// Gộp đội hình giữa các máy: so bản máy này và bản trên server với bản chung lần trước.
(function (root) {
  const LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => LETTERS[b % 32]).join('');
  const showCode = (c) => c.match(/.{4}/g).join('-');
  // Người dùng gõ tay: bỏ dấu cách, gạch; chữ dễ nhầm đổi về số
  const readCode = (s) => { const c = String(s).toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); return c.length === 16 && [...c].every((x) => LETTERS.includes(x)) ? c : null; };

  // Chuỗi so sánh: thứ tự khóa cố định, bỏ phần trống
  const blank = (v) => v === undefined || v === null || v === '' || (typeof v === 'object' && !Object.keys(v).length);
  function sig(x) {
    if (Array.isArray(x)) return `[${x.map(sig).join()}]`;
    if (x && typeof x === 'object') return `{${Object.keys(x).filter((k) => !blank(x[k])).sort().map((k) => `${JSON.stringify(k)}:${sig(x[k])}`).join()}}`;
    return JSON.stringify(x ?? null);
  }
  const snap = (comps) => Object.fromEntries(comps.map((c) => [c.id, sig(c)]));

  // base: { id: chuỗi so sánh } của lần đồng bộ trước. samples: đội hình mẫu, dùng làm bản chung khi chưa từng đồng bộ.
  // Cả hai máy cùng sửa một đội: giữ cả hai, bản của máy này thành đội riêng.
  function merge(base, local, remote, samples = []) {
    const old = { ...snap(samples), ...base }, there = new Map(remote.map((c) => [c.id, c])), here = new Map(local.map((c) => [c.id, c])), copies = [], out = [];
    for (const id of new Set([...remote.map((c) => c.id), ...local.map((c) => c.id)])) {
      const l = here.get(id), r = there.get(id), b = old[id], ls = l && sig(l), rs = r && sig(r);
      if (ls === rs || ls === b) { if (r) out.push(r); continue; }
      if (rs === b) { if (l) out.push(l); continue; }
      if (!l || !r) { out.push(l || r); continue; } // một bên xóa, một bên sửa: giữ bản sửa
      out.push(r);
      const twin = { ...l, id: `${id}-${hash(ls)}`, name: `${l.name} (bản khác)`.slice(0, 40) };
      if (!there.has(twin.id) && !here.has(twin.id)) { out.push(twin); copies.push(twin.id); }
    }
    return { comps: out, copies };
  }
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };

  const API = { newCode, showCode, readCode, sig, snap, merge };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Sync = API;
})(this);
