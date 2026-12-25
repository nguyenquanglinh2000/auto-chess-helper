// Giữ app trên máy để mở được khi mất mạng.
// Trang và code: lấy bản mới trên mạng trước, mất mạng mới dùng bản đã lưu. Ảnh và font: dùng bản đã lưu. Đổi ảnh cũ thì tăng số ở PICS.
const CODE = 'ach-code', PICS = 'ach-pics-1';
const FILES = ['./', 'style.css', 'data.js', 'calc.js', 'items.js', 'plan.js', 'see-data.js', 'see.js', 'sync.js', 'app.js', 'manifest.webmanifest', 'icons/192.png'];
const ART = 'abyssal-guard abyssalcrawler ancient-dominator argali-knight avenge-knight berserker bobo brewmaster cannon-granny carnation-elf cave-prodigy dark-lord dark-mage dark-spirit deep-voice defector desperate-doctor devastator doom-arbiter dragon-knight duke-janus dwarf-sniper eclipse-of-darkness egersis-ranger ember-blade empress-light evernight-watcher evil-knight fallen-witcher fel-titan fire-spirit flame-wizard fortune-teller frost-knight frostblaze-dragon gem-artisan ghost-kid god-of-thunder god-of-war goddess-of-light goddess-of-war grand-herald grimtouch hawk heaven-bomber helicopter hell-knight isolde jade-army khan lava-shaman light-blade light-dragon light-spirit lord-of-sand mist-phantom-king mountain-chief nightmare ogre-mage omen-of-disaster penitent-bishop phantom-queen pirate-captain poisonous-worm primeval-whisper qin-xuan razorclaw redaxe-chief redfox-swordsman resentful-murk ripper rogue-guard ronin sacred-lancer sand-queen shadow-devil shadowcrawler shining-archer shining-assassin siren skull-hunter sky-breaker soul-blade soul-devourer soul-reaper soul-taker space-walker spider-queen stone-spirit storm-shaman strange-egg sun-chaser-samurai sun-chaser-shaman swordman taboo-witcher the-exile the-scryer the-source thorn-predator thunder-sage thunder-spirit tortola-elder tsunami-stalker tusk-champion umbra underworld-enforcer unicorn unknown-horror venom venomancer warpwood-sage water-spirit werewolf wind-ranger winter-chiropteran wisper-seer yin-strategist'.split(' ');
const ITEM = 'abyss-orb antique-sword apostle-crystal arcane-chain arcane-pendant aziz-gaze battle-horn bloody-skull bone-chain book-dead chalice clover counter-charm crimson-ripper critical-sword crystal-axe demon-glove dragon-horn dwarf-oath erosion-blade eternity exorcism-armor fire-will gale-staff glint-ring greed-gauntlet guard-shield immortal judge-scepter kira-mark leather-armor legend-armor life-crystal light-orb magic-cloak magic-crystal magic-mirror magic-ring magic-rod magus-staff mana-crystal mania mercy-pendant mighty-ring mirror-shield morning-star mother-egg penguin-scythe prism purify-orb rage-axe refresh-orb rest-crystal reversal-proof reversed-fate ruyi sacrifice-wand shadow-blade shining-crown sigma-hammer silver-armor spirit-amulet steel-shield sun-drum thor-hammer thunder-hammer tower-shield turbo twin-fangs undead-pact vampire-mask warlord-blade winter-embrace wise-hat wooden-club wraith-crystal'.split(' ');
const SYN = 'ancestor armed-stance assassin beast cave civet demon divinity dragon druid dwarf feathered glacier goblin half-orc horn human hunter insectoid kira knight mage marine martial-artist mech night-demon pandaman priest primordial shaman spirits undead warlock warrior watcher witcher wizard'.split(' ');
const WAIT = 4000; // ms, mạng quá chậm thì mở bản đã lưu

self.addEventListener('install', (e) => e.waitUntil((async () => {
  await (await caches.open(CODE)).addAll(FILES.map((f) => new Request(f, { cache: 'no-cache' })));
  const pics = await caches.open(PICS);
  // Thiếu vài ảnh vẫn cài được, ảnh đó sẽ được lưu khi hiện lên
  await Promise.allSettled([...ART.map((n) => `art/${n}.webp`), ...SYN.map((n) => `art/syn/${n}.webp`), ...ITEM.map((n) => `art/item/${n}.webp`)].map(async (u) => (await pics.match(u)) || pics.add(u)));
  await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('ach-') && k !== CODE && k !== PICS) await caches.delete(k);
  await self.clients.claim();
})()));

let saved = false; // lần mở này đang dùng bản đã lưu: mọi file code cùng lấy bản đã lưu để không lẫn phiên bản
async function code(req) {
  const c = await caches.open(CODE), nav = req.mode === 'navigate', key = nav ? './' : req, old = await c.match(key, { ignoreSearch: true });
  if (nav) saved = false;
  if (saved && old) return old;
  const net = fetch(nav ? req.url : req, { cache: 'no-cache' }).then(async (r) => { if (r.ok) await c.put(key, r.clone()); return r; });
  if (!old) return net;
  try { return await (nav ? Promise.race([net, new Promise((_, no) => setTimeout(no, WAIT))]) : net); } catch { net.catch(() => {}); saved = true; return old; }
}
async function pic(req) {
  const c = await caches.open(PICS), old = await c.match(req);
  if (old) return old;
  const r = await fetch(req);
  if (r.ok || r.type === 'opaque') await c.put(req, r.clone());
  return r;
}
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), here = u.origin === location.origin, root = new URL('./', location).pathname;
  if (e.request.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname) || (here && u.pathname.startsWith(`${root}art/`))) return e.respondWith(pic(e.request));
  const name = u.pathname.slice(root.length);
  if (here && (name === '' || name === 'index.html' || FILES.includes(name))) e.respondWith(code(e.request)); // api/ luôn đi thẳng ra mạng
});
