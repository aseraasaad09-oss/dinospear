// Models for City 3D made in code: people with real body proportions, cars, the plane, trees and the night creature.
// People: head is 1/7.5 of the height, a neck, shoulders wider than hips, a small belly only on the older looks,
// arms reach mid-thigh. They walk with swinging arms and legs and turn their head when they stop.
using UnityEngine;

namespace AserCity3D
{
    public class Person : MonoBehaviour
    {
        public enum Look { Man, Man2, Galabeya, Woman, Woman2, Thief }
        public Look look;
        public float speed;          // m/s, drives the walk
        public bool lookAround;
        Transform hips, chest, head, armL, armR, legL, legR, foreL, foreR, shinL, shinR;
        float phase, headT, hipBase;

        static readonly Color[] skins = { Tex.Hex("e0b48c"), Tex.Hex("c68e5f"), Tex.Hex("8d5a3b"), Tex.Hex("f1cba8") };

        public static Person Make(Transform parent, Look look, int seed)
        {
            var r = new Rng((uint)(seed * 7919 + 13));
            var root = new GameObject("Person_" + look); root.transform.SetParent(parent, false);
            var p = root.AddComponent<Person>(); p.look = look; p.Build(r); return p;
        }

        void Build(Rng r)
        {
            float H = look == Look.Woman || look == Look.Woman2 ? r.R(1.60f, 1.70f) : r.R(1.70f, 1.84f);
            float u = H / 7.5f;                       // one head
            Color skin = skins[r.I(0, skins.Length)];
            Color top, bottom, shoe = Tex.Hex("2a2522"), hair = r.F() < 0.8f ? Tex.Hex("1d1712") : Tex.Hex("5a4030");
            bool robe = look == Look.Galabeya, dress = look == Look.Woman2, scarf = look == Look.Woman || look == Look.Woman2;
            float belly = look == Look.Galabeya ? 0.05f : look == Look.Man2 ? 0.035f : 0f;   // small, never a ball
            switch (look)
            {
                case Look.Man: top = Color.HSVToRGB(r.F(), 0.45f, 0.55f); bottom = Tex.Hex("2b3a55"); break;
                case Look.Man2: top = Tex.Hex("e8e4da"); bottom = Tex.Hex("4a4038"); break;
                case Look.Galabeya: top = r.F() < 0.5f ? Tex.Hex("d9d2c2") : Tex.Hex("5c6b73"); bottom = top; break;
                case Look.Woman: top = Color.HSVToRGB(r.F(), 0.4f, 0.6f); bottom = Tex.Hex("2d2d3a"); break;
                case Look.Woman2: top = Color.HSVToRGB(r.F(), 0.35f, 0.45f); bottom = top; break;
                default: top = Tex.Hex("1a1a1d"); bottom = Tex.Hex("232327"); skin = Tex.Hex("8a6a55"); break;
            }
            Material mSkin = Mats.Cached("skin" + skin, skin, 0.35f), mTop = Mats.Cached("cloth" + top, top, 0.15f), mBot = Mats.Cached("cloth" + bottom, bottom, 0.15f);
            Material mShoe = Mats.Cached("shoe", shoe, 0.4f), mHair = Mats.Cached("hair" + hair, hair, 0.25f), mEye = Mats.Cached("eye", Tex.Hex("111111"), 0.8f);
            Material mScarf = Mats.Cached("scarf" + top, Color.Lerp(top, Color.white, 0.25f), 0.15f);

            float legLen = u * 4f, hipY = legLen, shoulderY = u * 6.2f, neckY = u * 6.45f;
            float shoulderW = u * 2.0f * (look == Look.Woman || look == Look.Woman2 ? 0.88f : 1f), hipW = u * 1.45f;

            hips = Node("hips", transform, new Vector3(0, hipY, 0)); hipBase = hipY;
            chest = Node("chest", hips, new Vector3(0, u * 0.9f, 0));
            // torso: pelvis + belly + chest, tapered
            Prim.Part(hips, PrimitiveType.Capsule, new Vector3(0, u * 0.2f, 0), new Vector3(hipW, u * 0.55f, u * 1.0f), robe || dress ? mTop : mBot);
            Prim.Part(chest, PrimitiveType.Capsule, new Vector3(0, u * 0.05f, belly), new Vector3(hipW * 0.98f + belly, u * 0.6f, u * 1.0f + belly * 2), mTop);
            Prim.Part(chest, PrimitiveType.Capsule, new Vector3(0, u * 0.85f, 0), new Vector3(shoulderW * 0.82f, u * 0.75f, u * 1.0f), mTop);
            // neck + head (egg shaped, not a ball), nose, eyes, ears, hair
            var neck = Prim.Part(chest, PrimitiveType.Cylinder, new Vector3(0, neckY - hipY - u * 0.9f + u * 0.05f, 0), new Vector3(u * 0.42f, u * 0.25f, u * 0.42f), scarf ? mScarf : mSkin);
            head = Node("head", chest, new Vector3(0, neckY - hipY - u * 0.9f + u * 0.25f, 0));
            Prim.Part(head, PrimitiveType.Sphere, new Vector3(0, u * 0.5f, 0), new Vector3(u * 0.78f, u * 1.0f, u * 0.88f), mSkin);
            Prim.Part(head, PrimitiveType.Sphere, new Vector3(0, u * 0.18f, u * 0.12f), new Vector3(u * 0.6f, u * 0.38f, u * 0.62f), mSkin);   // jaw
            Prim.Part(head, PrimitiveType.Cube, new Vector3(0, u * 0.45f, u * 0.43f), new Vector3(u * 0.09f, u * 0.2f, u * 0.12f), mSkin, new Vector3(-12, 0, 0));
            for (int s = -1; s <= 1; s += 2)
            {
                Prim.Part(head, PrimitiveType.Sphere, new Vector3(s * u * 0.16f, u * 0.6f, u * 0.39f), Vector3.one * u * 0.09f, mEye, null, false);
                Prim.Part(head, PrimitiveType.Sphere, new Vector3(s * u * 0.39f, u * 0.5f, 0), new Vector3(u * 0.08f, u * 0.2f, u * 0.14f), mSkin);
            }
            if (scarf) Prim.Part(head, PrimitiveType.Sphere, new Vector3(0, u * 0.52f, -u * 0.04f), new Vector3(u * 0.92f, u * 1.12f, u * 0.98f), mScarf);
            else if (look == Look.Thief) Prim.Part(head, PrimitiveType.Sphere, new Vector3(0, u * 0.58f, -u * 0.04f), new Vector3(u * 0.86f, u * 0.96f, u * 0.94f), mTop);
            else Prim.Part(head, PrimitiveType.Sphere, new Vector3(0, u * 0.72f, -u * 0.06f), new Vector3(u * 0.82f, u * 0.6f, u * 0.86f), mHair);
            if (look == Look.Galabeya) Prim.Part(head, PrimitiveType.Cylinder, new Vector3(0, u * 1.0f, -u * 0.02f), new Vector3(u * 0.8f, u * 0.08f, u * 0.86f), Mats.Cached("cap", Tex.Hex("efeae0"), 0.1f));

            // arms: upper + fore, hands at mid-thigh
            float armLen = u * 3.1f;
            armL = Limb("armL", chest, new Vector3(-shoulderW / 2, u * 1.05f, 0), armLen * 0.5f, u * 0.32f, mTop, mSkin, out foreL);
            armR = Limb("armR", chest, new Vector3(shoulderW / 2, u * 1.05f, 0), armLen * 0.5f, u * 0.32f, mTop, mSkin, out foreR);
            // legs: thigh + shin + shoe
            legL = Limb("legL", hips, new Vector3(-hipW * 0.28f, 0, 0), legLen * 0.5f, u * 0.42f, robe || dress ? mTop : mBot, robe || dress ? mTop : mBot, out shinL);
            legR = Limb("legR", hips, new Vector3(hipW * 0.28f, 0, 0), legLen * 0.5f, u * 0.42f, robe || dress ? mTop : mBot, robe || dress ? mTop : mBot, out shinR);
            Prim.Part(shinL, PrimitiveType.Cube, new Vector3(0, -legLen * 0.5f + u * 0.07f, u * 0.12f), new Vector3(u * 0.36f, u * 0.16f, u * 0.75f), mShoe);
            Prim.Part(shinR, PrimitiveType.Cube, new Vector3(0, -legLen * 0.5f + u * 0.07f, u * 0.12f), new Vector3(u * 0.36f, u * 0.16f, u * 0.75f), mShoe);
            // the galabeya and the long dress: a cone of cloth over the legs
            if (robe || dress) Prim.Part(hips, PrimitiveType.Cylinder, new Vector3(0, -legLen * 0.45f, 0), new Vector3(hipW * 1.25f, legLen * 0.47f, u * 1.25f), mTop);
        }
        static Transform Node(string n, Transform parent, Vector3 pos) { var t = new GameObject(n).transform; t.SetParent(parent, false); t.localPosition = pos; return t; }
        Transform Limb(string n, Transform parent, Vector3 at, float seg, float thick, Material upper, Material lower, out Transform fore)
        {
            var j = Node(n, parent, at);
            Prim.Part(j, PrimitiveType.Capsule, new Vector3(0, -seg / 2, 0), new Vector3(thick, seg / 2 + thick * 0.2f, thick), upper);
            fore = Node(n + "2", j, new Vector3(0, -seg, 0));
            Prim.Part(fore, PrimitiveType.Capsule, new Vector3(0, -seg / 2, 0), new Vector3(thick * 0.85f, seg / 2 + thick * 0.2f, thick * 0.85f), lower);
            return j;
        }

        void Update()
        {
            float s = Mathf.Clamp(speed, 0, 9), run = Mathf.InverseLerp(2.5f, 6f, s);
            phase += Time.deltaTime * (s > 0.1f ? 2.2f + s * 1.2f : 0);
            float sw = s > 0.1f ? Mathf.Lerp(28, 52, run) : 0, a = Mathf.Sin(phase) * sw;
            if (legL) { legL.localEulerAngles = new Vector3(a, 0, 0); legR.localEulerAngles = new Vector3(-a, 0, 0); }
            if (shinL) { shinL.localEulerAngles = new Vector3(Mathf.Max(0, -Mathf.Sin(phase)) * sw * 1.1f, 0, 0); shinR.localEulerAngles = new Vector3(Mathf.Max(0, Mathf.Sin(phase)) * sw * 1.1f, 0, 0); }
            if (armL) { armL.localEulerAngles = new Vector3(-a * 0.8f, 0, -6); armR.localEulerAngles = new Vector3(a * 0.8f, 0, 6); }
            if (foreL) { foreL.localEulerAngles = new Vector3(-12 - run * 60, 0, 0); foreR.localEulerAngles = new Vector3(-12 - run * 60, 0, 0); }
            if (hips) { var hp = hips.localPosition; hp.y = hipBase + (s > 0.1f ? Mathf.Abs(Mathf.Cos(phase)) * 0.035f - 0.02f : 0); hips.localPosition = hp; }
            if (chest) chest.localEulerAngles = new Vector3(run * 12, Mathf.Sin(phase) * 4, 0);
            if (head)
            {
                if (lookAround && s < 0.1f) { headT += Time.deltaTime; head.localEulerAngles = new Vector3(0, Mathf.Sin(headT * 0.9f) * 50, 0); }
                else head.localEulerAngles = Vector3.Lerp(head.localEulerAngles.y > 180 ? head.localEulerAngles - new Vector3(0, 360, 0) : head.localEulerAngles, Vector3.zero, Time.deltaTime * 4);
            }
        }
    }

    public static class Models
    {
        // a car: body, glass cabin, wheels, head and tail lights. Nose points +Z.
        public static Transform Car(Transform parent, Color color, bool taxi, out Transform[] wheels, out Light[] heads, out Material headMat)
        {
            var g = new GameObject(taxi ? "Taxi" : "Car").transform; g.SetParent(parent, false);
            var paint = Mats.Make(color, 0.82f, 0.55f); var glass = Mats.Cached("carglass", Tex.Hex("0d1820"), 0.95f, 0.3f);
            var tyre = Mats.Cached("tyre", Tex.Hex("151515"), 0.1f); var rim = Mats.Cached("rim", Tex.Hex("c8c8c8"), 0.8f, 1f);
            float L = taxi ? 4.6f : 4.3f;
            Prim.Part(g, PrimitiveType.Cube, new Vector3(0, 0.72f, 0), new Vector3(1.9f, 0.62f, L), paint);
            Prim.Part(g, PrimitiveType.Cube, new Vector3(0, 0.52f, 0), new Vector3(1.94f, 0.22f, L + 0.06f), Mats.Cached("trim", Tex.Hex("1c1c1c"), 0.3f));
            Prim.Part(g, PrimitiveType.Cube, new Vector3(0, 1.28f, -0.15f), new Vector3(1.66f, 0.58f, L * 0.5f), glass);
            Prim.Part(g, PrimitiveType.Cube, new Vector3(0, 1.6f, -0.15f), new Vector3(1.6f, 0.1f, L * 0.42f), paint);
            if (taxi)
            {
                Prim.Part(g, PrimitiveType.Cube, new Vector3(0, 1.78f, -0.15f), new Vector3(0.8f, 0.25f, 0.3f), Mats.Glow(Tex.Hex("ffd34d"), 2f));
                Prim.Part(g, PrimitiveType.Cube, new Vector3(0, 0.75f, 0), new Vector3(1.92f, 0.12f, L * 0.9f), Mats.Cached("taxichk", Tex.Hex("111111"), 0.4f));
            }
            wheels = new Transform[4]; int k = 0;
            foreach (var w in new[] { new Vector2(-0.9f, L * 0.32f), new Vector2(0.9f, L * 0.32f), new Vector2(-0.9f, -L * 0.32f), new Vector2(0.9f, -L * 0.32f) })
            {
                var wt = new GameObject("wheel").transform; wt.SetParent(g, false); wt.localPosition = new Vector3(w.x, 0.38f, w.y);
                Prim.Part(wt, PrimitiveType.Cylinder, Vector3.zero, new Vector3(0.76f, 0.14f, 0.76f), tyre, new Vector3(0, 0, 90));
                Prim.Part(wt, PrimitiveType.Cylinder, Vector3.zero, new Vector3(0.44f, 0.15f, 0.44f), rim, new Vector3(0, 0, 90));
                wheels[k++] = wt;
            }
            headMat = Mats.Glow(Tex.Hex("fff6d8"), 0.2f);
            var tail = Mats.Glow(Tex.Hex("ff2a1a"), 1.2f);
            heads = new Light[1];
            foreach (var s in new[] { -0.6f, 0.6f })
            {
                Prim.Part(g, PrimitiveType.Cube, new Vector3(s, 0.82f, L / 2 + 0.01f), new Vector3(0.4f, 0.15f, 0.05f), headMat, null, false);
                Prim.Part(g, PrimitiveType.Cube, new Vector3(s, 0.82f, -L / 2 - 0.01f), new Vector3(0.4f, 0.15f, 0.05f), tail, null, false);
            }
            var lg = new GameObject("headlight"); lg.transform.SetParent(g, false); lg.transform.localPosition = new Vector3(0, 0.9f, L / 2 + 0.2f); lg.transform.localEulerAngles = new Vector3(8, 0, 0);
            var l = lg.AddComponent<Light>(); l.type = LightType.Spot; l.range = 28; l.spotAngle = 70; l.intensity = 0; l.color = Tex.Hex("fff1d0"); l.shadows = LightShadows.None; l.enabled = false;
            heads[0] = l;
            return g;
        }

        // the plane: fuselage, wings, tail, engines, cockpit glass, nav lights. Nose points +Z.
        public static Transform Plane(Transform parent)
        {
            var g = new GameObject("Plane").transform; g.SetParent(parent, false);
            var skin = Mats.Make(Tex.Hex("e8ecf0"), 0.75f, 0.45f); var st = Mats.Make(Tex.Hex("c8a02a"), 0.6f, 0.4f);
            var glass = Mats.Cached("cockpit", Tex.Hex("0b1620"), 0.95f, 0.3f);
            Prim.Part(g, PrimitiveType.Capsule, new Vector3(0, 2.6f, 0), new Vector3(2.6f, 9.3f, 2.6f), skin, new Vector3(90, 0, 0));
            Prim.Part(g, PrimitiveType.Capsule, new Vector3(0, 2.15f, 0.5f), new Vector3(2.64f, 7f, 0.7f), st, new Vector3(90, 0, 0));
            Prim.Part(g, PrimitiveType.Sphere, new Vector3(0, 3.25f, 7.0f), new Vector3(1.7f, 1.0f, 2.4f), glass);
            Prim.Part(g, PrimitiveType.Cube, new Vector3(0, 2.2f, 0.5f), new Vector3(22, 0.3f, 3.4f), skin);
            Prim.Part(g, PrimitiveType.Cube, new Vector3(0, 3.0f, -8.2f), new Vector3(8, 0.2f, 1.8f), skin);
            Prim.Part(g, PrimitiveType.Cube, new Vector3(0, 4.6f, -8.3f), new Vector3(0.25f, 3.6f, 2.4f), st, new Vector3(-20, 0, 0));
            foreach (var s in new[] { -5f, 5f }) Prim.Part(g, PrimitiveType.Cylinder, new Vector3(s, 1.6f, 1.4f), new Vector3(1.2f, 1.3f, 1.2f), skin, new Vector3(90, 0, 0));
            var gear = Mats.Cached("gear", Tex.Hex("222222"), 0.3f);
            foreach (var w in new[] { new Vector2(0, 6), new Vector2(-2, -0.5f), new Vector2(2, -0.5f) })
            {
                Prim.Part(g, PrimitiveType.Cylinder, new Vector3(w.x, 0.45f, w.y), new Vector3(0.9f, 0.17f, 0.9f), gear, new Vector3(0, 0, 90));
                Prim.Part(g, PrimitiveType.Cylinder, new Vector3(w.x, 1.1f, w.y), new Vector3(0.16f, 0.7f, 0.16f), gear);
            }
            Prim.Part(g, PrimitiveType.Sphere, new Vector3(-11, 2.2f, 0.5f), Vector3.one * 0.4f, Mats.Glow(Tex.Hex("ff2020"), 4f), null, false);
            Prim.Part(g, PrimitiveType.Sphere, new Vector3(11, 2.2f, 0.5f), Vector3.one * 0.4f, Mats.Glow(Tex.Hex("20ff40"), 4f), null, false);
            return g;
        }

        // trees: palm (trunk segments + fronds), oak (trunk + crown of spheres)
        public static void Tree(MeshBuilder trunk, MeshBuilder leaves, Vector3 at, string kind, Rng r)
        {
            float s = r.R(0.85f, 1.3f);
            var cyl = Prim.Get(PrimitiveType.Cylinder); var sph = Prim.Get(PrimitiveType.Sphere); var cube = Prim.Get(PrimitiveType.Cube);
            if (kind == "palm")
            {
                float h = 9f * s, lean = r.R(-0.25f, 0.25f); Vector3 top = at;
                for (int k = 0; k < 6; k++)
                {
                    var p = at + new Vector3(lean * k * 0.4f, h * (k + 0.5f) / 6f, 0);
                    trunk.Add(cyl, Matrix4x4.TRS(p, Quaternion.Euler(0, 0, -lean * 12), new Vector3(0.45f - k * 0.03f, h / 12f, 0.45f - k * 0.03f)));
                    top = at + new Vector3(lean * 6 * 0.4f, h, 0);
                }
                for (int f = 0; f < 9; f++)
                {
                    float a = f * 40 + r.R(0, 20);
                    var rot = Quaternion.Euler(0, a, 0) * Quaternion.Euler(28 + r.R(0, 18), 0, 0);
                    leaves.Add(cube, Matrix4x4.TRS(top + rot * new Vector3(0, 0, 2.4f), rot, new Vector3(1.1f, 0.06f, 4.8f)));
                }
            }
            else
            {
                float h = 4.5f * s;
                trunk.Add(cyl, Matrix4x4.TRS(at + Vector3.up * h / 2, Quaternion.identity, new Vector3(0.5f, h / 2, 0.5f)));
                for (int b = 0; b < 6; b++)
                {
                    var off = new Vector3(r.R(-1.6f, 1.6f), r.R(0, 2.2f), r.R(-1.6f, 1.6f));
                    leaves.Add(sph, Matrix4x4.TRS(at + Vector3.up * (h + 1.2f) + off, Quaternion.Euler(0, r.R(0, 360), 0), Vector3.one * r.R(2.6f, 3.8f) * s));
                }
            }
        }

        // the night creature: very tall, too thin, long arms, no face but two eyes that glow
        public static Transform Shade(Transform parent)
        {
            var g = new GameObject("Shade").transform; g.SetParent(parent, false);
            var black = Mats.Make(Tex.Hex("050505"), 0.05f); var rag = Mats.Make(Tex.Hex("15110e"), 0.02f);
            Prim.Part(g, PrimitiveType.Capsule, new Vector3(0, 1.9f, 0), new Vector3(0.38f, 1.25f, 0.26f), rag);
            Prim.Part(g, PrimitiveType.Sphere, new Vector3(0, 3.35f, 0.04f), new Vector3(0.36f, 0.52f, 0.4f), black);
            foreach (var s in new[] { -1f, 1f })
            {
                Prim.Part(g, PrimitiveType.Capsule, new Vector3(s * 0.32f, 1.85f, 0.1f), new Vector3(0.09f, 1.15f, 0.09f), black, new Vector3(-8, 0, s * 6));
                Prim.Part(g, PrimitiveType.Capsule, new Vector3(s * 0.13f, 0.6f, 0), new Vector3(0.11f, 0.65f, 0.11f), black);
                Prim.Part(g, PrimitiveType.Sphere, new Vector3(s * 0.1f, 3.42f, 0.38f), Vector3.one * 0.07f, Mats.Glow(Tex.Hex("ff3010"), 9f), null, false);
                // long fingers
                for (int f = 0; f < 3; f++) Prim.Part(g, PrimitiveType.Capsule, new Vector3(s * (0.36f + f * 0.02f), 0.62f, 0.12f + f * 0.03f), new Vector3(0.025f, 0.2f, 0.025f), black);
            }
            return g;
        }
    }
}
