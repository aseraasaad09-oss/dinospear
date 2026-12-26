// Input for City 3D: keyboard + mouse on PC, joystick + drag + buttons on phones.
// Works with the new Input System (Aser World has it) and with the old Input Manager.
using UnityEngine;
#if ENABLE_INPUT_SYSTEM && CITY3D_INPUTSYSTEM
using UnityEngine.InputSystem;
#endif

namespace AserCity3D
{
    public static class CityInput
    {
        public enum K { Up, Down, Left, Right, Run, Jump, Action, Map, Menu, Back, PitchUp, PitchDown, Cam, ThrottleUp, ThrottleDown }

        // on-screen controls write here (phones)
        public static Vector2 stick;                 // -1..1
        public static Vector2 dragDelta;             // pixels this frame
        public static bool touchAction, touchRun, touchJump, touchUp, touchDown;
        static bool lastTouchAction;
        public static bool TouchActionPressed { get; private set; }

        public static bool IsPhone
        {
            get { return Application.isMobilePlatform || (Input_TouchSupported() && Screen.width < 1400 && Screen.height < 1400); }
        }

        public static void EndFrame()
        {
            TouchActionPressed = touchAction && !lastTouchAction; lastTouchAction = touchAction;
        }

#if ENABLE_INPUT_SYSTEM && CITY3D_INPUTSYSTEM
        static Key[] Map(K k)
        {
            switch (k)
            {
                case K.Up: return new[] { Key.W, Key.UpArrow };
                case K.Down: return new[] { Key.S, Key.DownArrow };
                case K.Left: return new[] { Key.A, Key.LeftArrow };
                case K.Right: return new[] { Key.D, Key.RightArrow };
                case K.Run: return new[] { Key.LeftShift, Key.RightShift };
                case K.Jump: return new[] { Key.Space };
                case K.Action: return new[] { Key.E, Key.Enter };
                case K.Map: return new[] { Key.M };
                case K.Menu: return new[] { Key.Tab, Key.G };
                case K.Back: return new[] { Key.Escape };
                case K.PitchUp: return new[] { Key.UpArrow, Key.I, Key.Space };
                case K.PitchDown: return new[] { Key.DownArrow, Key.K };
                case K.ThrottleUp: return new[] { Key.W, Key.LeftShift };
                case K.ThrottleDown: return new[] { Key.S, Key.LeftCtrl };
                case K.Cam: return new[] { Key.C };
            }
            return new Key[0];
        }
        public static bool Held(K k) { var kb = Keyboard.current; if (kb == null) return false; foreach (var key in Map(k)) if (kb[key].isPressed) return true; return false; }
        public static bool Pressed(K k) { var kb = Keyboard.current; if (kb == null) return false; foreach (var key in Map(k)) if (kb[key].wasPressedThisFrame) return true; return false; }
        public static bool KeyDown(string name) { var kb = Keyboard.current; if (kb == null) return false; if (name == "F8") return kb[Key.F8].wasPressedThisFrame; return false; }
        public static Vector2 MouseDelta() { var m = Mouse.current; return m == null ? Vector2.zero : m.delta.ReadValue() * 0.08f; }
        public static float Scroll() { var m = Mouse.current; return m == null ? 0 : m.scroll.ReadValue().y / 120f; }
        public static bool MouseHeld(int b) { var m = Mouse.current; if (m == null) return false; return b == 0 ? m.leftButton.isPressed : m.rightButton.isPressed; }
        public static bool MousePressed(int b) { var m = Mouse.current; if (m == null) return false; return b == 0 ? m.leftButton.wasPressedThisFrame : m.rightButton.wasPressedThisFrame; }
        static bool Input_TouchSupported() { return Touchscreen.current != null; }
        public static int TouchCount() { var t = Touchscreen.current; if (t == null) return 0; int n = 0; for (int i = 0; i < t.touches.Count; i++) if (t.touches[i].press.isPressed) n++; return n; }
        // i-th active touch: id, position (top-left origin like GUI)
        public static bool Touch(int i, out int id, out Vector2 pos)
        {
            id = -1; pos = Vector2.zero; var t = Touchscreen.current; if (t == null) return false; int n = 0;
            for (int k = 0; k < t.touches.Count; k++)
            {
                var tc = t.touches[k]; if (!tc.press.isPressed) continue;
                if (n++ != i) continue;
                id = tc.touchId.ReadValue(); var p = tc.position.ReadValue(); pos = new Vector2(p.x, Screen.height - p.y); return true;
            }
            return false;
        }
#else
        static KeyCode[] Map(K k)
        {
            switch (k)
            {
                case K.Up: return new[] { KeyCode.W, KeyCode.UpArrow };
                case K.Down: return new[] { KeyCode.S, KeyCode.DownArrow };
                case K.Left: return new[] { KeyCode.A, KeyCode.LeftArrow };
                case K.Right: return new[] { KeyCode.D, KeyCode.RightArrow };
                case K.Run: return new[] { KeyCode.LeftShift, KeyCode.RightShift };
                case K.Jump: return new[] { KeyCode.Space };
                case K.Action: return new[] { KeyCode.E, KeyCode.Return };
                case K.Map: return new[] { KeyCode.M };
                case K.Menu: return new[] { KeyCode.Tab, KeyCode.G };
                case K.Back: return new[] { KeyCode.Escape };
                case K.PitchUp: return new[] { KeyCode.UpArrow, KeyCode.I, KeyCode.Space };
                case K.PitchDown: return new[] { KeyCode.DownArrow, KeyCode.K };
                case K.ThrottleUp: return new[] { KeyCode.W, KeyCode.LeftShift };
                case K.ThrottleDown: return new[] { KeyCode.S, KeyCode.LeftControl };
                case K.Cam: return new[] { KeyCode.C };
            }
            return new KeyCode[0];
        }
        public static bool Held(K k) { foreach (var key in Map(k)) if (Input.GetKey(key)) return true; return false; }
        public static bool Pressed(K k) { foreach (var key in Map(k)) if (Input.GetKeyDown(key)) return true; return false; }
        public static bool KeyDown(string name) { return name == "F8" && Input.GetKeyDown(KeyCode.F8); }
        public static Vector2 MouseDelta() { return new Vector2(Input.GetAxisRaw("Mouse X"), Input.GetAxisRaw("Mouse Y")); }
        public static float Scroll() { return Input.mouseScrollDelta.y; }
        public static bool MouseHeld(int b) { return Input.GetMouseButton(b); }
        public static bool MousePressed(int b) { return Input.GetMouseButtonDown(b); }
        static bool Input_TouchSupported() { return Input.touchSupported; }
        public static int TouchCount() { return Input.touchCount; }
        public static bool Touch(int i, out int id, out Vector2 pos)
        {
            id = -1; pos = Vector2.zero; if (i >= Input.touchCount) return false;
            var t = Input.GetTouch(i); id = t.fingerId; pos = new Vector2(t.position.x, Screen.height - t.position.y); return true;
        }
#endif

        // movement axes: keyboard + phone stick
        public static Vector2 Move()
        {
            var v = new Vector2((Held(K.Right) ? 1 : 0) - (Held(K.Left) ? 1 : 0), (Held(K.Up) ? 1 : 0) - (Held(K.Down) ? 1 : 0));
            v += stick; return Vector2.ClampMagnitude(v, 1f);
        }
        public static bool Action() { return Pressed(K.Action) || TouchActionPressed; }
        public static bool Run() { return Held(K.Run) || touchRun; }
    }
}
