// Load test on the real 3D game: opens DINOSPEAR CITY in a browser as a normal
// player, then fills the same server with bot players step by step
// (0 → 10 → 20 → 40 → 60) and records what that player sees, with the frame
// rate and memory at each step.
//
//   python3 -m http.server 8765        (from the repo root, serves the site)
//   node relay.js                      (local test server)
//   node town3d.js                     -> reports/town3d_<date>.json/.md + video in reports/
//
// Options: --steps=0,10,20,40,60 --hold=12 (seconds per step) --site=http://localhost:8765
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { startTownBots } = require('./town_bots');

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? 'true']; }));
const SITE = args.site || 'http://localhost:8765';
const STEPS = (args.steps || '0,10,20,40,60').split(',').map(Number);
const HOLD = +args.hold || 12;
const OUT = path.join(__dirname, 'reports');
const THREE = args.three || null; // folder of the three@0.169.0 npm package, when the CDN is not reachable
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: OUT, size: { width: 1280, height: 720 } } });
  await ctx.addInitScript({ path: path.join(__dirname, 'supabase_shim.js') });
  // Frame counter inside the game page.
  await ctx.addInitScript(() => {
    window.__fps = { frames: 0 };
    const loop = () => { window.__fps.frames++; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  });
  if (THREE) {
    await ctx.route('https://cdn.jsdelivr.net/npm/three@0.169.0/**', (route) => {
      const rel = route.request().url().split('three@0.169.0/')[1].split('?')[0];
      const f = path.join(THREE, rel);
      if (fs.existsSync(f)) route.fulfill({ path: f, contentType: 'text/javascript' }); else route.abort();
    });
    await ctx.route('https://cdn.jsdelivr.net/gh/**', (route) => {
      // cdn.jsdelivr.net/gh/<user>/<repo>@<ver>/<path>  ->  raw.githubusercontent.com/<user>/<repo>/<ver>/<path>
      const m = route.request().url().match(/\/gh\/([^/]+)\/([^@]+)@([^/]+)\/(.+)$/);
      if (!m) return route.abort();
      route.continue({ url: `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}/${m[4]}` }).catch(() => route.abort());
    });
  }
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  await page.goto(SITE + '/town/', { waitUntil: 'load' });
  await sleep(12000);
  // Walk forward a little so the town sends our position (the bots gather around it).
  await page.keyboard.down('w'); await sleep(800); await page.keyboard.up('w');

  const bots = startTownBots({});
  const results = [];
  for (const n of STEPS) {
    if (n > bots.count()) bots.add(n - bots.count());
    await sleep(3000); // let them arrive
    const f0 = await page.evaluate(() => window.__fps.frames), t0 = Date.now();
    await sleep(HOLD * 1000);
    const f1 = await page.evaluate(() => window.__fps.frames), secs = (Date.now() - t0) / 1000;
    const info = await page.evaluate(() => ({
      mem: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null,
      seenOnServer: (document.body.innerText.match(/\d+\s*\/\s*20/) || [''])[0],
    }));
    const row = { bots: n, fps: +((f1 - f0) / secs).toFixed(1), memMB: info.mem, serverBadge: info.seenOnServer };
    results.push(row);
    console.log(`  ${n} bots -> ${row.fps} fps, ${row.memMB} MB`);
    await page.screenshot({ path: path.join(OUT, `town3d_${n}bots.jpg`), type: 'jpeg', quality: 80 });
  }
  bots.stop();
  await sleep(1500);
  const video = page.video();
  await ctx.close();
  await browser.close();
  const date = new Date().toISOString().replace(/[:.]/g, '-');
  const vpath = path.join(OUT, `town3d_${date}.webm`);
  try { fs.renameSync(await video.path(), vpath); } catch (e) {}
  const base0 = results[0] ? results[0].fps : 0;
  const r = { date, site: SITE, steps: results, pageErrors: [...new Set(errors)].slice(0, 20), video: path.basename(vpath),
    note: 'Frame rate here is from a software renderer in a test machine (no GPU). Compare steps with each other, not with a real phone.' };
  fs.writeFileSync(path.join(OUT, `town3d_${date}.json`), JSON.stringify(r, null, 2));
  fs.writeFileSync(path.join(OUT, `town3d_${date}.md`), [
    '# 3D town load test', '', '| Bots on the server | Frame rate | vs. empty | Memory |', '|---|---|---|---|',
    ...results.map((x) => `| ${x.bots} | ${x.fps} fps | ${base0 ? Math.round(100 * x.fps / base0) : '-'}% | ${x.memMB ?? '-'} MB |`),
    '', `Page errors: ${r.pageErrors.length ? r.pageErrors.join(' / ') : 'none'}`, '', r.note,
  ].join('\n'));
  console.log(JSON.stringify(r, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
