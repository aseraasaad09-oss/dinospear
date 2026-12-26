// Getting into City 3D from Aser World and back.
// - F8 anywhere in Aser World opens City 3D (and F8 again, or the menu button, brings you back).
// - City3DPortal.Open() from any script or button.
// - Or drop a City3DPortalDoor on any object with a trigger collider: walking into it opens City 3D.
using UnityEngine;
using UnityEngine.SceneManagement;

namespace AserCity3D
{
    public static class City3DPortal
    {
        public const string SCENE = "City3D";
        public static bool Available { get { return Application.CanStreamedLevelBeLoaded(SCENE); } }

        public static void Open()
        {
            if (!Available) { Debug.LogWarning("City 3D: add the scene Assets/City3D/Scenes/City3D.unity to Build Settings (menu Aser World > City 3D > Set up)."); return; }
            var cur = SceneManager.GetActiveScene().name;
            if (cur == SCENE) return;
            City3DBridge.ReturnScene = cur;
            SceneManager.LoadScene(SCENE, LoadSceneMode.Single);
        }
        public static void Leave()
        {
            if (City3DBridge.OnLeave != null) { City3DBridge.OnLeave(); return; }
            Cursor.lockState = CursorLockMode.None;
            var back = string.IsNullOrEmpty(City3DBridge.ReturnScene) ? null : City3DBridge.ReturnScene;
            if (back != null && Application.CanStreamedLevelBeLoaded(back)) SceneManager.LoadScene(back);
            else if (SceneManager.sceneCountInBuildSettings > 0 && SceneManager.GetActiveScene().buildIndex != 0) SceneManager.LoadScene(0);
        }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Install()
        {
            if (!Available) return;
            var go = new GameObject("City3D Hotkey"); Object.DontDestroyOnLoad(go); go.hideFlags = HideFlags.HideInHierarchy; go.AddComponent<Hotkey>();
        }
        class Hotkey : MonoBehaviour
        {
            void Update()
            {
                if (!CityInput.KeyDown("F8")) return;
                if (SceneManager.GetActiveScene().name == SCENE) Leave(); else Open();
            }
        }
    }

    public class City3DPortalDoor : MonoBehaviour
    {
        [Tooltip("Only objects with this tag open the portal (empty = anything with a CharacterController or Rigidbody).")]
        public string playerTag = "Player";
        void OnTriggerEnter(Collider other)
        {
            if (!string.IsNullOrEmpty(playerTag) && !other.CompareTag(playerTag)) return;
            City3DPortal.Open();
        }
    }
}
