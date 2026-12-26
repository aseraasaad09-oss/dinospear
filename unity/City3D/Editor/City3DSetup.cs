// One-time setup for City 3D, run by itself after the package is imported (and from the menu Aser World > City 3D):
// makes the City3D scene with the game object, the URP materials it copies (so the shaders stay in builds),
// a physical sky, finds an Arabic font in the project, and adds the scene to Build Settings.
// Nothing that already exists in Aser World is changed.
using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.SceneManagement;

namespace AserCity3D
{
    [InitializeOnLoad]
    public static class City3DSetup
    {
        const string ROOT = "Assets/City3D", SCENE = ROOT + "/Scenes/City3D.unity", MATS = ROOT + "/Materials";

        static City3DSetup()
        {
            EditorApplication.delayCall += () =>
            {
                if (EditorApplication.isPlayingOrWillChangePlaymode || EditorApplication.isCompiling) return;
                if (!File.Exists(SCENE)) Run(false);
                else EnsureBuildSettings();
            };
        }

        [MenuItem("Aser World/City 3D/Set up (scene, materials, Build Settings)")]
        public static void Menu() { Run(true); }

        [MenuItem("Aser World/City 3D/Open City 3D scene")]
        public static void OpenScene()
        {
            if (!File.Exists(SCENE)) Run(false);
            if (EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) EditorSceneManager.OpenScene(SCENE);
        }

        static void Run(bool rebuild)
        {
            Directory.CreateDirectory(ROOT + "/Scenes"); Directory.CreateDirectory(MATS);
            AssetDatabase.Refresh();
            var lit = MakeMat("City3D_Lit", false); var transp = MakeMat("City3D_Transparent", true); var unlit = MakeUnlit();
            var sky = MakeSky();

            if (File.Exists(SCENE) && !rebuild) { EnsureBuildSettings(); return; }
            var prev = SceneManager.GetActiveScene();
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Additive);
            SceneManager.SetActiveScene(scene);
            var camGo = new GameObject("Main Camera"); camGo.tag = "MainCamera"; var cam = camGo.AddComponent<Camera>(); camGo.AddComponent<AudioListener>();
            cam.transform.position = new Vector3(0, 30, -60); cam.farClipPlane = 3000;
            var sunGo = new GameObject("Sun"); var sun = sunGo.AddComponent<Light>(); sun.type = LightType.Directional; sun.shadows = LightShadows.Soft; sun.intensity = 1.2f;
            sunGo.transform.rotation = Quaternion.Euler(50, -30, 0);
            var game = new GameObject("City3D").AddComponent<City3DGame>();
            game.litTemplate = lit; game.transparentTemplate = transp; game.unlitTemplate = unlit;
            game.arabicFont = FindArabicFont();
            RenderSettings.skybox = sky; RenderSettings.sun = sun;
            RenderSettings.fog = true; RenderSettings.fogMode = FogMode.ExponentialSquared; RenderSettings.fogDensity = 0.001f;
            EditorSceneManager.SaveScene(scene, SCENE);
            if (prev.IsValid() && prev.isLoaded) { SceneManager.SetActiveScene(prev); EditorSceneManager.CloseScene(scene, true); }
            EnsureBuildSettings();
            AssetDatabase.SaveAssets();
            Debug.Log("City 3D is ready: " + SCENE + " is in Build Settings. Press F8 in Aser World (play mode) to open it, or open the scene and press Play." + (game.arabicFont ? " Arabic font: " + game.arabicFont.name : " No Arabic font found: drag one onto City3D > Arabic Font."));
        }

        static void EnsureBuildSettings()
        {
            var list = new List<EditorBuildSettingsScene>(EditorBuildSettings.scenes);
            foreach (var s in list) if (s.path == SCENE) { if (!s.enabled) { s.enabled = true; EditorBuildSettings.scenes = list.ToArray(); } return; }
            if (list.Count == 0)
            {
                // keep the scene that is open now as the first one, so Aser World still starts first
                var cur = SceneManager.GetActiveScene().path;
                if (!string.IsNullOrEmpty(cur) && cur != SCENE) list.Add(new EditorBuildSettingsScene(cur, true));
            }
            list.Add(new EditorBuildSettingsScene(SCENE, true));
            EditorBuildSettings.scenes = list.ToArray();
        }

        static Shader LitShader()
        {
            var s = Shader.Find("Universal Render Pipeline/Lit");
            return s ? s : Shader.Find("Standard");
        }
        static Material MakeMat(string name, bool transparent)
        {
            string path = MATS + "/" + name + ".mat";
            var m = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (!m) { m = new Material(LitShader()); AssetDatabase.CreateAsset(m, path); }
            m.enableInstancing = true;
            m.EnableKeyword("_EMISSION"); m.SetColor("_EmissionColor", Color.black);
            m.globalIlluminationFlags = MaterialGlobalIlluminationFlags.RealtimeEmissive;
            if (transparent)
            {
                m.SetFloat("_Surface", 1); m.SetFloat("_Blend", 0); m.SetFloat("_ZWrite", 0);
                m.SetFloat("_SrcBlend", (float)BlendMode.SrcAlpha); m.SetFloat("_DstBlend", (float)BlendMode.OneMinusSrcAlpha);
                m.SetFloat("_SrcBlendAlpha", (float)BlendMode.One); m.SetFloat("_DstBlendAlpha", (float)BlendMode.OneMinusSrcAlpha);
                m.EnableKeyword("_SURFACE_TYPE_TRANSPARENT"); m.SetOverrideTag("RenderType", "Transparent");
                m.renderQueue = (int)RenderQueue.Transparent;
                // built-in Standard fallback
                m.SetFloat("_Mode", 2); m.EnableKeyword("_ALPHABLEND_ON");
            }
            EditorUtility.SetDirty(m);
            return m;
        }
        static Material MakeUnlit()
        {
            string path = MATS + "/City3D_Unlit.mat";
            var m = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (!m)
            {
                var s = Shader.Find("Universal Render Pipeline/Unlit"); if (!s) s = Shader.Find("Unlit/Color");
                m = new Material(s); AssetDatabase.CreateAsset(m, path);
            }
            return m;
        }
        static Material MakeSky()
        {
            string path = MATS + "/City3D_Sky.mat";
            var m = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (!m)
            {
                var s = Shader.Find("Skybox/Procedural"); if (!s) return null;
                m = new Material(s); m.SetFloat("_SunSize", 0.04f); m.SetFloat("_AtmosphereThickness", 1.0f); m.SetFloat("_Exposure", 1.2f);
                m.SetColor("_SkyTint", new Color(0.5f, 0.55f, 0.62f)); m.SetColor("_GroundColor", new Color(0.37f, 0.35f, 0.33f));
                AssetDatabase.CreateAsset(m, path);
            }
            return m;
        }
        static Font FindArabicFont()
        {
            string[] good = { "cairo", "tajawal", "noto naskh", "notonaskh", "noto sans arabic", "notosansarabic", "amiri", "almarai", "lalezar", "harmattan", "scheherazade", "arabic", "ibm plex sans arabic", "readex" };
            foreach (var guid in AssetDatabase.FindAssets("t:Font"))
            {
                var path = AssetDatabase.GUIDToAssetPath(guid); var n = Path.GetFileNameWithoutExtension(path).ToLowerInvariant();
                foreach (var g in good) if (n.Contains(g.Replace(" ", "")) || n.Contains(g)) return AssetDatabase.LoadAssetAtPath<Font>(path);
            }
            return null;
        }
    }
}
