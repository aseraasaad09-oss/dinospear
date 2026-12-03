// DINOSPEAR — old-version player (V01). Lives at versions/<V>/sw.js and plays that update:
// every path of the version is looked up in files.json and served from the shared store versions/b/.
const BASE = new URL('./', self.location).href;               // …/versions/V55/
const VER = BASE.replace(/\/$/, '').split('/').pop();          // V55
const STORE = new URL('../b/', BASE).href;                     // …/versions/b/
const HOME = new URL('../../', BASE).href;                     // the site (latest version)
const BLOBS = 'dsver-blobs';                                   // files never change (named by content) → kept for offline
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.md': 'text/plain; charset=utf-8', '.wasm': 'application/wasm' };
let MAP = null;

function loadMap() {
  if (MAP) return MAP;
  MAP = fetch(BASE + 'files.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw 0; const cp = r.clone(); caches.open('dsver-' + VER).then(c => c.put(BASE + 'files.json', cp)); return r.json(); })
    .catch(() => caches.match(BASE + 'files.json').then(r => r ? r.json() : {}));
  return MAP;
}

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(loadMap()); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// a small bar on every page of the old version: which version + back to the latest
const BAR = `<script>(function(){try{sessionStorage.removeItem('dsver_try')}catch(e){}if(window.top!==window||document.getElementById('dsVerBar'))return;
var v=${JSON.stringify(VER)},home=${JSON.stringify(HOME)};
function go(){var b=document.createElement('div');b.id='dsVerBar';b.dir='rtl';
b.style.cssText='position:fixed;top:max(6px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:2147483647;display:flex;gap:6px;align-items:center;background:rgba(15,23,42,.92);color:#fff;border:1px solid #f59e0b;border-radius:999px;padding:4px 6px 4px 12px;font:700 12px system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35)';
var t=document.createElement('span');t.textContent='🕘 '+v;t.title='نسخة قديمة / old version';
function btn(txt,fn){var x=document.createElement('button');x.type='button';x.textContent=txt;x.style.cssText='border:0;border-radius:999px;padding:5px 10px;font:800 12px system-ui;cursor:pointer;background:#22c55e;color:#04210f';x.onclick=fn;return x}
var a=btn('⬆ آخر تحديث',function(){try{localStorage.removeItem('ds_pin')}catch(e){}location.href=home+'?latest=1'});
var l=btn('📜',function(){location.href=home+'versions.html'});l.style.background='#334155';l.style.color='#fff';l.title='كل النسخ / all versions';
var h=btn('✕',function(){b.remove()});h.style.background='transparent';h.style.color='#94a3b8';
b.append(t,a,l,h);document.body.appendChild(b)}
if(document.body)go();else addEventListener('DOMContentLoaded',go)})();<\/script>`;

function serve(name, path, isNav) {
  const url = STORE + name;
  const got = caches.open(BLOBS).then(c => c.match(url).then(hit => hit || fetch(url).then(r => { if (r.ok) c.put(url, r.clone()); return r; })));
  return got.then(r => {
    if (!r.ok) return r;
    const ext = (path.match(/\.[^./]+$/) || ['.bin'])[0].toLowerCase();
    const headers = { 'content-type': TYPES[ext] || 'application/octet-stream', 'cache-control': 'no-cache' };
    if (ext !== '.html' || !isNav) return r.blob().then(b => new Response(b, { headers }));
    return r.text().then(t => new Response(/<\/body>/i.test(t) ? t.replace(/<\/body>(?![\s\S]*<\/body>)/i, BAR + '</body>') : t + BAR, { headers }));
  });
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(BASE)) return;   // other sites, Supabase, CDNs: untouched
  let path = decodeURIComponent(new URL(r.url).pathname.slice(new URL(BASE).pathname.length));
  if (path === 'sw.js') return;
  if (path === '' || path.endsWith('/')) path += 'index.html';
  const isNav = r.mode === 'navigate' || r.destination === 'iframe';
  e.respondWith(loadMap().then(m => {
    const name = m[path] || (!/\.[^./]+$/.test(path) && m[path + '/index.html']) || (!/\.[^./]+$/.test(path) && m[path + '.html']);
    if (!name) return new Response('Not in ' + VER + ': ' + path, { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    return serve(name, m[path] ? path : path + '.html', isNav);
  }).catch(() => new Response('offline', { status: 503 })));
});
