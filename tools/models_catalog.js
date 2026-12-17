// MODELS CATALOG V01 (17/12, plan 2.1): lists every 3D model (.glb) in the site with what made it, its size,
// meshes, animations and triangles, and writes MODELS.md. Run: node tools/models_catalog.js
// It reads only the glb header (no browser, no extra packages), so it runs anywhere Node runs.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SKIP = new Set(['versions', 'src_live', 'node_modules', '.git', 'tools']);
function walk(d, out) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    if (SKIP.has(f.name)) continue;
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p, out); else if (/\.glb$/i.test(f.name)) out.push(p);
  }
  return out;
}
function info(file) {
  const b = fs.readFileSync(file);
  if (b.readUInt32LE(0) !== 0x46546c67) return { bad: 'not a glb' };
  const len = b.readUInt32LE(12), type = b.readUInt32LE(16);
  if (type !== 0x4e4f534a) return { bad: 'no JSON chunk' };
  const j = JSON.parse(b.slice(20, 20 + len).toString('utf8'));
  let tris = 0;
  for (const m of j.meshes || []) for (const p of m.primitives || []) {
    const a = j.accessors && j.accessors[p.indices != null ? p.indices : p.attributes && p.attributes.POSITION];
    if (a) tris += Math.floor(a.count / 3);
  }
  const gen = (j.asset && j.asset.generator) || '?';
  const maker = /blender/i.test(gen) ? 'Blender' : /three/i.test(gen) ? 'three.js' : /sketchfab|polygon|kenney|quaternius/i.test(gen) ? gen : gen;
  return { kb: Math.round(b.length / 1024), maker, meshes: (j.meshes || []).length, anims: (j.animations || []).map(a => a.name || '?'), skins: (j.skins || []).length, tris };
}
const files = walk(ROOT, []).sort(), groups = {};
for (const f of files) { const rel = path.relative(ROOT, f).split(path.sep).join('/'), dir = rel.replace(/\/[^/]+$/, ''); (groups[dir] = groups[dir] || []).push([rel, info(f)]); }
let md = '# DINOSPEAR 3D models\n\nMade by `node tools/models_catalog.js`. The "Made with" column comes from the header inside each file.\n\n';
const tot = { n: 0, kb: 0, anim: 0, bad: 0 }, makers = {};
for (const dir of Object.keys(groups).sort()) {
  md += '## ' + dir + ' (' + groups[dir].length + ')\n\n| Model | Made with | KB | Meshes | Triangles | Rig | Animations |\n|---|---|---|---|---|---|---|\n';
  for (const [rel, i] of groups[dir]) {
    tot.n++;
    if (i.bad) { tot.bad++; md += '| ' + rel.split('/').pop() + ' | ⚠ ' + i.bad + ' | | | | | |\n'; continue; }
    tot.kb += i.kb; if (i.anims.length) tot.anim++; makers[i.maker] = (makers[i.maker] || 0) + 1;
    md += '| ' + rel.split('/').pop() + ' | ' + i.maker + ' | ' + i.kb + ' | ' + i.meshes + ' | ' + i.tris + ' | ' + (i.skins ? 'yes' : '') + ' | ' + (i.anims.slice(0, 6).join(', ') + (i.anims.length > 6 ? ' +' + (i.anims.length - 6) : '')) + ' |\n';
  }
  md += '\n';
}
const head = '**' + tot.n + ' models**, ' + Math.round(tot.kb / 1024 * 10) / 10 + ' MB, ' + tot.anim + ' with animations. Made with: ' + Object.entries(makers).map(([k, v]) => k + ' ' + v).join(', ') + (tot.bad ? '. ⚠ ' + tot.bad + ' broken file(s).' : '.') + '\n\n';
md = md.replace('\n\n## ', '\n\n' + head + '## ');
fs.writeFileSync(path.join(ROOT, 'MODELS.md'), md);
console.log(head.trim());
if (tot.bad) process.exitCode = 1;
