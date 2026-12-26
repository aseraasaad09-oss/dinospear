// Day and night (one day = 16 real minutes), lights, fog, the sea moving, URP post-processing and graphics levels.
using System;
using System.Collections.Generic;
using System.Reflection;
using UnityEngine;
using UnityEngine.Rendering;

namespace AserCity3D
{
    public class DayNight
    {
        public Light sun, moon; public float clock;        // 0..1, 0.5 = noon
        public bool Night { get { return clock < 0.25f || clock > 0.77f; } }
        readonly CityWorld w; public readonly List<Light> pool = new List<Light>();
        public float offset;

        public DayNight(Transform parent, CityWorld w, Light existingSun)
        {
            this.w = w;
            sun = existingSun;
            if (!sun) { var sg = new GameObject("Sun"); sg.transform.SetParent(parent, false); sun = sg.AddComponent<Light>(); sun.type = LightType.Directional; }
            sun.shadows = LightShadows.Soft; sun.shadowStrength = 0.85f;
            var mg = new GameObject("Moon"); mg.transform.SetParent(parent, false); moon = mg.AddComponent<Light>(); moon.type = LightType.Directional;
            moon.color = Tex.Hex("8fa8d8"); moon.shadows = LightShadows.None;
            RenderSettings.sun = sun;
            RenderSettings.fog = true; RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.ambientMode = AmbientMode.Trilight;
            // the lamp pool: a few real lights move to the lamps nearest to you at night
            for (int k = 0; k < 10; k++)
            {
                var lg = new GameObject("lamp light"); lg.transform.SetParent(parent, false);
                var l = lg.AddComponent<Light>(); l.type = LightType.Point; l.range = 22; l.color = Tex.Hex("ffd28a"); l.intensity = 0; l.shadows = LightShadows.None; l.enabled = false;
                pool.Add(l);
            }
        }

        static float Now() { return (float)(DateTimeOffset.UtcNow.ToUnixTimeMilliseconds() / 1000.0 % 1000000.0); }

        public void Tick(Vector3 focus, float dt)
        {
            clock = Mathf.Repeat((Now() / C.DAY) + offset, 1f);
            float ang = (clock - 0.25f) * 360f;                     // sunrise at 0.25, noon 0.5, sunset 0.75
            sun.transform.rotation = Quaternion.Euler(ang, -30, 0);
            moon.transform.rotation = Quaternion.Euler(ang + 180, -30, 0);
            float day = Mathf.Clamp01(Mathf.Sin((clock - 0.25f) * Mathf.PI * 2) * 1.6f + 0.2f);
            float dusk = Mathf.Clamp01(1 - Mathf.Abs(Mathf.Sin((clock - 0.25f) * Mathf.PI * 2)) * 3);
            sun.intensity = Mathf.Lerp(0, 1.35f, day); sun.enabled = day > 0.01f;
            sun.color = Color.Lerp(Tex.Hex("ffffff"), Tex.Hex("ff9c5a"), dusk * 0.8f);
            moon.intensity = Mathf.Lerp(0.18f, 0, day); moon.enabled = day < 0.6f;
            RenderSettings.ambientSkyColor = Color.Lerp(Tex.Hex("0e1630"), Tex.Hex("a9c6e8"), day);
            RenderSettings.ambientEquatorColor = Color.Lerp(Tex.Hex("101624"), Tex.Hex("c9cfd6"), day) + Tex.Hex("ff8040") * dusk * 0.15f;
            RenderSettings.ambientGroundColor = Color.Lerp(Tex.Hex("06080e"), Tex.Hex("6b6458"), day);
            RenderSettings.fogColor = new Color(0.08f + 0.58f * day, 0.1f + 0.67f * day, 0.16f + 0.69f * day) + Tex.Hex("ff7a3a") * dusk * 0.12f;
            RenderSettings.fogDensity = Mathf.Lerp(0.0016f, 0.0009f, day);
            var cam = Camera.main;
            if (RenderSettings.skybox)
            {
                // physical sky (Skybox/Procedural made by the editor setup)
                if (cam) cam.clearFlags = CameraClearFlags.Skybox;
                RenderSettings.skybox.SetFloat("_Exposure", Mathf.Lerp(0.04f, 1.25f, day));
                RenderSettings.skybox.SetFloat("_AtmosphereThickness", Mathf.Lerp(0.6f, 1.0f, day) + dusk * 0.6f);
            }
            else if (cam) { cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = RenderSettings.fogColor; }

            float nightK = 1 - day;
            foreach (var m in w.windowMats) m.SetColor("_EmissionColor", Color.white * Mathf.Lerp(0, 2.2f, nightK));
            foreach (var m in w.lampMats) m.SetColor("_EmissionColor", Tex.Hex("ffd28a") * Mathf.Lerp(0, 5f, nightK));
            foreach (var c in w.cafes) if (c.sign) c.sign.color = Color.Lerp(Tex.Hex("ffd27a"), Tex.Hex("fff0c8"), nightK);

            // nearest lamps get the real lights
            bool on = nightK > 0.4f;
            if (on)
            {
                var near = new List<Vector3>(w.lamps); near.Sort((a, b) => (a - focus).sqrMagnitude.CompareTo((b - focus).sqrMagnitude));
                for (int k = 0; k < pool.Count; k++) { pool[k].enabled = k < near.Count; if (k < near.Count) { pool[k].transform.position = near[k] - Vector3.up * 0.5f; pool[k].intensity = 2.4f * nightK; } }
            }
            else foreach (var l in pool) l.enabled = false;

            // the sea moves
            if (w.water) { var o = w.water.GetTextureOffset("_BaseMap"); w.water.SetTextureOffset("_BaseMap", o + new Vector2(0.004f, 0.002f) * dt); }
        }
        public string Clock() { int m = Mathf.FloorToInt(clock * 1440); return (m / 60).ToString("00") + ":" + (m % 60).ToString("00"); }
    }

    // URP post-processing through reflection, so this code builds even where URP is not installed.
    public static class PostFX
    {
        static object volume; static object profile;
        public static void Setup(Camera cam, int level)
        {
            try
            {
                var core = Type.GetType("UnityEngine.Rendering.Volume, Unity.RenderPipelines.Core.Runtime");
                var prof = Type.GetType("UnityEngine.Rendering.VolumeProfile, Unity.RenderPipelines.Core.Runtime");
                var addCam = Type.GetType("UnityEngine.Rendering.Universal.UniversalAdditionalCameraData, Unity.RenderPipelines.Universal.Runtime");
                if (core == null || prof == null) return;
                if (cam && addCam != null)
                {
                    var data = cam.GetComponent(addCam); if (!data) data = cam.gameObject.AddComponent(addCam);
                    Set(data, "renderPostProcessing", level > 0);
                    Set(data, "renderShadows", level > 0);
                    if (level >= 2) Set(data, "antialiasing", Enum.ToObject(addCam.Assembly.GetType("UnityEngine.Rendering.Universal.AntialiasingMode"), level >= 3 ? 2 : 1));
                }
                if (volume == null)
                {
                    var go = new GameObject("City3D PostFX");
                    var v = go.AddComponent(core); volume = v;
                    Set(v, "isGlobal", true); Set(v, "priority", 10f);
                    profile = ScriptableObject.CreateInstance(prof);
                    Set(v, "sharedProfile", profile);
                    var uni = "UnityEngine.Rendering.Universal.{0}, Unity.RenderPipelines.Universal.Runtime";
                    var tone = AddComp(Type.GetType(string.Format(uni, "Tonemapping")));
                    if (tone != null) Param(tone, "mode", Enum.ToObject(Type.GetType(string.Format(uni, "TonemappingMode")), 2));   // ACES
                    var bloom = AddComp(Type.GetType(string.Format(uni, "Bloom")));
                    if (bloom != null) { Param(bloom, "intensity", 0.7f); Param(bloom, "threshold", 1.05f); Param(bloom, "scatter", 0.65f); }
                    var ca = AddComp(Type.GetType(string.Format(uni, "ColorAdjustments")));
                    if (ca != null) { Param(ca, "postExposure", 0.15f); Param(ca, "contrast", 12f); Param(ca, "saturation", 8f); }
                    var vig = AddComp(Type.GetType(string.Format(uni, "Vignette")));
                    if (vig != null) Param(vig, "intensity", 0.22f);
                }
                Set(volume, "enabled", level > 0);
            }
            catch (Exception e) { Debug.LogWarning("City3D PostFX: " + e.Message); }
        }
        // the night creature: dark vignette and grain when it is near (0..1)
        public static void Fear(float k)
        {
            if (profile == null) return;
            try
            {
                var uni = "UnityEngine.Rendering.Universal.{0}, Unity.RenderPipelines.Universal.Runtime";
                var vig = Get(Type.GetType(string.Format(uni, "Vignette")));
                if (vig != null) { Param(vig, "intensity", Mathf.Lerp(0.22f, 0.58f, k)); Param(vig, "color", Color.Lerp(Color.black, Tex.Hex("2a0000"), k)); }
                var ca = Get(Type.GetType(string.Format(uni, "ColorAdjustments")));
                if (ca != null) Param(ca, "saturation", Mathf.Lerp(8f, -70f, k));
                var grain = Get(Type.GetType(string.Format(uni, "FilmGrain"))) ?? AddComp(Type.GetType(string.Format(uni, "FilmGrain")));
                if (grain != null) Param(grain, "intensity", k * 0.8f);
            }
            catch { }
        }
        static object AddComp(Type t)
        {
            if (t == null || profile == null) return null;
            var m = profile.GetType().GetMethod("Add", new[] { typeof(Type), typeof(bool) });
            return m == null ? null : m.Invoke(profile, new object[] { t, true });
        }
        static object Get(Type t)
        {
            if (t == null || profile == null) return null;
            var comps = profile.GetType().GetField("components")?.GetValue(profile) as System.Collections.IList;
            if (comps == null) return null;
            foreach (var c in comps) if (c != null && c.GetType() == t) return c;
            return null;
        }
        static void Param(object comp, string field, object value)
        {
            var f = comp.GetType().GetField(field, BindingFlags.Public | BindingFlags.Instance); if (f == null) return;
            var p = f.GetValue(comp); if (p == null) return;
            var vp = p.GetType().GetProperty("value"); if (vp != null) vp.SetValue(p, value);
            var os = p.GetType().GetProperty("overrideState"); if (os != null) os.SetValue(p, true);
        }
        static void Set(object o, string name, object value)
        {
            var t = o.GetType();
            var p = t.GetProperty(name, BindingFlags.Public | BindingFlags.Instance);
            if (p != null && p.CanWrite) { p.SetValue(o, value); return; }
            var f = t.GetField(name, BindingFlags.Public | BindingFlags.Instance); if (f != null) f.SetValue(o, value);
        }
    }

    // Low / Medium / High / Ultra: shadows, draw distance, post-processing, crowd and traffic size
    public static class Gfx
    {
        public static readonly string[] Names = { "خفيفة", "متوسطة", "عالية", "أعلى حاجة" };
        public static int Crowd(int q) { return new[] { 18, 30, 40, 45 }[q]; }
        public static int Traffic(int q) { return new[] { 14, 22, 30, 36 }[q]; }
        public static void Apply(int q, Camera cam, Light sun)
        {
            q = Mathf.Clamp(q, 0, 3);
            QualitySettings.shadowDistance = new[] { 0f, 90f, 160f, 260f }[q];
            QualitySettings.shadowCascades = new[] { 1, 2, 4, 4 }[q];
            QualitySettings.lodBias = new[] { 0.6f, 1f, 1.6f, 2.2f }[q];
            QualitySettings.anisotropicFiltering = q >= 2 ? AnisotropicFiltering.ForceEnable : AnisotropicFiltering.Enable;
            QualitySettings.vSyncCount = 0; Application.targetFrameRate = q == 0 ? 30 : 60;
            if (sun) sun.shadows = q == 0 ? LightShadows.None : q == 1 ? LightShadows.Hard : LightShadows.Soft;
            if (cam) { cam.farClipPlane = new[] { 700f, 1400f, 2600f, 4200f }[q]; cam.allowHDR = q >= 1; }
            PostFX.Setup(cam, q);
        }
        public static int Guess() { return CityInput.IsPhone ? 1 : (SystemInfo.graphicsMemorySize > 3000 ? 3 : 2); }
    }
}
