// City 3D for Aser World: shared numbers, materials, mesh helpers and Arabic text shaping.
// Numbers follow the web City 3D (games/city3d/world.js and main.js in the Sahra repo).
using System.Collections.Generic;
using System.Text;
using UnityEngine;
using UnityEngine.Rendering;

namespace AserCity3D
{
    public static class C
    {
        public const int N = 8;                 // blocks per side
        public const float B = 46f, R = 16f;    // block size, road width
        public const float P = B + R;           // 62
        public const float X0 = -248f;
        public static readonly float EDGE = X0 + R + N * P;   // 264
        public const float SEA_X = 300f;
        // airport: runway along x, south of the city
        public const float AIR_Z = 372f, AIR_X0 = -320f, AIR_X1 = 320f, AIR_W = 44f, AIR_TERM_Z = 318f;
        // the player's land (west), 20 m build cells
        public const float LAND_X0 = -500f, LAND_X1 = -300f, LAND_Z0 = -100f, LAND_Z1 = 100f, LAND_CELL = 20f;
        // the island far out in the sea
        public const float ISL_X = 2300f, ISL_Z = 0f, ISL_R = 300f, ISL_RUN_Z = 90f, ISL_RUN0 = 2120f, ISL_RUN1 = 2480f;
        // day: 16 real minutes
        public const float DAY = 16f * 60f;
        public const int CAFES = 30;
        public static int CafePrice(int id) { return 250 + id * 90; }
        public static int CafePay(int id) { return 4 + Mathf.RoundToInt(id * 0.9f); }
        public const float OFFLINE_CAP_MIN = 8f * 60f;
        public const float VOTE_EVERY = 6f * 60f;

        public static Rect Block(int i, int j)
        {
            float x0 = X0 + R + i * P, z0 = X0 + R + j * P;
            return new Rect(x0, z0, B, B);
        }
        public static float RoadCenter(int k) { return X0 + k * P + R / 2f; }
        public static string Special(int i, int j)
        {
            if (i == 3 && j == 3) return "council";
            if (i == 4 && j == 4) return "park";
            if (i == 3 && j == 4) return "plaza";
            if (i == 4 && j == 3) return "park2";
            return null;
        }
    }

    // a small seeded random so the city is the same every visit
    public class Rng
    {
        uint s;
        public Rng(uint seed) { s = seed == 0 ? 1u : seed; }
        public float F() { s ^= s << 13; s ^= s >> 17; s ^= s << 5; return (s & 0xFFFFFF) / 16777216f; }
        public float R(float a, float b) { return a + (b - a) * F(); }
        public int I(int a, int bExcl) { return a + Mathf.Min(bExcl - a - 1, (int)(F() * (bExcl - a))); }
    }

    // materials that work in URP (Aser World uses URP) and fall back to the built-in Standard shader
    public static class Mats
    {
        public static Material litTemplate, transparentTemplate, unlitTemplate;
        static Shader lit, unlit;
        static readonly Dictionary<string, Material> cache = new Dictionary<string, Material>();

        static Shader Lit()
        {
            if (lit) return lit;
            if (litTemplate) return lit = litTemplate.shader;
            lit = Shader.Find("Universal Render Pipeline/Lit");
            if (!lit) lit = Shader.Find("Standard");
            return lit;
        }
        public static bool IsURP { get { var s = Lit(); return s && s.name.StartsWith("Universal"); } }

        public static Material Make(Color col, float smooth = 0.3f, float metal = 0f, Texture tex = null, Vector2? tile = null)
        {
            Material m = litTemplate ? new Material(litTemplate) : new Material(Lit());
            SetColor(m, col);
            if (tex) SetTex(m, tex, tile ?? Vector2.one);
            m.SetFloat("_Smoothness", smooth); m.SetFloat("_Glossiness", smooth);
            m.SetFloat("_Metallic", metal);
            m.enableInstancing = true;
            return m;
        }
        public static Material Cached(string key, Color col, float smooth = 0.3f, float metal = 0f)
        {
            Material m;
            if (!cache.TryGetValue(key, out m) || !m) { m = Make(col, smooth, metal); m.name = key; cache[key] = m; }
            return m;
        }
        public static void SetColor(Material m, Color c) { m.SetColor("_BaseColor", c); m.SetColor("_Color", c); }
        public static void SetTex(Material m, Texture t, Vector2 tile)
        {
            m.SetTexture("_BaseMap", t); m.SetTexture("_MainTex", t);
            m.SetTextureScale("_BaseMap", tile); m.SetTextureScale("_MainTex", tile);
        }
        public static void Emission(Material m, Color c, Texture map = null)
        {
            m.EnableKeyword("_EMISSION");
            m.globalIlluminationFlags = MaterialGlobalIlluminationFlags.RealtimeEmissive;
            m.SetColor("_EmissionColor", c);
            if (map) m.SetTexture("_EmissionMap", map);
        }
        public static Material Glow(Color c, float power)
        {
            var m = Make(Color.black, 0.5f);
            Emission(m, c * power);
            return m;
        }
        public static Material Transparent(Color c, float smooth = 0.95f)
        {
            Material m;
            if (transparentTemplate) m = new Material(transparentTemplate);
            else
            {
                m = new Material(Lit());
                // URP Lit as transparent
                m.SetFloat("_Surface", 1f); m.SetFloat("_Blend", 0f);
                m.SetOverrideTag("RenderType", "Transparent");
                m.SetInt("_SrcBlend", (int)BlendMode.SrcAlpha); m.SetInt("_DstBlend", (int)BlendMode.OneMinusSrcAlpha);
                m.SetInt("_ZWrite", 0); m.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
                // Standard as fade
                m.SetFloat("_Mode", 2f); m.EnableKeyword("_ALPHABLEND_ON");
                m.renderQueue = (int)RenderQueue.Transparent;
            }
            SetColor(m, c);
            m.SetFloat("_Smoothness", smooth); m.SetFloat("_Glossiness", smooth);
            return m;
        }
        public static Material Unlit(Color c)
        {
            if (unlitTemplate) { var u = new Material(unlitTemplate); SetColor(u, c); return u; }
            if (!unlit) unlit = Shader.Find("Universal Render Pipeline/Unlit");
            if (!unlit) unlit = Shader.Find("Unlit/Color");
            var m = new Material(unlit ? unlit : Lit()); SetColor(m, c); return m;
        }
    }

    // procedural textures (no image files needed)
    public static class Tex
    {
        public static Texture2D Noise(int size, Color a, float amount, uint seed, float blotches = 0f)
        {
            var t = new Texture2D(size, size, TextureFormat.RGBA32, true);
            var r = new Rng(seed); var px = new Color[size * size];
            for (int i = 0; i < px.Length; i++) { float n = (r.F() - 0.5f) * amount; px[i] = new Color(a.r + n, a.g + n, a.b + n, 1); }
            int k = (int)(blotches * 40);
            for (int b = 0; b < k; b++)
            {
                int cx = r.I(0, size), cy = r.I(0, size), rad = r.I(size / 30, size / 8); float d = (r.F() - 0.5f) * 0.16f;
                for (int y = -rad; y <= rad; y++) for (int x = -rad; x <= rad; x++)
                    {
                        if (x * x + y * y > rad * rad) continue;
                        int ix = (cx + x + size) % size, iy = (cy + y + size) % size; var c = px[iy * size + ix];
                        px[iy * size + ix] = new Color(c.r + d, c.g + d, c.b + d, 1);
                    }
            }
            t.SetPixels(px); t.wrapMode = TextureWrapMode.Repeat; t.anisoLevel = 8; t.Apply(true);
            return t;
        }

        // a facade: windows with frames and floor lines. emission = lit windows at night.
        // Each look has 8x8 cells; every building gets its own UV offset so neighbours never show the same pattern.
        public static void Facade(int kind, uint seed, out Texture2D map, out Texture2D glow)
        {
            Color[] wall = { Hex("c9c0b0"), Hex("7f8a96"), Hex("a8572f"), Hex("2a3a4c"), Hex("e8e2d6"), Hex("b8935f") };
            Color[] glass = { Hex("1c2a38"), Hex("16222f"), Hex("1a1f26"), Hex("3b6c92"), Hex("22303d"), Hex("1e2b33") };
            Color[] frame = { Hex("8a8273"), Hex("4d5864"), Hex("5e2f1a"), Hex("1a2430"), Hex("b8b0a2"), Hex("7a5a33") };
            const int S = 256, cells = 8, c = S / cells;
            map = new Texture2D(S, S, TextureFormat.RGBA32, true);
            glow = new Texture2D(S, S, TextureFormat.RGBA32, true);
            var r = new Rng(seed);
            var px = new Color[S * S]; var gx = new Color[S * S];
            for (int i = 0; i < px.Length; i++) { float n = (r.F() - 0.5f) * 0.06f; var w = wall[kind]; px[i] = new Color(w.r + n, w.g + n, w.b + n, 1); gx[i] = Color.black; }
            bool tower = kind == 3;
            for (int cy = 0; cy < cells; cy++) for (int cx = 0; cx < cells; cx++)
                {
                    int gw = tower ? (int)(c * 0.94f) : (int)(c * 0.56f), gh = tower ? (int)(c * 0.86f) : (int)(c * 0.62f);
                    int ox = cx * c + (c - gw) / 2, oy = cy * c + (c - gh) / 2;
                    bool lit = r.F() < 0.26f; float warm = r.F();
                    Color lc = warm < 0.85f ? Color.HSVToRGB((38 + warm * 10) / 360f, 0.75f, 1f) : Hex("b8d8ff");
                    lc *= 0.6f + r.F() * 0.4f;
                    for (int y = oy - 2; y < oy + gh + 2; y++) for (int x = ox - 2; x < ox + gw + 2; x++)
                        {
                            int idx = y * S + x; if (idx < 0 || idx >= px.Length) continue;
                            bool inside = x >= ox && x < ox + gw && y >= oy && y < oy + gh;
                            if (!inside) { px[idx] = frame[kind]; continue; }
                            float t = (x - ox) / (float)gw;
                            var g = Color.Lerp(glass[kind], Hex("4d6d8a"), Mathf.Sin(t * Mathf.PI) * 0.55f);
                            if (t < 0.4f) g += new Color(0.05f, 0.05f, 0.05f);
                            if (!tower && Mathf.Abs(x - (ox + gw / 2)) < 1) g = frame[kind];
                            px[idx] = g; if (lit) gx[idx] = lc;
                        }
                }
            for (int fy = 1; fy < cells; fy++) for (int x = 0; x < S; x++) for (int d = -1; d <= 1; d++) { int idx = (fy * c + d) * S + x; px[idx] *= 0.82f; px[idx].a = 1; }
            map.SetPixels(px); glow.SetPixels(gx);
            map.wrapMode = glow.wrapMode = TextureWrapMode.Repeat; map.anisoLevel = 8;
            map.Apply(true); glow.Apply(true);
        }
        public static Color Hex(string h) { Color c; ColorUtility.TryParseHtmlString("#" + h, out c); return c; }
    }

    // building meshes by hand so UVs keep windows at real size and every building starts at its own cell
    public class MeshBuilder
    {
        public readonly List<Vector3> v = new List<Vector3>();
        public readonly List<Vector3> n = new List<Vector3>();
        public readonly List<Vector2> uv = new List<Vector2>();
        public readonly List<Color> col = new List<Color>();
        public readonly List<int> t = new List<int>();
        public Color tint = Color.white;

        public void Quad(Vector3 a, Vector3 b, Vector3 c, Vector3 d, Vector2 ua, Vector2 ub, Vector2 uc, Vector2 ud)
        {
            int i = v.Count; var nr = Vector3.Cross(d - a, b - a).normalized;   // triangles a,d,c and a,c,b are the front
            v.Add(a); v.Add(b); v.Add(c); v.Add(d);
            for (int k = 0; k < 4; k++) { n.Add(nr); col.Add(tint); }
            uv.Add(ua); uv.Add(ub); uv.Add(uc); uv.Add(ud);
            t.Add(i); t.Add(i + 3); t.Add(i + 2); t.Add(i); t.Add(i + 2); t.Add(i + 1);
        }
        // a box; walls get facade UVs (cell = 4 m wide, 3.5 m tall) starting at u0,v0; top gets roofUV
        public void Box(Vector3 center, Vector3 size, float u0 = 0, float v0 = 0, float cellW = 4f, float cellH = 3.5f, bool top = true, bool bottom = false)
        {
            float x0 = center.x - size.x / 2, x1 = center.x + size.x / 2, y0 = center.y - size.y / 2, y1 = center.y + size.y / 2, z0 = center.z - size.z / 2, z1 = center.z + size.z / 2;
            float vb = v0, vt = v0 + size.y / cellH / 8f;
            float u = u0;
            // walk round the building so windows continue round corners
            System.Action<Vector3, Vector3, float> wall = (p0, p1, len) =>
            {
                float du = len / cellW / 8f;
                Quad(new Vector3(p0.x, y0, p0.z), new Vector3(p1.x, y0, p1.z), new Vector3(p1.x, y1, p1.z), new Vector3(p0.x, y1, p0.z),
                     new Vector2(u, vb), new Vector2(u + du, vb), new Vector2(u + du, vt), new Vector2(u, vt));
                u += du;
            };
            wall(new Vector3(x0, 0, z0), new Vector3(x1, 0, z0), size.x);
            wall(new Vector3(x1, 0, z0), new Vector3(x1, 0, z1), size.z);
            wall(new Vector3(x1, 0, z1), new Vector3(x0, 0, z1), size.x);
            wall(new Vector3(x0, 0, z1), new Vector3(x0, 0, z0), size.z);
            if (top) Quad(new Vector3(x0, y1, z0), new Vector3(x1, y1, z0), new Vector3(x1, y1, z1), new Vector3(x0, y1, z1), Vector2.zero, Vector2.zero, Vector2.zero, Vector2.zero);
            if (bottom) Quad(new Vector3(x0, y0, z0), new Vector3(x0, y0, z1), new Vector3(x1, y0, z1), new Vector3(x1, y0, z0), Vector2.zero, Vector2.zero, Vector2.zero, Vector2.zero);
        }
        public void Plane(float cx, float cz, float sx, float sz, float y, float tileX = 1, float tileZ = 1)
        {
            Quad(new Vector3(cx - sx / 2, y, cz - sz / 2), new Vector3(cx + sx / 2, y, cz - sz / 2), new Vector3(cx + sx / 2, y, cz + sz / 2), new Vector3(cx - sx / 2, y, cz + sz / 2),
                 new Vector2(0, 0), new Vector2(tileX, 0), new Vector2(tileX, tileZ), new Vector2(0, tileZ));
        }
        public void Add(Mesh m, Matrix4x4 tr)
        {
            int baseV = v.Count; var mv = m.vertices; var mn = m.normals; var mu = m.uv; var mt = m.triangles;
            for (int i = 0; i < mv.Length; i++)
            {
                v.Add(tr.MultiplyPoint3x4(mv[i])); n.Add(mn.Length > i ? tr.MultiplyVector(mn[i]).normalized : Vector3.up);
                uv.Add(mu.Length > i ? mu[i] : Vector2.zero); col.Add(tint);
            }
            bool flip = tr.determinant < 0;
            for (int i = 0; i < mt.Length; i += 3)
            {
                if (flip) { t.Add(baseV + mt[i]); t.Add(baseV + mt[i + 2]); t.Add(baseV + mt[i + 1]); }
                else { t.Add(baseV + mt[i]); t.Add(baseV + mt[i + 1]); t.Add(baseV + mt[i + 2]); }
            }
        }
        public int Count { get { return v.Count; } }
        public Mesh ToMesh(string name)
        {
            var m = new Mesh { name = name };
            if (v.Count > 65000) m.indexFormat = IndexFormat.UInt32;
            m.SetVertices(v); m.SetNormals(n); m.SetUVs(0, uv); m.SetColors(col); m.SetTriangles(t, 0);
            m.RecalculateBounds(); m.RecalculateTangents();
            return m;
        }
        public GameObject ToObject(string name, Material mat, Transform parent, bool shadows = true, bool collider = false)
        {
            var go = new GameObject(name); go.transform.SetParent(parent, false);
            go.AddComponent<MeshFilter>().sharedMesh = ToMesh(name);
            var mr = go.AddComponent<MeshRenderer>(); mr.sharedMaterial = mat;
            mr.shadowCastingMode = shadows ? ShadowCastingMode.On : ShadowCastingMode.Off;
            if (collider) go.AddComponent<MeshCollider>().sharedMesh = go.GetComponent<MeshFilter>().sharedMesh;
            go.isStatic = true;
            return go;
        }
    }

    // primitives as meshes, cached
    public static class Prim
    {
        static readonly Dictionary<PrimitiveType, Mesh> cache = new Dictionary<PrimitiveType, Mesh>();
        public static Mesh Get(PrimitiveType p)
        {
            Mesh m;
            if (cache.TryGetValue(p, out m) && m) return m;
            var go = GameObject.CreatePrimitive(p); m = go.GetComponent<MeshFilter>().sharedMesh;
            Object.Destroy(go); cache[p] = m; return m;
        }
        // a child object with a primitive shape and no collider
        public static Transform Part(Transform parent, PrimitiveType p, Vector3 pos, Vector3 scale, Material mat, Vector3? euler = null, bool shadows = true)
        {
            var go = new GameObject(p.ToString()); go.transform.SetParent(parent, false);
            go.transform.localPosition = pos; go.transform.localScale = scale;
            if (euler.HasValue) go.transform.localEulerAngles = euler.Value;
            go.AddComponent<MeshFilter>().sharedMesh = Get(p);
            var mr = go.AddComponent<MeshRenderer>(); mr.sharedMaterial = mat;
            mr.shadowCastingMode = shadows ? ShadowCastingMode.On : ShadowCastingMode.Off;
            return go.transform;
        }
    }

    // Arabic shaping for Unity's text (joins letters and orders them right to left)
    public static class Ar
    {
        // isolated, final, initial, medial
        static readonly Dictionary<char, char[]> F = new Dictionary<char, char[]>
        {
            {'ء', new[]{'\uFE80','\uFE80','\uFE80','\uFE80'}}, {'آ', new[]{'\uFE81','\uFE82','\uFE81','\uFE82'}},
            {'أ', new[]{'\uFE83','\uFE84','\uFE83','\uFE84'}}, {'ؤ', new[]{'\uFE85','\uFE86','\uFE85','\uFE86'}},
            {'إ', new[]{'\uFE87','\uFE88','\uFE87','\uFE88'}}, {'ئ', new[]{'\uFE89','\uFE8A','\uFE8B','\uFE8C'}},
            {'ا', new[]{'\uFE8D','\uFE8E','\uFE8D','\uFE8E'}}, {'ب', new[]{'\uFE8F','\uFE90','\uFE91','\uFE92'}},
            {'ة', new[]{'\uFE93','\uFE94','\uFE93','\uFE94'}}, {'ت', new[]{'\uFE95','\uFE96','\uFE97','\uFE98'}},
            {'ث', new[]{'\uFE99','\uFE9A','\uFE9B','\uFE9C'}}, {'ج', new[]{'\uFE9D','\uFE9E','\uFE9F','\uFEA0'}},
            {'ح', new[]{'\uFEA1','\uFEA2','\uFEA3','\uFEA4'}}, {'خ', new[]{'\uFEA5','\uFEA6','\uFEA7','\uFEA8'}},
            {'د', new[]{'\uFEA9','\uFEAA','\uFEA9','\uFEAA'}}, {'ذ', new[]{'\uFEAB','\uFEAC','\uFEAB','\uFEAC'}},
            {'ر', new[]{'\uFEAD','\uFEAE','\uFEAD','\uFEAE'}}, {'ز', new[]{'\uFEAF','\uFEB0','\uFEAF','\uFEB0'}},
            {'س', new[]{'\uFEB1','\uFEB2','\uFEB3','\uFEB4'}}, {'ش', new[]{'\uFEB5','\uFEB6','\uFEB7','\uFEB8'}},
            {'ص', new[]{'\uFEB9','\uFEBA','\uFEBB','\uFEBC'}}, {'ض', new[]{'\uFEBD','\uFEBE','\uFEBF','\uFEC0'}},
            {'ط', new[]{'\uFEC1','\uFEC2','\uFEC3','\uFEC4'}}, {'ظ', new[]{'\uFEC5','\uFEC6','\uFEC7','\uFEC8'}},
            {'ع', new[]{'\uFEC9','\uFECA','\uFECB','\uFECC'}}, {'غ', new[]{'\uFECD','\uFECE','\uFECF','\uFED0'}},
            {'ف', new[]{'\uFED1','\uFED2','\uFED3','\uFED4'}}, {'ق', new[]{'\uFED5','\uFED6','\uFED7','\uFED8'}},
            {'ك', new[]{'\uFED9','\uFEDA','\uFEDB','\uFEDC'}}, {'ل', new[]{'\uFEDD','\uFEDE','\uFEDF','\uFEE0'}},
            {'م', new[]{'\uFEE1','\uFEE2','\uFEE3','\uFEE4'}}, {'ن', new[]{'\uFEE5','\uFEE6','\uFEE7','\uFEE8'}},
            {'ه', new[]{'\uFEE9','\uFEEA','\uFEEB','\uFEEC'}}, {'و', new[]{'\uFEED','\uFEEE','\uFEED','\uFEEE'}},
            {'ى', new[]{'\uFEEF','\uFEF0','\uFEEF','\uFEF0'}}, {'ي', new[]{'\uFEF1','\uFEF2','\uFEF3','\uFEF4'}},
            {'پ', new[]{'\uFB56','\uFB57','\uFB58','\uFB59'}}, {'چ', new[]{'\uFB7A','\uFB7B','\uFB7C','\uFB7D'}},
            {'گ', new[]{'\uFB92','\uFB93','\uFB94','\uFB95'}}, {'ک', new[]{'\uFED9','\uFEDA','\uFEDB','\uFEDC'}}, {'ی', new[]{'\uFEEF','\uFEF0','\uFEF3','\uFEF4'}},
        };
        static readonly HashSet<char> rightOnly = new HashSet<char>("ءآأؤإادذرزوةى");
        static bool IsAr(char c) { return F.ContainsKey(c); }
        static bool Harakah(char c) { return c >= '\u064B' && c <= '\u065F'; }
        static bool JoinsNext(char c) { return IsAr(c) && !rightOnly.Contains(c); }

        public static string S(string s)
        {
            if (string.IsNullOrEmpty(s)) return s;
            var lines = s.Split('\n');
            for (int i = 0; i < lines.Length; i++) lines[i] = Line(lines[i]);
            return string.Join("\n", lines);
        }
        static string Line(string s)
        {
            bool any = false; foreach (var ch in s) if (IsAr(ch)) { any = true; break; }
            if (!any) return s;
            // 1) contextual forms
            var chars = new List<char>();
            foreach (var ch in s) if (!Harakah(ch) && ch != '\u0640') chars.Add(ch);
            var shaped = new StringBuilder();
            for (int i = 0; i < chars.Count; i++)
            {
                char c = chars[i];
                if (!IsAr(c)) { shaped.Append(c); continue; }
                char prev = i > 0 ? chars[i - 1] : ' ', next = i + 1 < chars.Count ? chars[i + 1] : ' ';
                if (c == 'ل' && (next == 'ا' || next == 'أ' || next == 'إ' || next == 'آ'))
                {
                    bool pj = JoinsNext(prev);
                    char lig = next == 'ا' ? (pj ? '\uFEFC' : '\uFEFB') : next == 'أ' ? (pj ? '\uFEF8' : '\uFEF7') : next == 'إ' ? (pj ? '\uFEFA' : '\uFEF9') : (pj ? '\uFEF6' : '\uFEF5');
                    shaped.Append(lig); i++; continue;
                }
                bool joinPrev = JoinsNext(prev), joinNext = JoinsNext(c) && IsAr(next);
                int form = joinPrev && joinNext ? 3 : joinPrev ? 1 : joinNext ? 2 : 0;
                shaped.Append(form == 0 ? c : F[c][form]);   // isolated = the plain letter (every Arabic font has it)
            }
            // 2) visual order: reverse, but keep runs of Latin letters and digits left to right
            var str = shaped.ToString(); var outp = new StringBuilder(); int k = str.Length - 1;
            while (k >= 0)
            {
                char ch = str[k];
                if (char.IsLetterOrDigit(ch) && ch < '\u0600' || ch >= '0' && ch <= '9')
                {
                    int end = k; while (k >= 0 && (str[k] < '\u0600' && (char.IsLetterOrDigit(str[k]) || str[k] == '.' || str[k] == ',' || str[k] == ':' || str[k] == '%' || str[k] == '+' || str[k] == '-' || str[k] == '/'))) k--;
                    outp.Append(str, k + 1, end - k);
                }
                else
                {
                    switch (ch) { case '(': ch = ')'; break; case ')': ch = '('; break; case '[': ch = ']'; break; case ']': ch = '['; break; case '«': ch = '»'; break; case '»': ch = '«'; break; }
                    outp.Append(ch); k--;
                }
            }
            return outp.ToString();
        }
    }
}
