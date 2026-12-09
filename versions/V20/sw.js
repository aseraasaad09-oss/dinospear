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
function future(){try{localStorage.removeItem('ds_pin');localStorage.removeItem('ds_pin_at')}catch(e){}location.href=home+'?latest=1'}
function go(){var S='position:fixed;z-index:2147483647;font-family:system-ui,Tahoma,sans-serif;';
var b=document.createElement('div');b.id='dsVerBar';b.dir='rtl';
b.style.cssText=S+'top:max(6px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:6px;align-items:center;background:rgba(15,23,42,.92);color:#fff;border:1px solid #f59e0b;border-radius:999px;padding:4px 6px 4px 12px;font-weight:700;font-size:12px;box-shadow:0 6px 20px rgba(0,0,0,.35)';
var t=document.createElement('span');t.textContent='🕘 '+v;t.title='نسخة قديمة / old version';
function btn(txt,fn,bg,fg){var x=document.createElement('button');x.type='button';x.textContent=txt;x.style.cssText='white-space:nowrap;border:0;border-radius:999px;padding:5px 10px;font:800 12px system-ui,Tahoma,sans-serif;cursor:pointer;background:'+(bg||'#22c55e')+';color:'+(fg||'#04210f');x.onclick=fn;return x}
var a=btn('🚀 ارجع للمستقبل',future);
var h=btn('✕',function(){b.style.display='none'},'transparent','#94a3b8');h.title='صغّر / hide';
b.append(t,a,h);document.body.appendChild(b);
// the ⚙ button never goes away, even when the bar is hidden: old versions can't trap you
var g=document.createElement('button');g.id='dsVerGear';g.type='button';g.textContent='⚙️';g.title='إعدادات النسخة القديمة / old-version settings';g.setAttribute('aria-label','إعدادات النسخة القديمة');
g.style.cssText=S+'bottom:max(14px,calc(env(safe-area-inset-bottom) + 10px));left:max(12px,env(safe-area-inset-left));width:48px;height:48px;border-radius:50%;border:2px solid #f59e0b;background:rgba(15,23,42,.92);color:#fff;font-size:22px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.4)';
var p=document.createElement('div');p.dir='rtl';p.hidden=true;
p.style.cssText=S+'inset:0;background:rgba(2,6,23,.72);display:flex;align-items:center;justify-content:center;padding:16px';
p.innerHTML='<div style="width:min(360px,100%);background:#0f172a;color:#fff;border:1px solid #f59e0b;border-radius:22px;padding:18px;display:grid;gap:10px;text-align:center"><div style="font-size:42px">🕘</div><b style="font-size:18px"></b><div style="opacity:.75;font-size:13px;line-height:1.6">انت بتلعب نسخة قديمة. دوس تحت عشان ترجع لآخر تحديث.<br>You are on an old version.</div></div>';
var card=p.firstChild;card.children[1].textContent='نسخة '+v+' · Version '+v;
function big(txt,fn,bg,fg){var x=btn(txt,fn,bg,fg);x.style.padding='14px';x.style.fontSize='16px';x.style.borderRadius='16px';x.style.width='100%';return x}
card.append(big('🚀 ارجع للمستقبل · Back to the future',future),big('📜 كل النسخ · All versions',function(){location.href=home+'versions.html'},'#334155','#fff'),big('اقفل · Close',function(){p.hidden=true},'transparent','#94a3b8'));
p.onclick=function(e){if(e.target===p)p.hidden=true};
g.onclick=function(){p.hidden=false;p.style.display='flex'};
var hide=function(){if(p.hidden)p.style.display='none'};new MutationObserver(hide).observe(p,{attributes:true});hide();
document.body.append(g,p)}
if(document.body)go();else addEventListener('DOMContentLoaded',go)})();<\/script>`;

function serve(name, path, isNav) {
  const url = STORE + name;
  const got = caches.open(BLOBS).then(c => c.match(url).then(hit => hit || fetch(url).then(r => { if (r.ok) c.put(url, r.clone()); return r; })));
  return got.then(r => {
    if (!r.ok) return r;
    const ext = (path.match(/\.[^./]+$/) || ['.bin'])[0].toLowerCase();
    const headers = { 'content-type': TYPES[ext] || 'application/octet-stream', 'cache-control': 'no-cache' };
    if (ext !== '.html' || !isNav) return r.blob().then(b => new Response(b, { headers }));
    return r.text().then(t => t.replace(/location\.replace\("versions\/"\+p\+"\/"\)/g, '0')).then(t => new Response(/<\/body>/i.test(t) ? t.replace(/<\/body>(?![\s\S]*<\/body>)/i, BAR + '</body>') : t + BAR, { headers }));
  });
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(BASE)) return;   // other sites, Supabase, CDNs: untouched
  let path = decodeURIComponent(new URL(r.url).pathname.slice(new URL(BASE).pathname.length));
  if (path === 'sw.js') return;
  path = path.replace(/^(versions\/V\d+\/)+/, '');                // an old page that sent itself to versions/Vx/ again → same file
  if (path === '' || path.endsWith('/')) path += 'index.html';
  const isNav = r.mode === 'navigate' || r.destination === 'iframe';
  e.respondWith(loadMap().then(m => {
    const name = m[path] || (!/\.[^./]+$/.test(path) && m[path + '/index.html']) || (!/\.[^./]+$/.test(path) && m[path + '.html']);
    if (!name) return isNav ? new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1020;color:#fff;font-family:system-ui,Tahoma"><p>مش موجودة في ' + VER + ' · Not in ' + VER + '</p>' + BAR + '</body>', { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } })
      : new Response('Not in ' + VER + ': ' + path, { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    return serve(name, m[path] ? path : path + '.html', isNav);
  }).catch(() => new Response('offline', { status: 503 })));
});
