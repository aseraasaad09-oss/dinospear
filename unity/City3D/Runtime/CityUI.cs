// The screen: coins, clock, where you are, messages, the action button, the minimap, phone joystick and buttons,
// and the panels (café, building, council, airport security, flights, menu with graphics levels).
using System.Collections.Generic;
using UnityEngine;

namespace AserCity3D
{
    public class CityUI : MonoBehaviour
    {
        public City3DGame game;
        public bool bigMap; public float flash;
        string panel; Cafe cafe; Vector3 buildAt;
        readonly List<KeyValuePair<string, float>> toasts = new List<KeyValuePair<string, float>>();
        GUIStyle sBox, sBtn, sLbl, sBig, sSmall, sToast;
        Texture2D white; float S = 1;
        public bool Modal { get { return panel != null; } }
        public bool PointerOverUI { get; private set; }
        readonly Dictionary<int, string> touchRole = new Dictionary<int, string>(); readonly Dictionary<int, Vector2> touchLast = new Dictionary<int, Vector2>();
        Vector2 stickCenter; bool stickOn;
        readonly List<Rect> uiRects = new List<Rect>();
        // airport security mini game
        int secN, secRight; bool secBad; string secItems;

        public void Toast(string m)
        {
            if (City3DBridge.OnToast != null) City3DBridge.OnToast(m);
            toasts.Add(new KeyValuePair<string, float>(m, Time.time + 4.5f)); if (toasts.Count > 3) toasts.RemoveAt(0);
        }
        public void Back() { if (panel != null) panel = null; }
        public void OpenMenu() { panel = panel == "menu" ? null : "menu"; }
        public void CafePanel(Cafe c) { cafe = c; panel = "cafe"; }
        public void BuildPanel(Vector3 p) { buildAt = p; panel = "build"; }
        public void CouncilPanel() { panel = "council"; }
        public void FlyPanel() { panel = "fly"; }
        public void TaxiPanel() { panel = "taxi"; }
        public void Security() { panel = "security"; secN = 0; secRight = 0; NextBag(); }

        void Styles()
        {
            if (sBox != null) return;
            white = new Texture2D(1, 1); white.SetPixel(0, 0, Color.white); white.Apply();
            var f = CityWorld.Font();
            sBox = new GUIStyle(GUI.skin.box) { font = f, fontSize = 20, alignment = TextAnchor.UpperRight, wordWrap = false, padding = new RectOffset(16, 16, 14, 14) };
            sBox.normal.background = Solid(new Color(0.06f, 0.08f, 0.16f, 0.92f)); sBox.normal.textColor = Color.white;
            sBtn = new GUIStyle(GUI.skin.button) { font = f, fontSize = 20, fontStyle = FontStyle.Bold, wordWrap = false };
            sBtn.normal.background = Solid(new Color(0.33f, 0.27f, 0.75f, 0.95f)); sBtn.hover.background = Solid(new Color(0.42f, 0.35f, 0.9f, 1)); sBtn.active.background = Solid(new Color(0.25f, 0.2f, 0.6f, 1));
            sBtn.normal.textColor = sBtn.hover.textColor = sBtn.active.textColor = Color.white;
            sLbl = new GUIStyle(GUI.skin.label) { font = f, fontSize = 20, alignment = TextAnchor.UpperRight, wordWrap = false }; sLbl.normal.textColor = Color.white;
            sBig = new GUIStyle(sLbl) { fontSize = 30, fontStyle = FontStyle.Bold };
            sSmall = new GUIStyle(sLbl) { fontSize = 16 }; sSmall.normal.textColor = new Color(0.8f, 0.85f, 1f);
            sToast = new GUIStyle(sBox) { alignment = TextAnchor.MiddleCenter, fontSize = 20 };
        }
        static Texture2D Solid(Color c) { var t = new Texture2D(1, 1); t.SetPixel(0, 0, c); t.Apply(); return t; }
        static string A(string s) { return Ar.S(s); }

        bool Btn(Rect r, string text, bool enabled = true)
        {
            uiRects.Add(r);
            bool old = GUI.enabled; GUI.enabled = enabled; bool b = GUI.Button(r, A(text), sBtn); GUI.enabled = old; return b;
        }
        void Lbl(Rect r, string text, GUIStyle s = null) { s = s ?? sLbl; GUI.Label(r, Wrap(text, r.width, s), s); }
        // Arabic is wrapped before it is turned right-to-left, so long lines break in reading order
        static string Wrap(string text, float width, GUIStyle s)
        {
            var words = text.Split(' '); var lines = new List<string>(); string cur = "";
            foreach (var wd in words)
            {
                string tryS = cur.Length == 0 ? wd : cur + " " + wd;
                if (cur.Length > 0 && s.CalcSize(new GUIContent(Ar.S(tryS))).x > width - s.padding.horizontal - 6) { lines.Add(cur); cur = wd; }
                else cur = tryS;
            }
            if (cur.Length > 0) lines.Add(cur);
            return Ar.S(string.Join("\n", lines.ToArray()));
        }

        void Update()
        {
            TouchControls();
            if (flash > 0) flash -= Time.deltaTime;
            if (panel != null && Cursor.lockState == CursorLockMode.Locked) Cursor.lockState = CursorLockMode.None;
            var mp = Input_MouseGui();
            PointerOverUI = panel != null; foreach (var r in uiRects) if (r.Contains(mp / S)) PointerOverUI = true;
        }
        Vector2 Input_MouseGui()
        {
#if ENABLE_INPUT_SYSTEM && CITY3D_INPUTSYSTEM
            var m = UnityEngine.InputSystem.Mouse.current; if (m == null) return Vector2.zero; var p = m.position.ReadValue(); return new Vector2(p.x, Screen.height - p.y);
#else
            var p = Input.mousePosition; return new Vector2(p.x, Screen.height - p.y);
#endif
        }

        // phones: left half bottom = joystick, right side = look by dragging, buttons on the right
        void TouchControls()
        {
            if (!CityInput.IsPhone) return;
            var seen = new HashSet<int>(); CityInput.stick = Vector2.zero; bool act = false, run = false, up = false, down = false;
            for (int i = 0; i < CityInput.TouchCount(); i++)
            {
                int id; Vector2 p; if (!CityInput.Touch(i, out id, out p)) continue; seen.Add(id);
                var g = p / S; string role;
                if (!touchRole.TryGetValue(id, out role))
                {
                    role = "drag";
                    if (panel != null) role = "ui";
                    else if (BtnRect(0).Contains(g)) role = "act"; else if (BtnRect(1).Contains(g)) role = "run"; else if (BtnRect(2).Contains(g)) role = "jump";
                    else if (BtnRect(3).Contains(g)) role = "up"; else if (BtnRect(4).Contains(g)) role = "down";
                    else if (g.x < W * 0.45f && g.y > H * 0.35f) { role = "stick"; stickCenter = g; }
                    else foreach (var r in uiRects) if (r.Contains(g)) role = "ui";
                    touchRole[id] = role; touchLast[id] = p;
                    if (role == "jump") CityInput.touchJump = true;
                }
                if (role == "stick") { var d = (g - stickCenter) / 70f; CityInput.stick = Vector2.ClampMagnitude(new Vector2(d.x, -d.y), 1); stickOn = true; }
                else if (role == "drag") { CityInput.dragDelta += (p - touchLast[id]) * 0.6f; }
                else if (role == "act") act = true; else if (role == "run") run = true; else if (role == "up") up = true; else if (role == "down") down = true;
                touchLast[id] = p;
            }
            foreach (var k in new List<int>(touchRole.Keys)) if (!seen.Contains(k)) { if (touchRole[k] == "stick") stickOn = false; touchRole.Remove(k); touchLast.Remove(k); }
            CityInput.touchAction = act; CityInput.touchRun = run; CityInput.touchUp = up; CityInput.touchDown = down;
        }
        float W { get { return Screen.width / S; } }
        float H { get { return Screen.height / S; } }
        Rect BtnRect(int k)
        {
            switch (k)
            {
                case 0: return new Rect(W - 150, H - 170, 120, 120);   // action
                case 1: return new Rect(W - 270, H - 120, 100, 90);    // run / throttle
                case 2: return new Rect(W - 150, H - 290, 100, 90);    // jump
                case 3: return new Rect(W - 390, H - 230, 100, 90);    // nose up (plane)
                default: return new Rect(W - 390, H - 120, 100, 90);   // nose down (plane)
            }
        }

        void OnGUI()
        {
            Styles(); S = Mathf.Max(0.6f, Screen.height / 760f); GUI.matrix = Matrix4x4.Scale(new Vector3(S, S, 1)); uiRects.Clear();
            var g = game; if (g == null || g.st == null) return;
            // top bar
            var top = new Rect(W - 470, 12, 456, 74); uiRects.Add(top); GUI.Box(top, "", sBox);
            Lbl(new Rect(W - 460, 16, 436, 34), "عملات: " + CityState.Coins.ToString("N0") + "    " + g.sky.Clock(), sBig);
            Lbl(new Rect(W - 460, 52, 436, 26), g.Region + " · العمدة: " + g.jobs.Mayor + (g.real != null && g.real.status != "" ? " · " + g.real.status : ""), sSmall);
            if (Btn(new Rect(14, 12, 96, 54), "القائمة")) OpenMenu();
            // messages
            float ty = 100; for (int i = toasts.Count - 1; i >= 0; i--) { if (toasts[i].Value < Time.time) { toasts.RemoveAt(i); continue; } var tr = new Rect(W / 2 - 320, ty, 640, 50); GUI.Box(tr, Wrap(toasts[i].Key, tr.width, sToast), sToast); ty += 56; }
            Minimap();
            // plane instruments
            if (g.mode == City3DGame.Mode.Fly)
                GUI.Box(new Rect(W / 2 - 260, H - 70, 520, 48), A("سرعة " + Mathf.RoundToInt(g.plane.speed * 3.6f) + " كم/س · ارتفاع " + Mathf.RoundToInt(g.plane.t.position.y) + " م · بنزين " + Mathf.RoundToInt(g.plane.throttle * 100) + "%"), sToast);
            // the action button
            var near = g.FindNear();
            if (near.k != null && panel == null)
            {
                var r = CityInput.IsPhone ? new Rect(W / 2 - 170, H - 150, 340, 64) : new Rect(W / 2 - 200, H - 140, 400, 60);
                if (Btn(r, (CityInput.IsPhone ? "" : "E · ") + near.text)) g.Act();
            }
            if (CityInput.IsPhone && panel == null) PhoneButtons(g);
            if (panel != null) Panel(g);
            if (flash > 0) { GUI.color = new Color(0.6f, 0, 0, Mathf.Clamp01(flash) * 0.45f); GUI.DrawTexture(new Rect(0, 0, W, H), white); GUI.color = Color.white; }
        }

        void PhoneButtons(City3DGame g)
        {
            GUI.color = new Color(1, 1, 1, 0.75f);
            GUI.Box(BtnRect(0), A("E"), sToast); GUI.Box(BtnRect(1), A(g.mode == City3DGame.Mode.Fly ? "بنزين" : "جري"), sToast);
            if (g.mode == City3DGame.Mode.Walk) GUI.Box(BtnRect(2), A("نط"), sToast);
            if (g.mode == City3DGame.Mode.Fly) { GUI.Box(BtnRect(3), A("فوق"), sToast); GUI.Box(BtnRect(4), A("تحت"), sToast); }
            if (stickOn) { GUI.Box(new Rect(stickCenter.x - 70, stickCenter.y - 70, 140, 140), "", sBox); var k = CityInput.stick; GUI.Box(new Rect(stickCenter.x + k.x * 60 - 26, stickCenter.y - k.y * 60 - 26, 52, 52), "", sBtn); }
            GUI.color = Color.white;
        }

        // ---------- minimap: blocks, cafés, you, thieves, the fare; the big map shows every region
        void Minimap()
        {
            var g = game; float size = bigMap ? Mathf.Min(W, H) * 0.86f : 210;
            var rect = bigMap ? new Rect(W / 2 - size / 2, H / 2 - size / 2, size, size) : new Rect(14, 76, size, size);
            uiRects.Add(rect); GUI.Box(rect, "", sBox);
            Vector3 c = bigMap ? new Vector3(600, 0, -900) : g.Focus; float range = bigMap ? 4200 : 520;
            System.Func<Vector3, Vector2> P = w => new Vector2(rect.x + rect.width / 2 + (w.x - c.x) / range * rect.width, rect.y + rect.height / 2 - (w.z - c.z) / range * rect.height);
            System.Action<Vector3, float, Color> Dot = (w, s, col) => { var p = P(w); if (!rect.Contains(p)) return; GUI.color = col; GUI.DrawTexture(new Rect(p.x - s / 2, p.y - s / 2, s, s), white); };
            GUI.BeginGroup(new Rect(0, 0, W, H));
            float bs = C.B / range * rect.width;
            foreach (var b in g.world.curbs) { var p = P(new Vector3(b.xMin, 0, b.yMax)); var rr = new Rect(p.x, p.y, bs, bs); if (rect.Overlaps(rr)) { GUI.color = new Color(0.45f, 0.48f, 0.56f, 0.9f); GUI.DrawTexture(rr, white); } }
            foreach (var r in g.world.regions) { Dot(r.center, bigMap ? 10 : 6, new Color(0.5f, 0.9f, 0.6f)); if (bigMap) { GUI.color = Color.white; var p = P(r.center); GUI.Label(new Rect(p.x - 80, p.y + 6, 160, 24), A(r.name), sSmall); } }
            Dot(new Vector3(C.SEA_X + 60, 0, 0), 0, Color.clear);
            foreach (var cf in g.world.cafes) Dot(cf.door, bigMap ? 6 : 7, g.st.cafes.Contains(cf.id) ? new Color(0.3f, 1, 0.4f) : new Color(1, 0.8f, 0.3f));
            foreach (var th in g.people.thieves) Dot(th.t.position, 9, Color.red);
            var fs = g.jobs.FareSpot; if (fs.HasValue) Dot(fs.Value, 10, new Color(1, 0.85f, 0.2f));
            Dot(g.world.council, 8, new Color(0.9f, 0.7f, 1));
            Dot(g.Focus, 10, Color.white);
            GUI.color = Color.white; GUI.EndGroup();
            if (bigMap && Btn(new Rect(rect.xMax - 110, rect.y + 10, 100, 44), "اقفل")) bigMap = false;
        }

        // ---------- panels
        void Panel(City3DGame g)
        {
            float pw = Mathf.Min(620, W - 40), ph = Mathf.Min(560, H - 60); var r = new Rect(W / 2 - pw / 2, H / 2 - ph / 2, pw, ph);
            uiRects.Add(r); GUI.Box(r, "", sBox);
            float x = r.x + 20, y = r.y + 16, w = r.width - 40;
            if (Btn(new Rect(r.x + 14, r.y + 12, 90, 44), "رجوع")) { panel = null; return; }
            switch (panel)
            {
                case "menu":
                    Lbl(new Rect(x, y, w, 40), "القائمة", sBig); y += 56;
                    Lbl(new Rect(x, y, w, 30), "الجرافيكس"); y += 34;
                    for (int q = 0; q < 4; q++) if (Btn(new Rect(x + w - (q + 1) * (w / 4), y, w / 4 - 8, 50), (g.quality == q ? "✓ " : "") + Gfx.Names[q])) g.SetQuality(q);
                    y += 64; Lbl(new Rect(x, y, w, 30), "شكلك"); y += 34;
                    var looks = new[] { Person.Look.Man, Person.Look.Man2, Person.Look.Galabeya, Person.Look.Woman, Person.Look.Woman2 };
                    var names = new[] { "شاب", "راجل", "جلابية", "بنت", "ست" };
                    for (int k = 0; k < 5; k++) if (Btn(new Rect(x + w - (k + 1) * (w / 5), y, w / 5 - 8, 50), names[k])) g.SetLook(looks[k]);
                    y += 64;
                    if (Btn(new Rect(x, y, w, 50), "الرعب بالليل: " + (g.st.scary ? "شغال" : "مقفول"))) { g.st.scary = !g.st.scary; g.st.Save(); }
                    y += 60; if (Btn(new Rect(x, y, w, 50), "الخريطة الكبيرة (M)")) { bigMap = true; panel = null; }
                    y += 60; if (Btn(new Rect(x, y, w, 50), "ارجع لأرضك")) { g.Teleport(g.world.land); panel = null; }
                    y += 60; if (Btn(new Rect(x, y, w, 50), "اخرج من المدينة 3D")) { panel = null; City3DPortal.Leave(); }
                    break;
                case "cafe":
                    {
                        var c = cafe; bool mine = g.st.cafes.Contains(c.id); int price = C.CafePrice(c.id);
                        Lbl(new Rect(x, y, w, 40), "كافيه " + (c.id + 1) + " · " + c.region, sBig); y += 56;
                        if (mine) Lbl(new Rect(x, y, w, 120), "الكافيه ده بتاعك، وبيجيبلك " + C.CafePay(c.id) + " عملة كل دقيقة" + (g.st.mayor ? "" : " (بعد ضريبة " + g.st.tax + "%)") + "، حتى وانت مش في اللعبة لحد 8 ساعات.");
                        else
                        {
                            Lbl(new Rect(x, y, w, 110), "بيجيب " + C.CafePay(c.id) + " عملة كل دقيقة. تقدر تمتلك أكتر من كافيه. انتبه: فلوس الكافيه مبترجعش. أي حاجة تانية تبنيها في أرضك بترجعلك فلوسها كاملة.");
                            y += 120; if (Btn(new Rect(x, y, w, 56), "اشتري بـ " + price + " عملة", CityState.Coins >= price)) g.jobs.BuyCafe(c);
                        }
                        break;
                    }
                case "build":
                    {
                        int cx, cz; JobsCell(out cx, out cz); var here = g.jobs.At(cx, cz);
                        if (here != null)
                        {
                            Lbl(new Rect(x, y, w, 40), CityState.Kinds[here.t].ar + " بتاعك", sBig); y += 56;
                            Lbl(new Rect(x, y, w, 60), "لو بعته هيرجعلك " + here.paid + " عملة كاملين."); y += 70;
                            if (Btn(new Rect(x, y, w, 56), "بيع")) { g.jobs.Sell(cx, cz); panel = null; }
                        }
                        else
                        {
                            Lbl(new Rect(x, y, w, 40), "تبني إيه هنا؟", sBig); y += 50;
                            Lbl(new Rect(x, y, w, 30), "دي أرضك. كل حاجة تبنيها لو بعتها بترجعلك فلوسها كاملة.", sSmall); y += 40;
                            foreach (var kv in CityState.Kinds)
                            {
                                var k = kv.Value; if (Btn(new Rect(x, y, w, 52), k.ar + " · " + k.price + " عملة" + (k.pay > 0 ? " · بيجيب " + k.pay + " في الدقيقة" : ""), CityState.Coins >= k.price)) { g.jobs.Build(kv.Key, cx, cz); panel = null; }
                                y += 60;
                            }
                        }
                        break;
                    }
                case "council":
                    {
                        Lbl(new Rect(x, y, w, 40), "مجلس المدينة", sBig); y += 52;
                        long left = g.st.roundEnd - CityState.Now();
                        Lbl(new Rect(x, y, w, 30), "التصويت الجاي بعد " + Mathf.Max(0, left / 60000) + ":" + (Mathf.Max(0, left / 1000) % 60).ToString("00") + " · العمدة دلوقتي: " + g.jobs.Mayor, sSmall); y += 36;
                        foreach (var row in g.jobs.Standings()) { Lbl(new Rect(x, y, w, 28), row.n + ": " + Mathf.RoundToInt(row.v) + " صوت"); y += 30; }
                        y += 8;
                        if (g.st.mayor)
                        {
                            Lbl(new Rect(x, y, w, 30), "الضريبة على الناس (عالية = فلوس أكتر لك وسمعة أقل)"); y += 34;
                            var taxes = new[] { 5, 10, 15, 20, 25 };
                            for (int k = 0; k < 5; k++) if (Btn(new Rect(x + w - (k + 1) * (w / 5), y, w / 5 - 8, 48), (g.st.tax == taxes[k] ? "✓ " : "") + taxes[k] + "%")) g.jobs.Tax(taxes[k]);
                            y += 60; if (Btn(new Rect(x, y, w, 50), "استقيل وسيب الكرسي")) g.jobs.Quit();
                        }
                        else if (g.st.cand) Lbl(new Rect(x, y, w, 60), "إنت مرشّح. كمّل شغل وساعد الناس عشان تكسب.");
                        else
                        {
                            if (Btn(new Rect(x, y, w, 52), "رشّح نفسك (200 عملة، بترجعلك لو خسرت)", CityState.Coins >= 200)) g.jobs.Run();
                            y += 60;
                            if (left > 45000 && Btn(new Rect(x, y, w, 52), "اجمع توقيعات لسحب الثقة (60 عملة وسمعة 15، معاك " + Mathf.FloorToInt(g.st.rep) + ")", g.st.rep >= 15 && CityState.Coins >= 60)) g.jobs.Recall();
                        }
                        break;
                    }
                case "fly":
                    {
                        Lbl(new Rect(x, y, w, 40), "الطيارة", sBig); y += 52;
                        Lbl(new Rect(x, y, w, 90), "اطلع من الممر وانزل على ممر أي بلد: الجزيرة، بلد الواحة، أو الحي الحقيقي. لو نزلت في بلد تانية تاخد 50 عملة. W/S للبنزين، الأسهم للمقدمة، A/D للميل."); y += 100;
                        var here = g.world.regions.Find(rg => rg.runwayLen > 0 && Vector3.Distance(rg.runway, g.Focus) < 400) ?? g.world.regions[0];
                        if (Btn(new Rect(x, y, w, 56), "اركب من " + here.name)) { panel = null; g.Board(here); }
                        break;
                    }
                case "taxi":
                    Lbl(new Rect(x, y, w, 40), "التاكسي", sBig); y += 56;
                    Lbl(new Rect(x, y, w, 60), "وصّل زباين واكسب على حسب المسافة."); y += 70;
                    if (Btn(new Rect(x, y, w, 56), "ابدأ شغلانة التاكسي")) { panel = null; g.jobs.StartFare(); }
                    y += 66; if (Btn(new Rect(x, y, w, 56), "انزل من العربية")) { panel = null; g.ExitCar(); }
                    break;
                case "security":
                    {
                        Lbl(new Rect(x, y, w, 40), "أمن المطار · شنطة " + (secN + 1) + " من 8", sBig); y += 56;
                        Lbl(new Rect(x, y, w, 30), "جهاز الأشعة بيوري اللي جوه الشنطة:"); y += 40;
                        GUI.Box(new Rect(x, y, w, 110), Wrap(secItems, w, sToast), sToast); y += 126;
                        if (Btn(new Rect(x + w / 2 + 6, y, w / 2 - 6, 60), "عدّي")) Judge(false);
                        if (Btn(new Rect(x, y, w / 2 - 6, 60), "وقّفها")) Judge(true);
                        y += 76; Lbl(new Rect(x, y, w, 30), "صح لحد دلوقتي: " + secRight + " · كل شنطة صح = 15 عملة", sSmall);
                        break;
                    }
            }
        }
        void JobsCell(out int cx, out int cz) { CityJobs.Cell(buildAt, out cx, out cz); }

        static readonly string[] okItems = { "هدوم", "كتاب", "شاحن", "لعبة أطفال", "شبشب", "كاميرا", "فرشة سنان", "نضارة", "علبة بسكوت", "لابتوب", "مظلة" };
        static readonly string[] badItems = { "سكينة كبيرة", "ألعاب نارية", "جركن بنزين", "مسدس لعبة شبه الحقيقي", "مقص كبير", "ولاعة غاز كبيرة" };
        void NextBag()
        {
            var r = new Rng((uint)(Time.frameCount * 31 + secN * 7 + 1)); secBad = r.F() < 0.4f;
            var items = new List<string>(); for (int k = 0; k < 3; k++) items.Add(okItems[r.I(0, okItems.Length)]);
            if (secBad) items.Insert(r.I(0, 4), badItems[r.I(0, badItems.Length)]);
            secItems = string.Join(" · ", items.ToArray());
        }
        void Judge(bool stop)
        {
            if (stop == secBad) secRight++;
            secN++;
            if (secN >= 8)
            {
                int pay = secRight * 15; CityState.Add(pay); game.st.rep += secRight >= 7 ? 3 : 1; game.st.jobs++; game.st.Save();
                Toast("خلصت الوردية: " + secRight + " من 8 صح، خدت " + pay + " عملة"); panel = null; return;
            }
            NextBag();
        }
    }
}
