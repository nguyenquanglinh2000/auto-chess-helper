// Lưu và trả đội hình theo mã riêng. Kho: Upstash Redis, biến môi trường do Vercel gắn khi nối kho với project.
import { createHash } from 'node:crypto';

const MAX = 200_000; // byte
const KEEP = 400 * 86400; // giây, tính lại mỗi lần đọc hoặc ghi
const PER_MINUTE = 60;
const CODE = /^[0-9A-HJKMNP-TV-Z]{16}$/;
// Chỉ ghi khi bản trên kho vẫn là bản máy này đã đọc, để hai máy không ghi đè nhau.
const WRITE = "local v=redis.call('HGET',KEYS[1],'v') or '0' if v~=ARGV[1] then return -1 end local n=tonumber(v)+1 redis.call('HSET',KEYS[1],'v',tostring(n),'d',ARGV[2]) redis.call('EXPIRE',KEYS[1],ARGV[3]) return n";
const COUNT = "local n=redis.call('INCR',KEYS[1]) if n==1 then redis.call('EXPIRE',KEYS[1],60) end return n";

const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const hash = (s) => createHash('sha256').update(s).digest('hex');

async function redis(...cmd) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL, token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw Object.assign(new Error('no store'), { status: 503 });
  const r = await fetch(url, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(cmd) });
  const x = await r.json();
  if (!r.ok || x.error) throw new Error('store error');
  return x.result;
}

// Kho chỉ giữ dấu băm của mã, không giữ mã.
async function open(request) {
  const code = request.headers.get('x-sync-code') || '';
  if (!CODE.test(code)) throw Object.assign(new Error('bad code'), { status: 400 });
  const who = hash(request.headers.get('x-real-ip') || 'unknown').slice(0, 24);
  if (await redis('EVAL', COUNT, 1, `ach:ip:${who}`) > PER_MINUTE) throw Object.assign(new Error('too many'), { status: 429 });
  return `ach:doc:${hash(code)}`;
}
const guard = (fn) => async (request) => {
  try { return await fn(request); } catch (e) { return reply(e.status || 502, { error: e.status ? e.message : 'store error' }); }
};

export const GET = guard(async (request) => {
  const key = await open(request), [v, d] = await redis('HMGET', key, 'v', 'd');
  if (!v) return reply(200, { ver: 0, data: null });
  await redis('EXPIRE', key, KEEP);
  return reply(200, { ver: +v, data: JSON.parse(d) });
});

export const POST = guard(async (request) => {
  const key = await open(request), text = await request.text();
  if (Buffer.byteLength(text) > MAX) return reply(413, { error: 'too big' });
  let x;
  try { x = JSON.parse(text); } catch { return reply(400, { error: 'bad json' }); }
  if (!Number.isInteger(x?.ver) || x.ver < 0 || !Array.isArray(x.data?.comps) || !x.data.comps.length) return reply(400, { error: 'bad data' });
  const ver = await redis('EVAL', WRITE, 1, key, String(x.ver), JSON.stringify({ comps: x.data.comps, db: x.data.db ?? null }), KEEP);
  return ver < 0 ? reply(409, { error: 'changed' }) : reply(200, { ver });
});
