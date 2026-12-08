// DINOSPEAR service worker V09
// • every update of the site reaches the phone app by itself (new version = auto reload)
// • works with no internet: offline page, article and the offline games stay saved
// • V09 load guard: install saves only the small home shell; the big offline pack (every game) is saved
//   later, 4 files at a time, and only for people who stay (the page says 'warm' or they open a 2nd page)
const V = 'dinospear-v94home';   // v85: 🏗️ CITY STUDIO (build your 3D city by hand or from your story, walk in it, 3 slots) · v84: 🔴 DINO LIVE (camera or screen, viewers + chat) and the social zone (reels, profile, live, people) is a main button in the top bar · v83: 🎭 one hero for the 2D games (Dino, Cat, Honey badger, Lion + skins, or your drawing), the 3D town starts for guests too · v82: HUE HERO (3D + 2D, 47 bosses) · v81carve: v81: hero carved in 3D from front/side/back drawings, new monsters, hero faces where he walks · v80hero: v80: THE TEXT 3D world is the main game again + draw or colour your own hero · v79knees   // v79: jointed knees + elbows, real jump (tuck, reach, land crouch) · v78luck   // v78: luck events in every game + votes, city chats (citizens secret, officials, king, ministers) · v77near   // v77: 📡 nearby radar (profile + invite to a game), draw your avatar, draw on video, any-colour skins · v76life   // ssy: the new DINOSPEAR picture (icon, logo, link preview) · v72: zones fold behind one arrow tab under the top bar, games zone fits phones (2 cards per row) · v71: one corner arrow bar in every game (online + clips inside, scrolls with the page) · v70: one Online/Offline setting, ASER WORLD phase 8 (fishing, daily missions, pets), the guide profile · v69: graphics rebuilt — 3D V04 + 2D V03 · v68b: first-time game tutorials (ds_howto.js) · v68: load guard — lighter first visit, calmer chat polling, online demo split into rooms (v67: forgot password, my account, public/private profiles, auto edit, THE TEXT from your words; v66: SHADOW DASH V09)
const CORE = ['./', 'index.html', 'versions.html', 'offline.html', 'article.html', 'manifest.webmanifest', 'favicon.svg',
  'assets/css/style.css', 'assets/js/home.js', 'assets/js/ds_account.js', 'assets/js/events.js', 'assets/js/translate.js', 'assets/js/pets.js', 'assets/js/game_admin.js', 'assets/js/only_chat.js', 'assets/js/changes.js', 'assets/js/ss_online.js', 'assets/js/aw_social.js', 'changes.json', 'assets/js/helper_kb.js', 'assets/vendor/supabase-2.45.4.js', 'assets/js/viewdist.js', 'games/models/dog.glb', 'games/models/cat.glb', 'games/models/dinopet.glb', 'assets/js/icons.js', 'assets/js/upd_cine.js', 'assets/js/ds_auth.js', 'assets/js/config.js', 'key.js',
  'assets/img/logo_v02.svg', 'assets/img/dino_v03.svg', 'assets/img/dinospear.svg', 'assets/img/icon-192.png', 'assets/img/icon-512.png', 'assets/img/ssy_128.png', 'assets/js/ds_bosses.js', 'assets/js/ds_bossq.js', 'assets/js/intro912.js', 'assets/js/lock912.js', 'assets/js/guard.js', 'assets/js/ds_nearby.js', 'assets/js/ds_draw.js', 'assets/js/ds_char2d.js', 'assets/js/ds_anim.js', 'assets/js/ds_timer.js', 'assets/js/ds_ideas.js', 'assets/js/ds_anim3d.js', 'assets/js/ds_luck.js', 'app/citychat.js', 'games/rush3d.html', 'games/ayyubid.html', 'games/could.html', 'town/life.js', 'assets/js/mark912.js', 'assets/js/coder912.js', 'assets/js/ds_cover.js', 'assets/js/ds_medals.js', 'games/boss/index.html', 'games/boss/boss.js', 'assets/img/favicon-64.png', 'assets/img/apple-touch-icon.png',
  'demo/index.html', 'games/engine.js', 'games/tt_world.js', 'games/tt_monsters.js', 'games/tt_hero3d.js', 'games/chars.html', 'games/colors.html', 'games/hue2d.js', 'games/models/knife.glb', 'games/models/pistol.glb', 'games/models/shotgun.glb', 'games/models/sniper.glb', 'games/models/bat.glb', 'games/models/slipper.glb', 'games/models/lantern.glb', 'games/models/boat.glb', 'games/models/cactus.glb', 'games/models/car.glb', 'games/models/chest.glb', 'games/models/coin.glb', 'games/models/crystal.glb', 'games/models/dragon.glb', 'games/models/ghost.glb', 'games/models/house.glb', 'games/models/mushroom.glb', 'games/models/palm.glb', 'games/models/portal.glb', 'games/models/robot.glb', 'games/models/rocket.glb', 'games/models/snowman.glb', 'games/models/star.glb', 'games/models/sword.glb', 'games/models/tower.glb', 'games/ui.css', 'games/killer.html', 'games/hide.html', 'games/moto.html', 'games/mm.html', 'games/models/person.glb', 'games/models/key.glb', 'games/models/creature.glb', 'games/models/tree.glb', 'games/models/rock.glb', 'games/models/bush.glb', 'games/models/bike.glb', 'games/models/sofa.glb', 'games/models/table.glb', 'games/models/shelf.glb', 'games/models/bed.glb', 'games/models/wardrobe.glb', 'games/models/crate.glb', 'games/models/lamp.glb', 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/environments/RoomEnvironment.js', 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/loaders/GLTFLoader.js', 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/utils/BufferGeometryUtils.js', 'games/text.html', 'games/tt_wizard.js', 'games/versus.html', 'games/versus2.html', 'assets/js/prof_board_V01.js', 'assets/js/prof_style_V01.js', 'assets/js/season.js', 'assets/js/upd_cine.js', 'games/dash.html', 'games/zombie.html', 'games/aserworld.html', 'games/aw_eco.js', 'games/aw_fight.js', 'games/aw_dungeon.js', 'games/aw_ride.js', 'games/aw_bank.js', 'games/aw_home.js', 'assets/js/rotate.js', 'assets/js/ds_howto.js', 'games/aw_life.js', 'assets/js/ds_playmode.js', 'app/guide.html',
  'forgotten/index.html', 'forgotten/f3d.js', 'forgotten/fg.css', 'forgotten/silent_slipper_hd.html', 'forgotten/zombie_mars_3d.html', 'forgotten/zombie_lab_3d.html', 'forgotten/shadow_dash_3d.html', 'forgotten/motor_bike_3d.html', 'forgotten/killer_classic_3d.html',
  // V64: every game (2D + 3D, arcade, boards, duel, versus, forgotten) and its scripts are saved for offline play
  'games/arcade3d.html', 'games/dash3d.html', 'games/duel.html', 'games/duel3d.html', 'games/duo.html', 'games/versus3d.html', 'games/ds_gfx3d.js', 'games/g3d_kit.js', 'games/tt_design.js', 'games/tt_modes.js', 'games/tt_dna.js', 'games/arcade/arcade.js', 'games/arcade/balloon.html', 'games/arcade/darbuka.html', 'games/arcade/falafel.html', 'games/arcade/goat.html', 'games/arcade/hook.html', 'games/arcade/hop3d.html', 'games/arcade/index.html', 'games/arcade/postman.html', 'games/arcade/slipper.html', 'games/arcade/spear.html', 'games/arcade/tug.html', 'games/boards/games1.js', 'games/boards/games2.js', 'games/boards/games3.js', 'games/boards/games4.js', 'games/boards/index.html', 'games/boards/online.js', 'app/city.html', 'app/helper.html', 'app/ideas.html', 'app/profile.html', 'app/stick.html', 'assets/js/app.js', 'assets/js/boards_btn.js', 'assets/js/city.js', 'assets/js/clip_cap.js', 'assets/js/clips_db.js', 'assets/js/ds_fx2d.js', 'assets/js/ds_keys.js', 'assets/js/ds_mode.js', 'assets/js/ds_moments.js', 'assets/js/ds_net.js', 'assets/js/hub_V02.js', 'assets/js/hub_V03.js', 'assets/js/hub_V04.js', 'assets/js/hub_V05.js', 'assets/js/hub_V06.js', 'assets/js/movie912.js', 'assets/js/ds_drop.js', 'games/chess/index.html', 'games/chess/chess.js', 'games/chess/ui.js', 'games/chess/view3d.js', 'assets/js/ideas_tabs_V01.js', 'assets/js/touch_layout.js', 'assets/js/views.js', 'assets/css/hub_V02.css', 'assets/css/hub_V03.css', 'assets/css/hub_V04.css', 'assets/css/hub_V05.css', 'assets/css/hub_V06.css', 'town/index.html', 'town/studio.html',
  'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/postprocessing/EffectComposer.js', 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/postprocessing/RenderPass.js', 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/postprocessing/UnrealBloomPass.js', 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/postprocessing/OutputPass.js',
  'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js'];
['00_dragon','01_rocket','02_lightning','03_ice','04_shadow','05_gravity','06_slipper','07_mammoth','08_trex','09_magma','10_light','11_quake','12_buddha','13_phoenix','14_leopard','15_spider','16_string','17_venom','18_sound','19_sand','20_barrier','21_spirit','22_bomb','23_spike','24_rubber','25_portal','26_kitsune','27_black_hole','28_creation','29_wind','30_time','31_magnet','32_water','33_dough','34_gas','35_meme','36_star','37_pyramids','38_glitch'].forEach(f => CORE.push('assets/img/fruits/' + f + '.png'));
const CDN = ['cdn.jsdelivr.net', 'unpkg.com', 'esm.sh', 'fonts.googleapis.com', 'fonts.gstatic.com'];

const SHELL = CORE.filter(u => !/^(https:|games\/|forgotten\/|demo\/|town\/|app\/|assets\/img\/fruits\/)/.test(u));
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))));
});
let warming = null, navs = 0;
function warm() {   // the rest of CORE, 4 files at a time, skipping what is already saved
  if (warming) return warming;
  warming = caches.open(V).then(async c => {
    const todo = [];
    for (const u of CORE) if (!(await c.match(u))) todo.push(u);
    for (let i = 0; i < todo.length; i += 4)
      await Promise.all(todo.slice(i, i + 4).map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
  }).catch(() => { warming = null; });
  return warming;
}
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x.indexOf('dsver-') !== 0).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); if (e.data === 'warm') e.waitUntil(warm()); });

function save(req, res) { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(req, cp)); } return res; }
function timeout(ms) { return new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms)); }

self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const same = u.origin === location.origin, cdn = CDN.includes(u.hostname);
  if (!same && !cdn) return;
  if (same && u.pathname.endsWith('/version.json')) return;     // update check always asks the internet                                   // Supabase and other sites: never cached
  if (cdn) { e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => save(r, res)))); return; }   // libraries never change
  if (r.mode === 'navigate') {
    if (++navs === 2) e.waitUntil(warm());   // opened a 2nd page = staying, so save the offline pack
    e.respondWith(Promise.race([fetch(r, { cache: 'no-store' }), timeout(6000)]).then(res => save(r, res))
      .catch(() => caches.match(r, { ignoreSearch: true }).then(hit => hit || caches.match('offline.html'))));
    return;
  }
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => save(r, res)).catch(() => caches.match(r, { ignoreSearch: true })));
});
