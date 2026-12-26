// A real district copied from OpenStreetMap: every building footprint in its real place with its real height
// (height / building:levels tags, else a believable guess), roads at their real width. Placed west of your land.
// Data comes from the Overpass API once, then is kept on the device. No tiles, so nothing repeats.
// If there is no internet the district is built from a saved copy, or a plain old-quarter layout as a last resort.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Text;
using UnityEngine;
using UnityEngine.Networking;

namespace AserCity3D
{
    public class RealArea : MonoBehaviour
    {
        public double lat = 30.0478, lon = 31.2397;     // Cairo downtown (Talaat Harb) by default
        public float halfSize = 450;                    // metres each side of the centre
        public Vector3 place = new Vector3(-1200, 0, 0); // where the district sits in City 3D
        public string areaName = "وسط البلد";
        public CityWorld world;
        public bool done; public string status = "";
        Material[] looks; Material roofM, roadM;

        public void Begin(CityWorld w, Material[] facades, Material roof, Material road)
        {
            world = w; looks = facades; roofM = roof; roadM = road;
            w.regions.Add(new Region { name = areaName, center = place, radius = halfSize + 80, runway = place + new Vector3(-halfSize - 60, 0, halfSize + 60), runwayYaw = 90, runwayLen = 360 });
            // the district's airstrip
            var rw = new MeshBuilder(); var r0 = place + new Vector3(-halfSize - 60, 0, halfSize + 60);
            rw.Plane(r0.x + 150, r0.z, 360, 36, 0.04f, 45, 4.5f); rw.ToObject("district runway", road, w.root, false);
            StartCoroutine(Load());
        }

        string CachePath { get { return Path.Combine(Application.persistentDataPath, string.Format(CultureInfo.InvariantCulture, "city3d_osm_{0:F4}_{1:F4}_{2}.json", lat, lon, (int)halfSize)); } }

        IEnumerator Load()
        {
            string json = null;
            try { if (File.Exists(CachePath)) json = File.ReadAllText(CachePath); } catch { }
            if (json == null)
            {
                status = "بنحمّل شوارع ومباني " + areaName + " الحقيقية…";
                double dLat = halfSize / 111320.0, dLon = halfSize / (111320.0 * Math.Cos(lat * Math.PI / 180));
                string bbox = string.Format(CultureInfo.InvariantCulture, "{0},{1},{2},{3}", lat - dLat, lon - dLon, lat + dLat, lon + dLon);
                string q = "[out:json][timeout:40];(way[\"building\"](" + bbox + ");way[\"highway\"](" + bbox + "););out geom;";
                using (var req = new UnityWebRequest("https://overpass-api.de/api/interpreter", "POST"))
                {
                    req.uploadHandler = new UploadHandlerRaw(Encoding.UTF8.GetBytes("data=" + UnityWebRequest.EscapeURL(q))); req.downloadHandler = new DownloadHandlerBuffer();
                    req.SetRequestHeader("Content-Type", "application/x-www-form-urlencoded");
                    req.timeout = 60;
                    yield return req.SendWebRequest();
                    if (req.result == UnityWebRequest.Result.Success) { json = req.downloadHandler.text; try { File.WriteAllText(CachePath, json); } catch { } }
                    else status = "النت مش متاح، هنبني الحي من غير الخريطة";
                }
            }
            if (json != null) { try { Build(json); } catch (Exception e) { Debug.LogWarning("City3D RealArea: " + e.Message); json = null; } }
            if (json == null) Fallback();
            done = true; if (status.StartsWith("بنحمّل")) status = "";
        }

        Vector3 Local(double la, double lo)
        {
            double x = (lo - lon) * 111320.0 * Math.Cos(lat * Math.PI / 180), z = (la - lat) * 111320.0;
            return place + new Vector3((float)x, 0, (float)z);
        }

        void Build(string json)
        {
            var data = Json.Parse(json) as Dictionary<string, object>;
            var els = data != null && data.ContainsKey("elements") ? data["elements"] as List<object> : null;
            if (els == null || els.Count == 0) throw new Exception("empty");
            var walls = new MeshBuilder[looks.Length]; for (int k = 0; k < walls.Length; k++) walls[k] = new MeshBuilder();
            var roofs = new MeshBuilder(); var roads = new MeshBuilder();
            int nb = 0;
            foreach (var o in els)
            {
                var e = o as Dictionary<string, object>; if (e == null || !e.ContainsKey("geometry")) continue;
                var tags = e.ContainsKey("tags") ? e["tags"] as Dictionary<string, object> : new Dictionary<string, object>();
                var geo = e["geometry"] as List<object>; var pts = new List<Vector3>();
                foreach (var g in geo) { var p = g as Dictionary<string, object>; if (p == null) continue; pts.Add(Local(Convert.ToDouble(p["lat"], CultureInfo.InvariantCulture), Convert.ToDouble(p["lon"], CultureInfo.InvariantCulture))); }
                if (pts.Count < 2) continue;
                if (tags.ContainsKey("building"))
                {
                    if (pts.Count < 4) continue;
                    if ((pts[0] - pts[pts.Count - 1]).sqrMagnitude < 0.01f) pts.RemoveAt(pts.Count - 1);
                    if (Area(pts) < 0) pts.Reverse();      // counter-clockwise seen from above
                    long id = e.ContainsKey("id") ? Convert.ToInt64(e["id"], CultureInfo.InvariantCulture) : nb;
                    float h = Height(tags, id);
                    int kind = (int)(Math.Abs(id * 2654435761L) % looks.Length);
                    float u = (Math.Abs(id * 40503L) % 8) / 8f, v0 = (Math.Abs(id * 9176L) % 8) / 8f;
                    Extrude(walls[kind], roofs, pts, h, u, v0);
                    nb++;
                }
                else if (tags.ContainsKey("highway"))
                {
                    string hw = tags["highway"] as string; float wd = RoadWidth(hw); if (wd <= 0) continue;
                    for (int k = 0; k + 1 < pts.Count; k++) Segment(roads, pts[k], pts[k + 1], wd);
                }
            }
            var root = new GameObject("Real district " + areaName).transform; root.SetParent(world.root, false);
            for (int k = 0; k < walls.Length; k++) if (walls[k].Count > 0) walls[k].ToObject("real walls " + k, looks[k], root, true, true);
            if (roofs.Count > 0) roofs.ToObject("real roofs", roofM, root, true);
            if (roads.Count > 0) roads.ToObject("real roads", roadM, root, false);
            status = nb > 0 ? "" : "مفيش مباني في البيانات";
        }

        static float Area(List<Vector3> p) { float a = 0; for (int i = 0; i < p.Count; i++) { var q = p[(i + 1) % p.Count]; a += p[i].x * q.z - q.x * p[i].z; } return a / 2; }
        static float Height(Dictionary<string, object> tags, long id)
        {
            float h;
            if (tags.ContainsKey("height") && float.TryParse(((string)tags["height"]).Replace("m", "").Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out h)) return Mathf.Clamp(h, 3, 300);
            if (tags.ContainsKey("building:levels") && float.TryParse((string)tags["building:levels"], NumberStyles.Float, CultureInfo.InvariantCulture, out h)) return Mathf.Clamp(h * 3.3f + 1, 3, 300);
            return 9 + (Math.Abs(id * 7919L) % 8) * 3.3f;      // downtown blocks: 3 to 10 floors
        }
        static float RoadWidth(string hw)
        {
            switch (hw)
            {
                case "motorway": case "trunk": return 22; case "primary": return 18; case "secondary": return 14; case "tertiary": return 11;
                case "residential": case "unclassified": case "living_street": return 8; case "service": return 5; case "pedestrian": case "footway": return 4;
            }
            return 0;
        }

        // walls go round the footprint so the windows continue round corners; the roof is ear-clipped
        void Extrude(MeshBuilder mb, MeshBuilder roofs, List<Vector3> pts, float h, float u, float v0)
        {
            float vt = v0 + h / 3.5f / 8f;
            for (int i = 0; i < pts.Count; i++)
            {
                var a = pts[i]; var b = pts[(i + 1) % pts.Count]; float len = Vector3.Distance(a, b), du = len / 4f / 8f;
                mb.Quad(a, b, b + Vector3.up * h, a + Vector3.up * h, new Vector2(u, v0), new Vector2(u + du, v0), new Vector2(u + du, vt), new Vector2(u, vt));
                u += du;
            }
            var tri = EarClip(pts); int baseV = roofs.v.Count;
            foreach (var p in pts) { roofs.v.Add(p + Vector3.up * h); roofs.n.Add(Vector3.up); roofs.uv.Add(new Vector2(p.x, p.z) * 0.1f); roofs.col.Add(Color.white); }
            for (int k = 0; k < tri.Count; k += 3) { roofs.t.Add(baseV + tri[k]); roofs.t.Add(baseV + tri[k + 2]); roofs.t.Add(baseV + tri[k + 1]); }
        }
        static List<int> EarClip(List<Vector3> p)
        {
            var idx = new List<int>(); for (int i = 0; i < p.Count; i++) idx.Add(i);
            var res = new List<int>(); int guard = p.Count * p.Count + 10;
            while (idx.Count > 3 && guard-- > 0)
            {
                bool cut = false;
                for (int i = 0; i < idx.Count; i++)
                {
                    int a = idx[(i + idx.Count - 1) % idx.Count], b = idx[i], c = idx[(i + 1) % idx.Count];
                    var A = p[a]; var B = p[b]; var Cc = p[c];
                    if ((B.x - A.x) * (Cc.z - A.z) - (Cc.x - A.x) * (B.z - A.z) <= 0) continue;   // reflex
                    bool inside = false;
                    foreach (var j in idx) { if (j == a || j == b || j == c) continue; if (InTri(p[j], A, B, Cc)) { inside = true; break; } }
                    if (inside) continue;
                    res.Add(a); res.Add(b); res.Add(c); idx.RemoveAt(i); cut = true; break;
                }
                if (!cut) break;
            }
            if (idx.Count == 3) { res.Add(idx[0]); res.Add(idx[1]); res.Add(idx[2]); }
            return res;
        }
        static bool InTri(Vector3 p, Vector3 a, Vector3 b, Vector3 c)
        {
            float d1 = (p.x - b.x) * (a.z - b.z) - (a.x - b.x) * (p.z - b.z), d2 = (p.x - c.x) * (b.z - c.z) - (b.x - c.x) * (p.z - c.z), d3 = (p.x - a.x) * (c.z - a.z) - (c.x - a.x) * (p.z - a.z);
            bool neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0; return !(neg && pos);
        }
        static void Segment(MeshBuilder mb, Vector3 a, Vector3 b, float w)
        {
            var d = b - a; if (d.sqrMagnitude < 0.01f) return; var s = Vector3.Cross(Vector3.up, d.normalized) * w / 2; float y = 0.05f, len = d.magnitude;
            mb.Quad(a - s + Vector3.up * y, a + s + Vector3.up * y, b + s + Vector3.up * y, b - s + Vector3.up * y, new Vector2(0, 0), new Vector2(1, 0), new Vector2(1, len / 8), new Vector2(0, len / 8));
        }

        // no data at all: a plain old quarter, still with every building different
        void Fallback()
        {
            var r = new Rng(4242); var walls = new MeshBuilder[looks.Length]; for (int k = 0; k < walls.Length; k++) walls[k] = new MeshBuilder();
            var roofs = new MeshBuilder();
            for (float x = -halfSize + 20; x < halfSize - 20; x += 34) for (float z = -halfSize + 20; z < halfSize - 20; z += 30)
                {
                    if (r.F() < 0.15f) continue;
                    var c = place + new Vector3(x + r.R(-4, 4), 0, z + r.R(-4, 4)); float w = r.R(12, 24), d = r.R(10, 22), h = r.R(9, 36);
                    var pts = new List<Vector3> { c + new Vector3(-w / 2, 0, -d / 2), c + new Vector3(w / 2, 0, -d / 2), c + new Vector3(w / 2, 0, d / 2), c + new Vector3(-w / 2, 0, d / 2) };
                    Extrude(walls[r.I(0, looks.Length)], roofs, pts, h, r.I(0, 8) / 8f, r.I(0, 8) / 8f);
                }
            var root = new GameObject("District " + areaName).transform; root.SetParent(world.root, false);
            for (int k = 0; k < walls.Length; k++) if (walls[k].Count > 0) walls[k].ToObject("walls " + k, looks[k], root, true, true);
            roofs.ToObject("roofs", roofM, root, true);
        }
    }

    // a small JSON reader (objects, arrays, strings, numbers, true/false/null)
    public static class Json
    {
        public static object Parse(string s) { int i = 0; return Val(s, ref i); }
        static void Ws(string s, ref int i) { while (i < s.Length && char.IsWhiteSpace(s[i])) i++; }
        static object Val(string s, ref int i)
        {
            Ws(s, ref i); if (i >= s.Length) return null; char c = s[i];
            if (c == '{')
            {
                var d = new Dictionary<string, object>(); i++;
                while (true) { Ws(s, ref i); if (s[i] == '}') { i++; break; } var k = Str(s, ref i); Ws(s, ref i); i++; d[k] = Val(s, ref i); Ws(s, ref i); if (s[i] == ',') { i++; continue; } if (s[i] == '}') { i++; break; } }
                return d;
            }
            if (c == '[')
            {
                var l = new List<object>(); i++;
                while (true) { Ws(s, ref i); if (s[i] == ']') { i++; break; } l.Add(Val(s, ref i)); Ws(s, ref i); if (s[i] == ',') { i++; continue; } if (s[i] == ']') { i++; break; } }
                return l;
            }
            if (c == '"') return Str(s, ref i);
            if (s.Length - i >= 4 && string.CompareOrdinal(s, i, "true", 0, 4) == 0) { i += 4; return true; }
            if (s.Length - i >= 5 && string.CompareOrdinal(s, i, "false", 0, 5) == 0) { i += 5; return false; }
            if (s.Length - i >= 4 && string.CompareOrdinal(s, i, "null", 0, 4) == 0) { i += 4; return null; }
            int st = i; while (i < s.Length && "+-0123456789.eE".IndexOf(s[i]) >= 0) i++;
            return double.Parse(s.Substring(st, i - st), CultureInfo.InvariantCulture);
        }
        static string Str(string s, ref int i)
        {
            var sb = new StringBuilder(); i++;
            while (i < s.Length && s[i] != '"')
            {
                if (s[i] == '\\')
                {
                    i++; char e = s[i];
                    if (e == 'u') { sb.Append((char)Convert.ToInt32(s.Substring(i + 1, 4), 16)); i += 4; }
                    else sb.Append(e == 'n' ? '\n' : e == 't' ? '\t' : e == 'r' ? '\r' : e == 'b' ? '\b' : e == 'f' ? '\f' : e);
                }
                else sb.Append(s[i]);
                i++;
            }
            i++; return sb.ToString();
        }
    }
}
