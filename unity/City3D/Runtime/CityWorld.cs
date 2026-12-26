// Builds the City 3D world: an 8x8 grid of blocks with raised pavements, buildings that get taller toward the centre,
// 28 cafés in the city and 2 on the island, the council hall, two parks and a plaza with a fountain, street lamps,
// trees, the beach and the sea to the east, the airport to the south, the player's land to the west, the island,
// and more regions: the oasis country in the north and a real district copied from map data (see RealArea.cs).
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace AserCity3D
{
    public class Cafe { public int id; public Vector3 door; public TextMesh sign; public Transform root; public Renderer awning; public string region; }
    public class Region { public string name; public Vector3 center; public float radius; public Vector3 runway; public float runwayYaw; public float runwayLen; }

    public class CityWorld
    {
        public Transform root;
        public readonly List<Cafe> cafes = new List<Cafe>();
        public readonly List<Rect> curbs = new List<Rect>();
        public readonly List<Vector3> lamps = new List<Vector3>();
        public readonly List<Material> windowMats = new List<Material>();
        public readonly List<Material> lampMats = new List<Material>();
        public readonly List<Region> regions = new List<Region>();
        public readonly List<Rect> solids = new List<Rect>();
        public Vector3 council, airDesk, airGate, planeSpawn, land, spawn;
        public Material water; public Transform waterT;
        Material asphalt, curb, roof, grass, sand, mark, pole, stone;
        Rng rnd = new Rng(7);
        bool shadows;

        public static Font font;
        public static Font Font()
        {
            if (font) return font;
            font = Resources.Load<Font>("City3DArabic");          // Tajawal, comes with City 3D
            if (!font) try { font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf"); } catch { }
            if (!font) try { font = Resources.GetBuiltinResource<Font>("Arial.ttf"); } catch { }
            return font;
        }

        public CityWorld(Transform parent, bool shadows)
        {
            this.shadows = shadows;
            root = new GameObject("City3D World").transform; root.SetParent(parent, false);
            asphalt = Mats.Make(Color.white, 0.18f, 0, Tex.Noise(256, Tex.Hex("3a3c40"), 0.12f, 11, 1f), new Vector2(1, 1));
            curb = Mats.Make(Color.white, 0.12f, 0, Tex.Noise(128, Tex.Hex("9a958c"), 0.08f, 12, 0.4f));
            roof = Mats.Cached("roof", Tex.Hex("4a4744"), 0.1f);
            grass = Mats.Make(Color.white, 0.05f, 0, Tex.Noise(128, Tex.Hex("4f7a33"), 0.12f, 13, 1f));
            sand = Mats.Make(Color.white, 0.05f, 0, Tex.Noise(128, Tex.Hex("d8c49a"), 0.07f, 14, 0.5f));
            mark = Mats.Cached("mark", Tex.Hex("e9e4d2"), 0.3f);
            pole = Mats.Cached("pole", Tex.Hex("2b2e33"), 0.6f, 0.7f);
            stone = Mats.Cached("stone", Tex.Hex("d8cfbf"), 0.3f);
        }

        GameObject Solid(string name, Vector3 center, Vector3 size, Material m, bool collider = true)
        {
            var mb = new MeshBuilder(); mb.Box(center, size, 0, 0, 4, 3.5f, true, false);
            var go = mb.ToObject(name, m, root, shadows);
            if (collider) { var bc = go.AddComponent<BoxCollider>(); bc.center = center; bc.size = size; }
            return go;
        }
        void Wall(Vector3 center, Vector3 size) { var go = new GameObject("wall"); go.transform.SetParent(root, false); var bc = go.AddComponent<BoxCollider>(); bc.center = center; bc.size = size; }
        void Ground(string name, float cx, float cz, float sx, float sz, float y, Material m, float tile)
        {
            var mb = new MeshBuilder(); mb.Plane(cx, cz, sx, sz, y, sx / tile, sz / tile);
            var go = mb.ToObject(name, m, root, false); go.GetComponent<MeshRenderer>().shadowCastingMode = ShadowCastingMode.Off;
        }

        public TextMesh Sign(Transform parent, string text, Vector3 pos, float yaw, float size, Color bg, Color fg, float w, float h)
        {
            var g = new GameObject("sign"); g.transform.SetParent(parent, false); g.transform.localPosition = pos; g.transform.localEulerAngles = new Vector3(0, yaw, 0);
            Prim.Part(g.transform, PrimitiveType.Cube, new Vector3(0, 0, -0.06f), new Vector3(w, h, 0.1f), Mats.Cached("signbg" + bg, bg, 0.3f));
            var tg = new GameObject("text"); tg.transform.SetParent(g.transform, false); tg.transform.localPosition = new Vector3(0, 0, 0.01f); tg.transform.localEulerAngles = new Vector3(0, 180, 0);
            var tm = tg.AddComponent<TextMesh>(); tm.font = Font(); tm.text = Ar.S(text); tm.anchor = TextAnchor.MiddleCenter; tm.alignment = TextAlignment.Center;
            tm.characterSize = size; tm.fontSize = 64; tm.color = fg;
            if (tm.font) tg.GetComponent<MeshRenderer>().sharedMaterial = tm.font.material;
            return tm;
        }

        public void Build()
        {
            float E = C.EDGE, X0 = C.X0;
            // ---------- ground: grass far, asphalt city base, beach, sea
            Ground("grass", 0, 0, 9000, 9000, -0.05f, grass, 12);
            var gc = new GameObject("ground collider"); gc.transform.SetParent(root, false); var gbc = gc.AddComponent<BoxCollider>(); gbc.center = new Vector3(0, -0.5f, 0); gbc.size = new Vector3(12000, 1, 12000);
            Ground("asphalt", (X0 + E) / 2, (X0 + E) / 2, E - X0 + 40, E - X0 + 40, 0.0f, asphalt, 8);
            Ground("beach", (E + C.SEA_X) / 2 + 10, 0, C.SEA_X - E + 40, 1800, 0.02f, sand, 6);
            water = Mats.Transparent(new Color(0.06f, 0.29f, 0.39f, 0.9f), 0.96f); water.SetFloat("_Metallic", 0.1f);
            var wmb = new MeshBuilder(); wmb.Plane(C.SEA_X + 3000, 0, 6000, 7000, -0.6f, 60, 70);
            waterT = wmb.ToObject("sea", water, root, false).transform;
            // the sea stops walkers and cars at the shore (the plane flies over)
            Wall(new Vector3(C.SEA_X + 4, 2, 0), new Vector3(2, 6, 1800));
            Ground("shallows", C.SEA_X + 10, 0, 60, 1800, -0.2f, Mats.Transparent(new Color(0.18f, 0.56f, 0.63f, 0.5f)), 10);

            // ---------- lane markings, crosswalks
            var marks = new MeshBuilder();
            for (int k = 0; k <= C.N; k++)
            {
                float c = C.RoadCenter(k);
                for (float s = X0; s < E; s += 8) { marks.Plane(c, s, 0.25f, 3f, 0.03f); marks.Plane(s, c, 3f, 0.25f, 0.03f); }
                for (int j = 0; j <= C.N; j++) { float cz = C.RoadCenter(j); for (int z = -3; z <= 3; z++) { marks.Plane(c + 9.5f, cz + z * 1.6f, 2.2f, 0.7f, 0.035f); } }
            }
            marks.ToObject("markings", mark, root, false);

            // ---------- blocks: pavement slab, buildings on lots
            var looks = new Material[6];
            for (int k = 0; k < 6; k++)
            {
                Texture2D map, glow; Tex.Facade(k, (uint)(100 + k), out map, out glow);
                var m = Mats.Make(Color.white, k == 3 ? 0.88f : 0.38f, k == 3 ? 0.6f : 0.05f, map);
                m.SetTexture("_EmissionMap", glow); Mats.Emission(m, Color.black, glow); m.name = "facade" + k;
                looks[k] = m; windowMats.Add(m);
            }
            var builders = new Dictionary<int, MeshBuilder>();
            var roofs = new MeshBuilder(); var slabs = new MeshBuilder();
            var lots = new List<Lot>();
            for (int i = 0; i < C.N; i++) for (int j = 0; j < C.N; j++)
                {
                    var b = C.Block(i, j); string sp = C.Special(i, j);
                    slabs.Box(new Vector3(b.center.x, 0.125f, b.center.y), new Vector3(C.B, 0.25f, C.B));
                    Wall(new Vector3(b.center.x, 0.125f, b.center.y), new Vector3(C.B, 0.25f, C.B));   // so you walk on the pavement, not in it
                    curbs.Add(b);
                    if (sp != null) continue;
                    bool big = rnd.F() < 0.18f && Mathf.Abs(i - 3.5f) < 3;
                    var parts = new List<Vector3>();
                    if (big) parts.Add(new Vector3(b.center.x, b.center.y, C.B - 8));
                    else
                        foreach (var q in new[] { new Vector2(b.xMin + C.B / 4, b.yMin + C.B / 4), new Vector2(b.xMax - C.B / 4, b.yMin + C.B / 4), new Vector2(b.xMin + C.B / 4, b.yMax - C.B / 4), new Vector2(b.xMax - C.B / 4, b.yMax - C.B / 4) })
                            parts.Add(new Vector3(q.x, q.y, C.B / 2 - 5));
                    foreach (var pt in parts)
                    {
                        float dc = new Vector2(b.center.x, b.center.y).magnitude / 260f;
                        float h = big ? 70 + rnd.F() * 90 : Mathf.Max(9, (1 - dc) * 55 * rnd.F() + 8 + rnd.F() * 10);
                        int kind = big ? 3 : rnd.I(0, 6); if (kind == 3 && !big) kind = 4;
                        lots.Add(new Lot { x = pt.x, z = pt.y, w = pt.z * (0.86f + rnd.F() * 0.14f), d = pt.z * (0.86f + rnd.F() * 0.14f), h = Mathf.Round(h / 3.5f) * 3.5f, kind = kind, i = i, j = j });
                    }
                }
            slabs.ToObject("pavements", curb, root, shadows);
            // 28 cafés on lots near streets, spread out
            var cafeLots = new List<Lot>(); for (int k = 1; k < lots.Count; k += 3) cafeLots.Add(lots[k]);
            for (int k = cafeLots.Count - 1; k > 0; k--) { int s = rnd.I(0, k + 1); var tmp = cafeLots[k]; cafeLots[k] = cafeLots[s]; cafeLots[s] = tmp; }
            if (cafeLots.Count > 28) cafeLots.RemoveRange(28, cafeLots.Count - 28);
            foreach (var l in cafeLots) { l.cafe = true; l.h = Mathf.Min(l.h, 21); if (l.kind == 3) l.kind = 2; }
            int bi = 0;
            foreach (var l in lots)
            {
                int key = l.kind * 8 + l.i; MeshBuilder mb;
                if (!builders.TryGetValue(key, out mb)) builders[key] = mb = new MeshBuilder();
                // every building starts at its own window cell, so no two neighbours repeat
                float u0 = Hash(bi, 41) * 8 / 8f, v0 = Hash(bi, 47) * 8 / 8f; bi++;
                mb.Box(new Vector3(l.x, l.h / 2 + 0.25f, l.z), new Vector3(l.w, l.h, l.d), Mathf.Floor(u0 * 8) / 8f, Mathf.Floor(v0 * 8) / 8f, 4f, 3.5f, false);
                roofs.Plane(l.x, l.z, l.w, l.d, l.h + 0.25f);
                if (l.h > 30) roofs.Box(new Vector3(l.x, l.h + 1.75f, l.z), new Vector3(l.w * 0.3f, 3, l.d * 0.3f));
                if (l.h > 60) roofs.Box(new Vector3(l.x + l.w * 0.2f, l.h + 6, l.z), new Vector3(0.4f, 12, 0.4f));
                var col = new GameObject("b"); col.transform.SetParent(root, false); var bc = col.AddComponent<BoxCollider>(); bc.center = new Vector3(l.x, l.h / 2, l.z); bc.size = new Vector3(l.w, l.h, l.d);
                solids.Add(new Rect(l.x - l.w / 2, l.z - l.d / 2, l.w, l.d));
            }
            foreach (var kv in builders) kv.Value.ToObject("buildings_" + kv.Key, looks[kv.Key / 8], root, shadows);
            roofs.ToObject("roofs", roof, root, shadows);

            // ---------- café fronts: awning, sign, warm window, tables; the front faces the nearest road
            int n = 0;
            foreach (var l in cafeLots)
            {
                var b = C.Block(l.i, l.j);
                int dx = l.x < b.center.x ? -1 : 1, dz = l.z < b.center.y ? -1 : 1;
                bool useX = ((int)(l.x * 7 + l.z) & 1) == 1;
                float face = useX ? (dx > 0 ? 90 : -90) : (dz > 0 ? 0 : 180);
                AddCafe(new Vector3(l.x, 0.25f, l.z), useX ? l.d : l.w, useX ? l.w : l.d, n++, face, "المدينة");
            }

            BuildCouncil(); BuildParks(); BuildLamps(); BuildAirport(); BuildLand(); BuildIsland(); BuildOasis(); BuildTrees();
            regions.Add(new Region { name = "مدينة أسير", center = new Vector3(8, 0, 8), radius = 420, runway = new Vector3(C.AIR_X0 + 40, 0, C.AIR_Z), runwayYaw = 90, runwayLen = C.AIR_X1 - C.AIR_X0 });
            spawn = new Vector3(C.RoadCenter(4) + 4, 0.3f, C.RoadCenter(5));
        }
        class Lot { public float x, z, w, d, h; public int kind, i, j; public bool cafe; }
        static float Hash(int i, int salt) { uint h = (uint)(i * 374761393 + salt * 668265263); h = (h ^ (h >> 13)) * 1274126177u; return (h & 0xFFFF) / 65536f; }

        public void AddCafe(Vector3 at, float w, float d, int id, float faceDeg, string region)
        {
            var grp = new GameObject("Cafe " + (id + 1)).transform; grp.SetParent(root, false); grp.localPosition = at; grp.localEulerAngles = new Vector3(0, faceDeg, 0);
            float front = d / 2 + 0.05f;
            Color[] aw = { Tex.Hex("a3312b"), Tex.Hex("1f6a4f"), Tex.Hex("c7902e") };
            var awn = Prim.Part(grp, PrimitiveType.Cube, new Vector3(0, 4.2f, front + 1.4f), new Vector3(w * 0.9f, 0.3f, 3), Mats.Cached("awning" + id % 3, aw[id % 3], 0.2f), new Vector3(10, 0, 0));
            var sign = Sign(grp, "كافيه " + (id + 1), new Vector3(0, 5.6f, front + 0.12f), 0, 0.09f, Tex.Hex("3b2414"), Tex.Hex("ffd27a"), w * 0.6f, 1.8f);
            Prim.Part(grp, PrimitiveType.Cube, new Vector3(0, 1.7f, front + 0.02f), new Vector3(w * 0.7f, 2.6f, 0.05f), cafeGlow ?? (cafeGlow = Mats.Glow(Tex.Hex("ffb35c"), 1.4f)), null, false);
            var wood = Mats.Cached("table", Tex.Hex("6b4a2c"), 0.4f);
            for (int k = -1; k <= 1; k += 2)
            {
                Prim.Part(grp, PrimitiveType.Cylinder, new Vector3(k * w * 0.25f, 0.8f, front + 3.4f), new Vector3(1.2f, 0.04f, 1.2f), wood);
                Prim.Part(grp, PrimitiveType.Cylinder, new Vector3(k * w * 0.25f, 0.4f, front + 3.4f), new Vector3(0.12f, 0.4f, 0.12f), wood);
                for (int c = -1; c <= 1; c += 2) Prim.Part(grp, PrimitiveType.Cube, new Vector3(k * w * 0.25f + c * 1.0f, 0.45f, front + 3.4f), new Vector3(0.45f, 0.08f, 0.45f), wood);
            }
            var door = grp.TransformPoint(new Vector3(0, 0, front + 3));
            cafes.Add(new Cafe { id = id, door = door, sign = sign, root = grp, awning = awn.GetComponent<Renderer>(), region = region });
        }
        Material cafeGlow;

        void BuildCouncil()
        {
            var b = C.Block(3, 3); float cx = b.center.x, cz = b.center.y;
            var gold = Mats.Cached("gold", Tex.Hex("d4a640"), 0.75f, 1f);
            Solid("council", new Vector3(cx, 7.25f, cz), new Vector3(34, 14, 24), stone);
            for (int k = -3; k <= 3; k++) { Prim.Part(root, PrimitiveType.Cylinder, new Vector3(cx + k * 4.6f, 6.25f, cz + 13.5f), new Vector3(1.9f, 6, 1.9f), stone); Wall(new Vector3(cx + k * 4.6f, 6, cz + 13.5f), new Vector3(1.8f, 12, 1.8f)); }
            Prim.Part(root, PrimitiveType.Cube, new Vector3(cx, 13.4f, cz + 13.5f), new Vector3(34, 1.2f, 3.4f), stone);
            Prim.Part(root, PrimitiveType.Sphere, new Vector3(cx, 14.25f, cz), new Vector3(16, 14, 16), gold);
            Prim.Part(root, PrimitiveType.Cylinder, new Vector3(cx, 24, cz), new Vector3(0.3f, 5, 0.3f), gold);
            Sign(root, "مجلس المدينة", new Vector3(cx, 11.4f, cz + 15.25f), 0, 0.1f, Tex.Hex("2b2b38"), Tex.Hex("ffe08a"), 12, 2.2f);
            for (int s = 0; s < 4; s++) Prim.Part(root, PrimitiveType.Cube, new Vector3(cx, 0.25f + s * 0.25f, cz + 18 - s * 0.9f), new Vector3(30, 0.25f, 1.0f), stone);
            council = new Vector3(cx, 0.3f, cz + 20); solids.Add(new Rect(cx - 17, cz - 12, 34, 24));
        }
        void BuildParks()
        {
            foreach (var key in new[] { "park", "park2", "plaza" })
            {
                var b = key == "park" ? C.Block(4, 4) : key == "park2" ? C.Block(4, 3) : C.Block(3, 4);
                if (key != "plaza") Ground(key, b.center.x, b.center.y, C.B - 4, C.B - 4, 0.27f, grass, 6);
                else Ground(key, b.center.x, b.center.y, C.B - 4, C.B - 4, 0.27f, Mats.Make(Color.white, 0.25f, 0, Tex.Noise(128, Tex.Hex("cfc6b6"), 0.06f, 21, 0.3f)), 4);
                for (int k = 0; k < (key == "plaza" ? 6 : 14); k++) treeSpots.Add(new KeyValuePair<Vector3, string>(new Vector3(b.xMin + 4 + rnd.F() * (C.B - 8), 0.25f, b.yMin + 4 + rnd.F() * (C.B - 8)), key == "plaza" ? "palm" : "oak"));
                if (key != "plaza") for (int k = 0; k < 6; k++) Bench(new Vector3(b.xMin + 6 + k * 6.5f, 0.27f, b.center.y + (k % 2 == 0 ? 6 : -6)), k % 2 == 0 ? 180 : 0);
            }
            var p = C.Block(3, 4);
            Prim.Part(root, PrimitiveType.Cylinder, new Vector3(p.center.x, 0.75f, p.center.y), new Vector3(14.8f, 0.5f, 14.8f), stone);
            Prim.Part(root, PrimitiveType.Cylinder, new Vector3(p.center.x, 1.2f, p.center.y), new Vector3(12.8f, 0.1f, 12.8f), Mats.Transparent(new Color(0.17f, 0.5f, 0.6f, 0.8f)), null, false);
            Prim.Part(root, PrimitiveType.Cylinder, new Vector3(p.center.x, 2.5f, p.center.y), new Vector3(2.4f, 2, 2.4f), stone);
            Wall(new Vector3(p.center.x, 1, p.center.y), new Vector3(14, 2, 14));
            var fx = new GameObject("fountain"); fx.transform.SetParent(root, false); fx.transform.localPosition = new Vector3(p.center.x, 4.6f, p.center.y);
            var ps = fx.AddComponent<ParticleSystem>(); var main = ps.main; main.startSpeed = 6; main.startLifetime = 1.4f; main.startSize = 0.25f; main.gravityModifier = 1; main.maxParticles = 600;
            main.startColor = new Color(0.8f, 0.92f, 1f, 0.7f);
            var em = ps.emission; em.rateOverTime = 260; var sh = ps.shape; sh.shapeType = ParticleSystemShapeType.Cone; sh.angle = 14; sh.radius = 0.2f;
            fx.transform.localEulerAngles = new Vector3(-90, 0, 0);
            var pr = fx.GetComponent<ParticleSystemRenderer>(); pr.sharedMaterial = Mats.Unlit(new Color(0.85f, 0.95f, 1f, 0.8f));
            for (float z = C.X0; z < C.EDGE; z += 22) { treeSpots.Add(new KeyValuePair<Vector3, string>(new Vector3(C.EDGE + 8, 0, z), "palm")); treeSpots.Add(new KeyValuePair<Vector3, string>(new Vector3(C.SEA_X - 12 + rnd.F() * 6, 0, z + rnd.F() * 10), "palm")); }
        }
        void Bench(Vector3 at, float yaw)
        {
            var g = new GameObject("bench").transform; g.SetParent(root, false); g.localPosition = at; g.localEulerAngles = new Vector3(0, yaw, 0);
            var wood = Mats.Cached("benchwood", Tex.Hex("7a5230"), 0.3f);
            Prim.Part(g, PrimitiveType.Cube, new Vector3(0, 0.45f, 0), new Vector3(2.2f, 0.08f, 0.5f), wood);
            Prim.Part(g, PrimitiveType.Cube, new Vector3(0, 0.8f, -0.22f), new Vector3(2.2f, 0.5f, 0.06f), wood);
            foreach (var s in new[] { -0.95f, 0.95f }) Prim.Part(g, PrimitiveType.Cube, new Vector3(s, 0.22f, 0), new Vector3(0.08f, 0.45f, 0.5f), pole);
        }
        readonly List<KeyValuePair<Vector3, string>> treeSpots = new List<KeyValuePair<Vector3, string>>();

        void BuildLamps()
        {
            var poles = new MeshBuilder(); var bulbs = new MeshBuilder();
            var cyl = Prim.Get(PrimitiveType.Cylinder); var sph = Prim.Get(PrimitiveType.Sphere); var cube = Prim.Get(PrimitiveType.Cube);
            for (int i = 0; i < C.N; i++) for (int j = 0; j < C.N; j++)
                {
                    var b = C.Block(i, j);
                    foreach (var p in new[] { new Vector2(b.xMin + 1, b.yMin + 1), new Vector2(b.xMax - 1, b.yMax - 1), new Vector2(b.xMin + 1, b.yMax - 1), new Vector2(b.xMax - 1, b.yMin + 1) })
                    {
                        var at = new Vector3(p.x, 0.25f, p.y); lamps.Add(at + Vector3.up * 8.2f);
                        poles.Add(cyl, Matrix4x4.TRS(at + Vector3.up * 4, Quaternion.identity, new Vector3(0.28f, 4, 0.28f)));
                        poles.Add(cube, Matrix4x4.TRS(at + new Vector3(0, 8.1f, 0), Quaternion.identity, new Vector3(0.9f, 0.18f, 0.9f)));
                        bulbs.Add(sph, Matrix4x4.TRS(at + Vector3.up * 7.85f, Quaternion.identity, new Vector3(0.7f, 0.35f, 0.7f)));
                    }
                }
            poles.ToObject("lamp poles", pole, root, shadows);
            var bulbM = Mats.Glow(Tex.Hex("ffd28a"), 0f); lampMats.Add(bulbM);
            bulbs.ToObject("lamp bulbs", bulbM, root, false);
        }

        void BuildAirport()
        {
            float z = C.AIR_Z, tz = C.AIR_TERM_Z;
            Ground("runway", (C.AIR_X0 + C.AIR_X1) / 2, z, C.AIR_X1 - C.AIR_X0, C.AIR_W, 0.04f, asphalt, 8);
            var st = new MeshBuilder();
            for (float x = C.AIR_X0 + 20; x < C.AIR_X1 - 20; x += 22) st.Plane(x, z, 12, 1, 0.06f);
            for (int k = 0; k < 8; k++) { st.Plane(C.AIR_X0 + 8, z - 15 + k * 4.2f, 10, 1.6f, 0.06f); st.Plane(C.AIR_X1 - 8, z - 15 + k * 4.2f, 10, 1.6f, 0.06f); }
            st.ToObject("runway marks", mark, root, false);
            Ground("apron", 0, tz + 4, 220, 60, 0.035f, Mats.Cached("apron", Tex.Hex("56585c"), 0.15f), 10);
            Ground("taxiway", C.RoadCenter(4), (tz + C.EDGE) / 2 - 10, 16, tz - C.EDGE, 0.03f, asphalt, 8);
            var glass = Mats.Transparent(new Color(0.5f, 0.69f, 0.82f, 0.75f), 0.98f); var white = Mats.Cached("white", Tex.Hex("eef0f2"), 0.5f);
            Prim.Part(root, PrimitiveType.Cube, new Vector3(0, 7, tz - 30), new Vector3(110, 14, 26), glass);
            Solid("terminal roof", new Vector3(0, 14.6f, tz - 30), new Vector3(118, 1.2f, 32), white, false);
            Wall(new Vector3(0, 7, tz - 30), new Vector3(110, 14, 26));
            Solid("tower", new Vector3(80, 17, tz - 30), new Vector3(5, 34, 5), white);
            Prim.Part(root, PrimitiveType.Cylinder, new Vector3(80, 36, tz - 30), new Vector3(10, 2.5f, 10), glass);
            var hangar = Mats.Cached("hangar", Tex.Hex("8e9399"), 0.6f, 0.7f);
            Prim.Part(root, PrimitiveType.Cylinder, new Vector3(-130, 0, tz - 20), new Vector3(40, 30, 40), hangar, new Vector3(90, 0, 0));
            Wall(new Vector3(-130, 10, tz - 20), new Vector3(40, 20, 60));
            Sign(root, "المطار", new Vector3(0, 12, tz - 16.8f), 0, 0.12f, Tex.Hex("173048"), Tex.Hex("bfe3ff"), 16, 3);
            airDesk = new Vector3(-20, 0.3f, tz - 12); airGate = new Vector3(20, 0.3f, tz - 12);
            planeSpawn = new Vector3(C.AIR_X0 + 40, 0, z);
            // the security desk with an X-ray belt
            Prim.Part(root, PrimitiveType.Cube, airDesk + new Vector3(0, 0.6f, 2), new Vector3(6, 1.2f, 1.2f), Mats.Cached("belt", Tex.Hex("2a2d33"), 0.3f));
            Prim.Part(root, PrimitiveType.Cube, airDesk + new Vector3(0, 1.4f, 2), new Vector3(2, 1.6f, 1.6f), white);
            Sign(root, "أمن المطار", airDesk + new Vector3(0, 3.2f, 2.9f), 0, 0.07f, Tex.Hex("173048"), Tex.Hex("ffffff"), 5, 1.2f);
            Sign(root, "البوابة", airGate + new Vector3(0, 3.2f, 1), 0, 0.07f, Tex.Hex("173048"), Tex.Hex("ffffff"), 4, 1.2f);
            var el = new MeshBuilder(); var sph = Prim.Get(PrimitiveType.Sphere);
            for (float x = C.AIR_X0; x <= C.AIR_X1; x += 16) foreach (var s in new[] { -1, 1 }) el.Add(sph, Matrix4x4.TRS(new Vector3(x, 0.4f, z + s * (C.AIR_W / 2 + 1)), Quaternion.identity, Vector3.one * 0.7f));
            el.ToObject("runway lights", Mats.Glow(Tex.Hex("9fd0ff"), 2.5f), root, false);
        }

        void BuildLand()
        {
            var gm = Mats.Make(Tex.Hex("b8d890"), 0.05f, 0, grass.HasProperty("_BaseMap") ? grass.GetTexture("_BaseMap") : grass.GetTexture("_MainTex"));
            Ground("your land", (C.LAND_X0 + C.LAND_X1) / 2, (C.LAND_Z0 + C.LAND_Z1) / 2, C.LAND_X1 - C.LAND_X0, C.LAND_Z1 - C.LAND_Z0, 0.02f, gm, 10);
            var lines = new MeshBuilder();
            for (float x = C.LAND_X0; x <= C.LAND_X1; x += C.LAND_CELL) lines.Plane(x, 0, 0.15f, C.LAND_Z1 - C.LAND_Z0, 0.06f);
            for (float zz = C.LAND_Z0; zz <= C.LAND_Z1; zz += C.LAND_CELL) lines.Plane((C.LAND_X0 + C.LAND_X1) / 2, zz, C.LAND_X1 - C.LAND_X0, 0.15f, 0.06f);
            lines.ToObject("land grid", Mats.Cached("gridline", new Color(1, 1, 1, 1), 0.1f), root, false);
            // fence posts
            var posts = new MeshBuilder(); var cube = Prim.Get(PrimitiveType.Cube);
            for (float x = C.LAND_X0; x <= C.LAND_X1; x += 5) foreach (var zz in new[] { C.LAND_Z0, C.LAND_Z1 }) posts.Add(cube, Matrix4x4.TRS(new Vector3(x, 0.6f, zz), Quaternion.identity, new Vector3(0.15f, 1.2f, 0.15f)));
            for (float zz = C.LAND_Z0; zz <= C.LAND_Z1; zz += 5) { if (Mathf.Abs(zz) < 10) continue; posts.Add(cube, Matrix4x4.TRS(new Vector3(C.LAND_X1, 0.6f, zz), Quaternion.identity, new Vector3(0.15f, 1.2f, 0.15f))); }
            posts.ToObject("fence", Mats.Cached("fence", Tex.Hex("8a6a44"), 0.2f), root, shadows);
            Sign(root, "أرضك", new Vector3(C.LAND_X1 + 2, 4, 14), 90, 0.12f, Tex.Hex("1d3a22"), Tex.Hex("d7ffb0"), 12, 2.6f);
            // the road from the city to the land (and on to the real district)
            Ground("land road", (C.LAND_X1 + C.X0) / 2, C.RoadCenter(4), C.LAND_X1 - C.X0 + 16, 16, 0.03f, asphalt, 8);
            Ground("district road", (-700 + C.LAND_X0) / 2, C.RoadCenter(4), C.LAND_X0 + 700 + 16, 16, 0.03f, asphalt, 8);
            land = new Vector3(C.LAND_X1 - 6, 0.3f, 0);
            regions.Add(new Region { name = "أرضك", center = new Vector3(-400, 0, 0), radius = 130 });
        }

        void BuildIsland()
        {
            float x = C.ISL_X, z = C.ISL_Z;
            Prim.Part(root, PrimitiveType.Cylinder, new Vector3(x, -1.8f, z), new Vector3(C.ISL_R * 2 + 60, 2, C.ISL_R * 2 + 60), sand, null, false);
            Prim.Part(root, PrimitiveType.Cylinder, new Vector3(x, 0.1f, z), new Vector3(C.ISL_R * 1.4f, 0.1f, C.ISL_R * 1.4f), grass, null, false);
            Ground("island runway", (C.ISL_RUN0 + C.ISL_RUN1) / 2, z + C.ISL_RUN_Z, C.ISL_RUN1 - C.ISL_RUN0, 36, 0.26f, asphalt, 8);
            var top = new GameObject("island top"); top.transform.SetParent(root, false); var tb = top.AddComponent<BoxCollider>(); tb.center = new Vector3(x, 0.1f, z); tb.size = new Vector3(C.ISL_R * 1.9f, 0.4f, C.ISL_R * 1.9f);
            for (int k = 0; k < 60; k++) { float a = rnd.F() * 6.28f, r = C.ISL_R * (0.25f + rnd.F() * 0.6f); var p = new Vector3(x + Mathf.Cos(a) * r, 0.25f, z + Mathf.Sin(a) * r); if (Mathf.Abs(p.z - (z + C.ISL_RUN_Z)) > 30) treeSpots.Add(new KeyValuePair<Vector3, string>(p, "palm")); }
            var hut = Mats.Cached("hut", Tex.Hex("d9b98a"), 0.2f);
            Solid("island hut 1", new Vector3(x - 60, 3.75f, z - 67), new Vector3(18, 7, 14), hut);
            Solid("island hut 2", new Vector3(x + 60, 3.75f, z - 77), new Vector3(18, 7, 14), hut);
            AddCafe(new Vector3(x - 60, 0.25f, z - 67), 18, 14, 28, 0, "الجزيرة");
            AddCafe(new Vector3(x + 60, 0.25f, z - 77), 18, 14, 29, 0, "الجزيرة");
            regions.Add(new Region { name = "الجزيرة", center = new Vector3(x, 0, z), radius = C.ISL_R + 60, runway = new Vector3(C.ISL_RUN0 + 30, 0, z + C.ISL_RUN_Z), runwayYaw = 90, runwayLen = C.ISL_RUN1 - C.ISL_RUN0 });
        }

        // a second country in the north: desert, mud-brick houses with domes, an oasis pond and palms, its own airstrip
        void BuildOasis()
        {
            Vector3 c = new Vector3(0, 0, -2600);
            Ground("desert", c.x, c.z, 1600, 1400, 0.01f, sand, 6);
            var mud = new MeshBuilder(); var domes = new MeshBuilder(); var sph = Prim.Get(PrimitiveType.Sphere);
            var r = new Rng(77);
            for (int k = 0; k < 70; k++)
            {
                float a = r.F() * 6.28f, d = 60 + r.F() * 260; var p = c + new Vector3(Mathf.Cos(a) * d, 0, Mathf.Sin(a) * d);
                if (Mathf.Abs(p.z - (c.z + 330)) < 40) continue;
                float w = r.R(7, 14), dd = r.R(7, 14), h = r.R(4, 9);
                mud.Box(new Vector3(p.x, h / 2, p.z), new Vector3(w, h, dd), r.F(), 0, 3, 3);
                if (r.F() < 0.5f) domes.Add(sph, Matrix4x4.TRS(new Vector3(p.x, h, p.z), Quaternion.identity, new Vector3(w * 0.6f, w * 0.45f, w * 0.6f)));
                var col = new GameObject("oasis house"); col.transform.SetParent(root, false); var bc = col.AddComponent<BoxCollider>(); bc.center = new Vector3(p.x, h / 2, p.z); bc.size = new Vector3(w, h, dd);
            }
            Texture2D map, glow; Tex.Facade(5, 555, out map, out glow);
            var mudM = Mats.Make(Color.white, 0.1f, 0, map); Mats.Emission(mudM, Color.black, glow); windowMats.Add(mudM);
            mud.ToObject("oasis houses", mudM, root, shadows);
            domes.ToObject("oasis domes", Mats.Cached("dome", Tex.Hex("e6d2a8"), 0.2f), root, shadows);
            Prim.Part(root, PrimitiveType.Cylinder, c + new Vector3(0, 0.05f, 0), new Vector3(70, 0.05f, 50), Mats.Transparent(new Color(0.1f, 0.45f, 0.5f, 0.9f)), null, false);
            for (int k = 0; k < 30; k++) { float a = k / 30f * 6.28f; treeSpots.Add(new KeyValuePair<Vector3, string>(c + new Vector3(Mathf.Cos(a) * (42 + r.F() * 10), 0, Mathf.Sin(a) * (32 + r.F() * 8)), "palm")); }
            Ground("oasis runway", c.x, c.z + 330, 400, 36, 0.04f, asphalt, 8);
            AddCafeLess(c);
            Sign(root, "بلد الواحة", c + new Vector3(0, 5, 60), 0, 0.12f, Tex.Hex("5a3a1a"), Tex.Hex("ffe0a0"), 14, 2.6f);
            regions.Add(new Region { name = "بلد الواحة", center = c, radius = 700, runway = new Vector3(c.x - 170, 0, c.z + 330), runwayYaw = 90, runwayLen = 400 });
        }
        void AddCafeLess(Vector3 c) { /* the oasis has a market instead of cafés: stalls */
            var cloth = new[] { Tex.Hex("b33a2e"), Tex.Hex("2e6fb3"), Tex.Hex("d9a43a") };
            for (int k = 0; k < 8; k++)
            {
                var p = c + new Vector3(-56 + k * 16, 0, 46);
                Prim.Part(root, PrimitiveType.Cube, p + new Vector3(0, 1, 0), new Vector3(4, 2, 2.4f), Mats.Cached("stall", Tex.Hex("7a5230"), 0.2f));
                Prim.Part(root, PrimitiveType.Cube, p + new Vector3(0, 3, 0), new Vector3(4.6f, 0.15f, 3.2f), Mats.Cached("stallcloth" + k % 3, cloth[k % 3], 0.1f), new Vector3(8, 0, 0));
            }
        }

        void BuildTrees()
        {
            var trunk = new MeshBuilder(); var leaves = new MeshBuilder(); var r = new Rng(99);
            foreach (var t in treeSpots) Models.Tree(trunk, leaves, t.Key, t.Value, r);
            var bark = Mats.Make(Color.white, 0.1f, 0, Tex.Noise(64, Tex.Hex("6b5038"), 0.2f, 31));
            var leaf = Mats.Make(Color.white, 0.15f, 0, Tex.Noise(64, Tex.Hex("3f6b2a"), 0.25f, 32, 0.6f));
            trunk.ToObject("trunks", bark, root, shadows); leaves.ToObject("leaves", leaf, root, shadows);
        }

        public string RegionAt(Vector3 p)
        {
            Region best = null; float bd = float.MaxValue;
            foreach (var r in regions) { float d = Vector2.Distance(new Vector2(p.x, p.z), new Vector2(r.center.x, r.center.z)); if (d < r.radius && d / r.radius < bd) { bd = d / r.radius; best = r; } }
            return best != null ? best.name : "الطريق";
        }
        public bool OnRoad(Vector3 p)
        {
            foreach (var b in curbs) if (b.Contains(new Vector2(p.x, p.z))) return false;
            return p.x > C.X0 && p.x < C.EDGE && p.z > C.X0 && p.z < C.EDGE;
        }
    }
}
