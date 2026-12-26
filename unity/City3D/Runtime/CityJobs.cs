// Jobs and the city's politics: street guard (catch thieves, +40 each, 3 in a shift = +60 bonus), taxi fares,
// airport security (stop the bags with forbidden things), flights between regions, building on your land,
// and the council: a vote every 6 minutes, run for 200 (back if you lose), recall with 15 reputation, set the tax.
using System.Collections.Generic;
using UnityEngine;

namespace AserCity3D
{
    public class CityJobs
    {
        readonly City3DGame g;
        public bool Guarding { get { return guard; } }
        public bool HasFare { get { return fare; } }
        bool guard; int caught; bool fare, picked; Vector3 fareAt; float fareDist;
        Transform fareMark; readonly Dictionary<string, GameObject> builtObjs = new Dictionary<string, GameObject>();
        float voteT;
        static readonly string[] rivals = { "الحاج سيد", "مدام نادية", "عم رمضان", "الأستاذ شريف", "دكتورة منى" };
        readonly Rng r = new Rng(31);

        public CityJobs(City3DGame g)
        {
            this.g = g;
            fareMark = Prim.Part(g.transform, PrimitiveType.Cylinder, Vector3.zero, new Vector3(6, 20, 6), Mats.Transparent(new Color(1, 0.83f, 0.3f, 0.25f)), null, false);
            fareMark.gameObject.SetActive(false);
            if (g.st.roundEnd == 0) g.st.roundEnd = CityState.Now() + (long)(C.VOTE_EVERY * 1000);
        }

        public void Tick(float dt)
        {
            voteT += dt; if (voteT > 1) { voteT = 0; if (CityState.Now() >= g.st.roundEnd) Vote(); }
            if (guard && g.people.thieves.Count == 0 && caught < 3) g.people.SpawnThief(g.Focus);
        }

        // ---------- street guard
        public void StartGuard() { guard = true; caught = 0; for (int k = 0; k < 3; k++) g.people.SpawnThief(g.Focus); g.ui.Toast("الوردية بدأت: امسك 3 حرامية (اللابسين أسود). الخريطة بتوريك مكانهم بالأحمر"); }
        public void Catch(Walker th)
        {
            g.people.Remove(th); CityState.Add(40); g.st.rep += 2; g.st.jobs++; caught++;
            if (guard && caught >= 3) { CityState.Add(60); guard = false; foreach (var t in new List<Walker>(g.people.thieves)) g.people.Remove(t); g.ui.Toast("خلصت الوردية! +40 و +60 مكافأة"); }
            else g.ui.Toast("مسكت الحرامي! +40 عملة، والناس بتحبك أكتر");
            g.st.Save();
        }

        // ---------- taxi
        Vector3 RandomCurb()
        {
            var b = g.world.curbs[r.I(0, g.world.curbs.Count)]; int side = r.I(0, 4);
            float a = r.R(4, C.B - 4);
            switch (side) { case 0: return new Vector3(b.xMin + a, 0, b.yMin - 3); case 1: return new Vector3(b.xMax + 3, 0, b.yMin + a); case 2: return new Vector3(b.xMin + a, 0, b.yMax + 3); default: return new Vector3(b.xMin - 3, 0, b.yMin + a); }
        }
        public void StartFare() { fare = true; picked = false; fareAt = RandomCurb(); fareMark.position = fareAt + Vector3.up * 10; fareMark.gameObject.SetActive(true); g.ui.Toast("روح للعمود الأصفر وخد الزبون"); }
        public void EndFare() { fare = false; fareMark.gameObject.SetActive(false); }
        public void TaxiTick()
        {
            if (!fare || g.car == null) return;
            var p = g.car.Pos; p.y = 0;
            if (Vector3.Distance(p, fareAt) < 6 && Mathf.Abs(g.car.speed) < 4)
            {
                if (!picked) { var to = RandomCurb(); fareDist = Vector3.Distance(to, fareAt); fareAt = to; picked = true; fareMark.position = fareAt + Vector3.up * 10; g.ui.Toast("الزبون ركب. وصّله للعمود الأصفر"); }
                else { int pay = 20 + Mathf.RoundToInt(fareDist / 8); CityState.Add(pay); g.st.jobs++; g.st.rep += 1; g.st.Save(); g.ui.Toast("وصّلت الزبون: +" + pay + " عملة"); EndFare(); }
            }
        }
        public Vector3? FareSpot { get { return fare ? (Vector3?)fareAt : null; } }

        // ---------- flights
        public void Crash()
        {
            g.ui.Toast("الطيارة وقعت! رجعناك المطار");
            var home = g.world.regions.Find(x => x.name == g.plane.home) ?? g.world.regions[0];
            g.plane.Reset(home); g.LeavePlane(home.runway);
        }
        public void Landed(string region)
        {
            if (string.IsNullOrEmpty(region)) { g.ui.Toast("وقفت برا الممر"); g.LeavePlane(g.plane.t.position); return; }
            bool away = region != g.plane.home; int pay = away ? 50 : 15;
            CityState.Add(pay); g.st.rep += 1; g.st.Save();
            g.ui.Toast(away ? "نزلت في " + region + "! +" + pay + " عملة" : "نزلت بسلام +" + pay);
            var rg = g.world.regions.Find(x => x.name == region); g.plane.home = region;
            g.LeavePlane(rg != null ? rg.runway : g.plane.t.position);
        }

        // ---------- building on your land (selling gives the full price back)
        public static string Cell(Vector3 p, out int cx, out int cz)
        {
            cx = Mathf.FloorToInt((p.x - C.LAND_X0) / C.LAND_CELL); cz = Mathf.FloorToInt((p.z - C.LAND_Z0) / C.LAND_CELL);
            return cx + "," + cz;
        }
        public Built At(int cx, int cz) { return g.st.built.Find(b => b.x == cx && b.z == cz); }
        public void Build(string kind, int cx, int cz)
        {
            var k = CityState.Kinds[kind]; if (CityState.Coins < k.price || At(cx, cz) != null) return;
            CityState.Add(-k.price); var b = new Built { t = kind, x = cx, z = cz, paid = k.price }; g.st.built.Add(b); g.st.rep += 1; g.st.Save(); Draw(b);
            g.ui.Toast("اتبنى " + k.ar);
        }
        public void Sell(int cx, int cz)
        {
            var b = At(cx, cz); if (b == null) return;
            g.st.built.Remove(b); CityState.Add(b.paid); g.st.Save();
            GameObject go; if (builtObjs.TryGetValue(cx + "," + cz, out go)) { Object.Destroy(go); builtObjs.Remove(cx + "," + cz); }
            g.ui.Toast("رجعلك " + b.paid + " عملة");
        }
        public void BuildMine() { foreach (var b in g.st.built) Draw(b); RefreshCafes(); }
        void Draw(Built b)
        {
            BuildKind k; if (!CityState.Kinds.TryGetValue(b.t, out k)) return;
            var c = new Vector3(C.LAND_X0 + (b.x + 0.5f) * C.LAND_CELL, 0, C.LAND_Z0 + (b.z + 0.5f) * C.LAND_CELL);
            var go = new GameObject("built " + b.t); go.transform.SetParent(g.world.root, false); go.transform.position = c;
            var m = Mats.Cached("built" + b.t, k.col, b.t == "tower" ? 0.8f : 0.25f, b.t == "tower" ? 0.4f : 0);
            float s = C.LAND_CELL - 4;
            switch (b.t)
            {
                case "house":
                    Prim.Part(go.transform, PrimitiveType.Cube, new Vector3(0, k.h / 2, 0), new Vector3(s * 0.7f, k.h, s * 0.6f), m);
                    Prim.Part(go.transform, PrimitiveType.Cube, new Vector3(0, k.h + 1.2f, 0), new Vector3(s * 0.55f, 2.4f, s * 0.75f), Mats.Cached("rooftile", Tex.Hex("9c3b2a"), 0.2f), new Vector3(0, 0, 45));
                    Prim.Part(go.transform, PrimitiveType.Cube, new Vector3(0, 1.1f, s * 0.3f + 0.02f), new Vector3(1.2f, 2.2f, 0.05f), Mats.Cached("door", Tex.Hex("5a3a20"), 0.3f)); break;
                case "shop":
                    Prim.Part(go.transform, PrimitiveType.Cube, new Vector3(0, k.h / 2, 0), new Vector3(s * 0.8f, k.h, s * 0.6f), m);
                    Prim.Part(go.transform, PrimitiveType.Cube, new Vector3(0, 2, s * 0.3f + 0.03f), new Vector3(s * 0.6f, 2.4f, 0.05f), Mats.Glow(Tex.Hex("ffcf8a"), 1.2f), null, false);
                    Prim.Part(go.transform, PrimitiveType.Cube, new Vector3(0, 4.4f, s * 0.3f + 1), new Vector3(s * 0.8f, 0.2f, 2), Mats.Cached("awning0", Tex.Hex("a3312b"), 0.2f), new Vector3(10, 0, 0)); break;
                case "tower":
                    var mb = new MeshBuilder(); mb.Box(new Vector3(0, k.h / 2, 0), new Vector3(s * 0.7f, k.h, s * 0.7f), r.I(0, 8) / 8f, 0);
                    var tw = mb.ToObject("tower", g.world.windowMats[3], go.transform, true); tw.isStatic = false; break;
                case "park":
                    Prim.Part(go.transform, PrimitiveType.Cube, new Vector3(0, 0.2f, 0), new Vector3(s, 0.4f, s), m);
                    var tr = new MeshBuilder(); var lv = new MeshBuilder(); Models.Tree(tr, lv, new Vector3(-3, 0.4f, -3), "oak", r); Models.Tree(tr, lv, new Vector3(4, 0.4f, 3), "oak", r);
                    tr.ToObject("t", Mats.Cached("bark2", Tex.Hex("6b5038"), 0.1f), go.transform); lv.ToObject("l", Mats.Cached("leaf2", Tex.Hex("3f6b2a"), 0.15f), go.transform); break;
                default:
                    Prim.Part(go.transform, PrimitiveType.Cylinder, new Vector3(0, 0.5f, 0), new Vector3(8, 0.5f, 8), m);
                    Prim.Part(go.transform, PrimitiveType.Cylinder, new Vector3(0, 1.6f, 0), new Vector3(1.2f, 1.2f, 1.2f), m); break;
            }
            if (b.t != "park" && b.t != "fountain") { var bc = go.AddComponent<BoxCollider>(); bc.center = new Vector3(0, k.h / 2, 0); bc.size = new Vector3(s * 0.75f, k.h, s * 0.65f); }
            builtObjs[b.x + "," + b.z] = go;
        }

        // ---------- cafés
        public void BuyCafe(Cafe c)
        {
            int price = C.CafePrice(c.id); if (g.st.cafes.Contains(c.id) || CityState.Coins < price) return;
            CityState.Add(-price); g.st.cafes.Add(c.id); g.st.rep += 3; g.st.Save(); RefreshCafes();
            g.ui.Toast("كافيه " + (c.id + 1) + " بقى بتاعك!");
        }
        public void RefreshCafes()
        {
            foreach (var c in g.world.cafes)
                if (g.st.cafes.Contains(c.id) && c.sign) c.sign.text = Ar.S("كافيه " + (c.id + 1) + " ★");
        }

        // ---------- council
        public struct Row { public string n; public float v; public bool me; }
        public List<Row> Standings()
        {
            var rows = new List<Row>(); var rr = new Rng((uint)(g.st.round * 97 + 5));
            for (int k = 0; k < 3; k++) rows.Add(new Row { n = rivals[(g.st.round + k) % rivals.Length], v = 10 + rr.F() * 30 });
            if (g.st.cand || g.st.mayor) rows.Add(new Row { n = "إنت", v = 6 + g.st.rep * 1.4f + g.st.jobs * 0.6f + g.st.cafes.Count * 2, me = true });
            rows.Sort((a, b) => b.v.CompareTo(a.v)); return rows;
        }
        public void Run() { if (g.st.cand || CityState.Coins < 200) return; CityState.Add(-200); g.st.cand = true; g.st.Save(); }
        public void Recall() { if (g.st.rep < 15 || CityState.Coins < 60) return; CityState.Add(-60); g.st.roundEnd = CityState.Now() + 30000; g.st.Save(); g.ui.Toast("الناس مضيت! سحب الثقة: التصويت بعد 30 ثانية"); }
        public void Quit() { g.st.mayor = false; g.st.tax = 10; g.st.Save(); g.ui.Toast("سبت الكرسي، والمجلس هيختار حد في التصويت الجاي"); }
        public void Tax(int t) { g.st.rep += (g.st.tax - t) / 2f; g.st.tax = t; g.st.Save(); }
        void Vote()
        {
            var rows = Standings(); var win = rows[0]; bool was = g.st.mayor;
            if ((g.st.cand || g.st.mayor) && win.me) { if (!was) g.ui.Toast("كسبت التصويت! إنت اللي ماسك المدينة دلوقتي"); g.st.mayor = true; }
            else
            {
                if (g.st.cand) { CityState.Add(200); g.ui.Toast(win.n + " كسب التصويت. رجعتلك الـ200"); }
                else if (was) g.ui.Toast(win.n + " خد الكرسي منك");
                g.st.mayor = false; g.st.tax = 5 + (g.st.round * 7) % 20;
            }
            g.st.cand = false; g.st.round++; g.st.roundEnd = CityState.Now() + (long)(C.VOTE_EVERY * 1000); g.st.Save();
        }
        public string Mayor { get { if (g.st.mayor) return "إنت"; return rivals[(g.st.round + 1) % rivals.Length]; } }
    }
}
