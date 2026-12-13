// TOWN HOUSE UPGRADES V01 (13/12, V2.13): every house stage now adds a real yard piece made in Blender
// (assets/models/house, blender_src/make_house_kit.py), not only a bigger box.
//   stage 1 flower garden · 2 hedge with lamps · 3 yard fountain · 4 solar panels on the roof
//   stage 5 swimming pool · 6 golden DINOSPEAR statue
// The town calls window.DSHouseUp(group, stage) right after it builds a house (index.html patch).
// Pieces go behind the house and on its side, never in front, so the door is always free.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const BASE = new URL('../assets/models/', import.meta.url).href;
export const STAGES = [
  null,
  { f: 'house/garden.glb', ar: 'جنينة ورد', en: 'Flower garden' },
  { f: 'house/hedge.glb', ar: 'سور شجر بنور', en: 'Hedge with lamps' },
  { f: 'house/fountain.glb', ar: 'نافورة في الجنينة', en: 'Yard fountain' },
  { f: 'house/solar.glb', ar: 'ألواح شمسية على السطح', en: 'Solar panels on the roof' },
  { f: 'house/pool.glb', ar: 'حمام سباحة', en: 'Swimming pool' },
  { f: 'kit/dinospear_mascot.glb', ar: 'تمثال دهب لدينوسبير', en: 'Golden DINOSPEAR statue' },
];
const loader = new GLTFLoader(), cache = {};
function load(f) {
  if (!cache[f]) cache[f] = new Promise(res => loader.load(BASE + f, g => {
    g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    res(g.scene);
  }, undefined, () => res(null)));
  return cache[f];
}
// the house's real size, measured from its own meshes (in the house's own space), so pieces never land inside it
function box(g) {
  if (g.userData.hb) return g.userData.hb;
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert(), b = new THREE.Box3(), v = new THREE.Vector3();
  g.children.forEach(c => { if (c.userData.houseUp) return; c.traverse(m => {
    if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const q = m.geometry.boundingBox;
    for (const x of [q.min.x, q.max.x]) for (const y of [q.min.y, q.max.y]) for (const z of [q.min.z, q.max.z]) b.expandByPoint(v.set(x, y, z).applyMatrix4(m.matrixWorld).applyMatrix4(inv));
  }); });
  if (b.isEmpty()) b.set(new THREE.Vector3(-6, 0, -5), new THREE.Vector3(6, 6, 5));
  return (g.userData.hb = b);
}
const GOLD = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: .95, roughness: .22 });
function place(group, stage, i, obj) {
  const hb = box(group), w = hb.max.x - hb.min.x, d = hb.max.z - hb.min.z, cx = (hb.max.x + hb.min.x) / 2, cz = (hb.max.z + hb.min.z) / 2;
  const top = hb.max.y, o = obj.clone(true);
  o.userData.houseUp = i;
  if (i === 1) o.position.set(hb.min.x + 1.8, 0, hb.min.z - 1.2);
  else if (i === 2) { o.position.set(hb.min.x - .45, 0, cz - 1); o.rotation.y = Math.PI / 2; o.scale.setScalar(.9); }
  else if (i === 3) o.position.set(hb.min.x + 5.2, 0, hb.min.z - 1.6);
  else if (i === 4) { o.position.set(cx + w / 4, top + .05, cz - d / 4); o.scale.setScalar(1.2); }
  else if (i === 5) o.position.set(hb.max.x - 3, 0, hb.min.z - 1.9);
  else if (i === 6) {
    o.traverse(m => { if (m.isMesh) m.material = GOLD; });
    const b = new THREE.Box3().setFromObject(o), s = 2.6 / Math.max(.01, b.max.y - b.min.y); o.scale.setScalar(s);
    o.position.set(cx - .5, 0, hb.min.z - 1.6); o.rotation.y = Math.PI;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.8, .9, .35, 24), new THREE.MeshStandardMaterial({ color: '#e5e7eb', roughness: .5 }));
    base.position.set(cx - .5, .17, hb.min.z - 1.6); base.userData.houseUp = i; base.castShadow = true; group.add(base); o.position.y = .35;
  }
  group.add(o);
}
window.DSHouseUp = function (group, stage) {
  try {
    stage = Math.max(0, Math.min(6, stage | 0)); if (!group || !stage) return;
    for (let i = 1; i <= stage; i++) load(STAGES[i].f).then(obj => { if (obj) place(group, stage, i, obj); });
  } catch (e) { }
};
window.DSHouseStages = STAGES;
