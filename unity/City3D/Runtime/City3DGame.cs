// City 3D for Aser World: put this on one GameObject in an empty scene (the editor menu does it for you).
// It builds the whole city in code at start: streets, buildings, sea, day and night, 30 cafés, your land,
// the airport with the security job and a plane you can fly, the council and elections, cars, people, thieves,
// the oasis country, the real district, the night creature, a minimap and phone controls.
using System.Collections.Generic;
using UnityEngine;

namespace AserCity3D
{
    public class City3DGame : MonoBehaviour
    {
        [Header("Optional: assets from your project")]
        [Tooltip("A font with Arabic letters (Cairo, Tajawal, Noto Naskh...). Without it the built-in font is used.")]
        public Font arabicFont;
        [Tooltip("Your own characters (Animator with a float 'Speed'). Empty = the built-in people.")]
        public GameObject[] characterPrefabs;
        [Tooltip("Your own player character (Animator with a float 'Speed'). Empty = built-in person.")]
        public GameObject playerPrefab;
        [Tooltip("URP Lit material to copy (keeps the shader in builds). The setup menu makes it.")]
        public Material litTemplate, transparentTemplate, unlitTemplate;

        [Header("Real district (OpenStreetMap)")]
        public bool realDistrict = true;
        public double realLat = 30.0478, realLon = 31.2397;
        public string realName = "وسط البلد";

        public static City3DGame I;
        public CityWorld world; public CityState st; public DayNight sky; public Traffic traffic; public CityPeople people; public Plane plane;
        public CityUI ui; public CityJobs jobs; public NightShade shade; public RealArea real;
        public Camera cam;
        public enum Mode { Walk, Drive, Fly }
        public Mode mode = Mode.Walk;
        public Car car;
        CharacterController cc; Transform body; Person bodyPerson; Animator bodyAnim;
        float yawLook = 180, pitchLook = 16, camDist = 7, vy;
        public int quality;
        float payT, saveT;

        void Awake()
        {
            I = this;
            Mats.litTemplate = litTemplate; Mats.transparentTemplate = transparentTemplate; Mats.unlitTemplate = unlitTemplate;
            if (arabicFont) CityWorld.font = arabicFont;
        }

        void Start()
        {
            st = CityState.Load();
            quality = st.quality >= 0 ? st.quality : Gfx.Guess();
            // camera and sun from the scene if there are any
            cam = Camera.main;
            if (!cam) { var cg = new GameObject("Main Camera"); cg.tag = "MainCamera"; cam = cg.AddComponent<Camera>(); cg.AddComponent<AudioListener>(); }
            cam.nearClipPlane = 0.2f;
            Light sun = null; foreach (var l in FindObjectsByType<Light>(FindObjectsSortMode.None)) if (l.type == LightType.Directional) { sun = l; break; }

            world = new CityWorld(transform, quality > 0); world.Build();
            sky = new DayNight(transform, world, sun);
            traffic = new Traffic(transform); traffic.Spawn(Gfx.Traffic(quality), world);
            people = new CityPeople(transform, world, characterPrefabs); people.SetCount(Gfx.Crowd(quality));
            plane = new Plane(transform, world);
            jobs = new CityJobs(this);
            shade = new NightShade(transform);
            if (realDistrict)
            {
                real = gameObject.AddComponent<RealArea>(); real.lat = realLat; real.lon = realLon; real.areaName = realName;
                var looks = new List<Material>(world.windowMats).GetRange(0, 6).ToArray();
                real.Begin(world, looks, Mats.Cached("roof", Tex.Hex("4a4744"), 0.1f), Mats.Make(Color.white, 0.18f, 0, Tex.Noise(256, Tex.Hex("3a3c40"), 0.12f, 11, 1f)));
            }
            MakePlayer();
            Gfx.Apply(quality, cam, sky.sun);
            ui = gameObject.AddComponent<CityUI>(); ui.game = this;
            jobs.BuildMine();
            int off = st.Offline();
            if (off > 0) { CityState.Add(off); ui.Toast("وانت مش هنا: اتجمعلك " + off + " عملة من الكافيهات والمحلات"); }
            if (!st.seen) { st.seen = true; ui.Toast("أهلاً في المدينة 3D! امشي بـ WASD، دوس E جنب أي حاجة، و M للخريطة"); }
            st.Save();
        }

        void MakePlayer()
        {
            var pg = new GameObject("Player"); pg.transform.SetParent(transform, false); pg.transform.position = world.spawn;
            cc = pg.AddComponent<CharacterController>(); cc.height = 1.8f; cc.radius = 0.35f; cc.center = new Vector3(0, 0.9f, 0); cc.stepOffset = 0.45f; cc.slopeLimit = 50;
            if (playerPrefab) { body = Instantiate(playerPrefab, pg.transform).transform; bodyAnim = body.GetComponentInChildren<Animator>(); }
            else
            {
                Person.Look lk; if (!System.Enum.TryParse(st.look, out lk)) lk = Person.Look.Man;
                bodyPerson = Person.Make(pg.transform, lk, 1); body = bodyPerson.transform;
            }
        }
        public void SetLook(Person.Look lk)
        {
            st.look = lk.ToString(); st.Save();
            if (bodyPerson) { Destroy(bodyPerson.gameObject); bodyPerson = Person.Make(cc.transform, lk, 1); body = bodyPerson.transform; }
        }
        public Vector3 Focus
        {
            get { return mode == Mode.Drive && car != null ? car.Pos : mode == Mode.Fly ? plane.t.position : cc.transform.position; }
        }
        public string Region { get { return world.RegionAt(Focus); } }

        void Update()
        {
            float dt = Mathf.Min(Time.deltaTime, 0.05f);
            if (ui && ui.Modal) { CityInput.EndFrame(); TickWorld(dt); CameraFollow(dt); return; }
            Look(dt);
            var mv = CityInput.Move();
            if (mode == Mode.Walk) Walk(mv, dt);
            else if (mode == Mode.Drive) { Traffic.Drive(car, mv, dt); jobs.TaxiTick(); }
            else if (mode == Mode.Fly)
            {
                float pitchIn = (CityInput.Held(CityInput.K.PitchUp) || CityInput.touchUp ? 1 : 0) - (CityInput.Held(CityInput.K.PitchDown) || CityInput.touchDown ? 1 : 0);
                float thr = (CityInput.Held(CityInput.K.ThrottleUp) || CityInput.touchRun ? 1 : 0) - (CityInput.Held(CityInput.K.ThrottleDown) ? 1 : 0) + CityInput.stick.y;
                float rollIn = (CityInput.Held(CityInput.K.Right) ? 1 : 0) - (CityInput.Held(CityInput.K.Left) ? 1 : 0) + CityInput.stick.x;
                var res = plane.Fly(Mathf.Clamp(thr, -1, 1), Mathf.Clamp(pitchIn, -1, 1), Mathf.Clamp(rollIn, -1, 1), dt);
                if (res == "crash") jobs.Crash();
                else if (res != null && res.StartsWith("landed")) jobs.Landed(res.Substring(7));
            }
            if (CityInput.Action()) Act();
            if (CityInput.Pressed(CityInput.K.Map)) ui.bigMap = !ui.bigMap;
            if (CityInput.Pressed(CityInput.K.Menu)) ui.OpenMenu();
            if (CityInput.Pressed(CityInput.K.Back) && ui) ui.Back();
            TickWorld(dt);
            CameraFollow(dt);
            CityInput.EndFrame();
        }

        void TickWorld(float dt)
        {
            var f = Focus;
            sky.Tick(f, dt);
            traffic.Tick(dt, f, mode == Mode.Drive ? car : null, sky.Night);
            people.Tick(dt, f);
            jobs.Tick(dt);
            shade.Tick(dt, f, cam, sky, st.scary && mode == Mode.Walk, ui);
            payT += dt; if (payT >= 60) { payT = 0; int g = Mathf.FloorToInt(st.PerMinute()); if (g > 0) { CityState.Add(g); ui.Toast("+" + g + " عملة من شغلك"); } st.Save(); }
            saveT += dt; if (saveT > 20) { saveT = 0; st.Save(); }
        }

        void Look(float dt)
        {
            Vector2 d = Vector2.zero;
            if (!CityInput.IsPhone)
            {
                if (CityInput.MouseHeld(1) || Cursor.lockState == CursorLockMode.Locked) d = CityInput.MouseDelta() * 2.4f;
                if (CityInput.MousePressed(0) && !ui.PointerOverUI) Cursor.lockState = CursorLockMode.Locked;
                if (CityInput.Pressed(CityInput.K.Back)) Cursor.lockState = CursorLockMode.None;
            }
            d += CityInput.dragDelta * 0.25f; CityInput.dragDelta = Vector2.zero;
            yawLook += d.x; pitchLook = Mathf.Clamp(pitchLook - d.y, -10, 70);
            camDist = Mathf.Clamp(camDist - CityInput.Scroll() * 1.2f, 3, mode == Mode.Fly ? 60 : 18);
        }

        void Walk(Vector2 mv, float dt)
        {
            bool run = CityInput.Run();
            float spd = run ? 6.5f : 2.6f;
            var fwd = Quaternion.Euler(0, yawLook, 0) * Vector3.forward; var right = Quaternion.Euler(0, yawLook, 0) * Vector3.right;
            var dir = fwd * mv.y + right * mv.x; float sp = dir.magnitude * spd;
            if (cc.isGrounded) { vy = -1; if (CityInput.Pressed(CityInput.K.Jump) || CityInput.touchJump) { vy = 5.2f; CityInput.touchJump = false; } }
            else vy -= 18 * dt;
            cc.Move((dir * spd + Vector3.up * vy) * dt);
            if (dir.sqrMagnitude > 0.01f) body.rotation = Quaternion.Slerp(body.rotation, Quaternion.LookRotation(dir), dt * 10);
            if (bodyPerson) bodyPerson.speed = sp; if (bodyAnim) bodyAnim.SetFloat("Speed", sp);
            if (cc.transform.position.y < -20) cc.transform.position = world.spawn;
        }

        void CameraFollow(float dt)
        {
            var target = Focus + Vector3.up * (mode == Mode.Walk ? 1.6f : mode == Mode.Drive ? 2.2f : 4f);
            float dist = mode == Mode.Walk ? camDist : mode == Mode.Drive ? camDist + 3 : camDist + 16;
            float yaw = yawLook;
            if (mode == Mode.Drive && car != null) yaw = Mathf.LerpAngle(yawLook, car.yaw * Mathf.Rad2Deg, 0.85f);
            if (mode == Mode.Fly) yaw = plane.yaw * Mathf.Rad2Deg;
            var rot = Quaternion.Euler(mode == Mode.Fly ? 12 : pitchLook, yaw, 0);
            var want = target - rot * Vector3.forward * dist;
            // keep the camera out of walls
            RaycastHit hit;
            if (mode == Mode.Walk && Physics.SphereCast(target, 0.25f, (want - target).normalized, out hit, dist, ~0, QueryTriggerInteraction.Ignore) && !hit.collider.GetComponent<CharacterController>())
                want = target + (want - target).normalized * Mathf.Max(0.8f, hit.distance - 0.2f);
            cam.transform.position = Vector3.Lerp(cam.transform.position, want, 1 - Mathf.Exp(-dt * 12));
            cam.transform.rotation = Quaternion.LookRotation(target - cam.transform.position);
        }

        // ---------- the action button (E)
        public struct Near { public string k, text; public Car car; public Cafe cafe; public Walker th; }
        public Near FindNear()
        {
            var n = new Near();
            if (mode == Mode.Fly) return n;
            if (mode == Mode.Drive)
            {
                if (car.taxi && !jobs.HasFare) { n.k = "taxi"; n.text = "التاكسي: شغلانة أو نزول"; return n; }
                n.k = "exit"; n.text = "انزل من العربية"; return n;
            }
            var p = cc.transform.position;
            foreach (var th in people.thieves) if ((th.t.position - p).sqrMagnitude < 9) { n.k = "catch"; n.th = th; n.text = "امسك الحرامي"; return n; }
            foreach (var c in world.cafes) if ((c.door - p).sqrMagnitude < 30) { n.k = "cafe"; n.cafe = c; n.text = st.cafes.Contains(c.id) ? "كافيه " + (c.id + 1) + " بتاعك" : "كافيه " + (c.id + 1) + ": اشتريه"; return n; }
            if ((world.airDesk - p).sqrMagnitude < 49) { n.k = "security"; n.text = "اشتغل في أمن المطار"; return n; }
            if ((world.airGate - p).sqrMagnitude < 49 || (plane.t.position - p).sqrMagnitude < 160) { n.k = "fly"; n.text = "اركب الطيارة"; return n; }
            if ((world.council - p).sqrMagnitude < 64) { n.k = "council"; n.text = "مجلس المدينة"; return n; }
            if (p.x > C.LAND_X0 && p.x < C.LAND_X1 && p.z > C.LAND_Z0 && p.z < C.LAND_Z1) { n.k = "build"; n.text = "ابني هنا"; return n; }
            foreach (var c in traffic.cars) if ((!c.ai && (c.Pos - p).sqrMagnitude < 12) || (c.ai && c.speed < 3 && (c.Pos - p).sqrMagnitude < 10)) { n.k = "car"; n.car = c; n.text = c.taxi ? "اركب التاكسي" : "اركب العربية"; return n; }
            foreach (var r in world.regions) if (r.runwayLen > 0 && r.name != "مدينة أسير" && (r.runway - p).sqrMagnitude < 400) { n.k = "fly"; n.text = "اركب الطيارة"; return n; }
            if (!jobs.Guarding && (world.council - p).sqrMagnitude < 1600) { n.k = "guard"; n.text = "اشتغل حارس في الشوارع"; return n; }
            return n;
        }

        public void Act() { Act(FindNear()); }
        void Act(Near n)
        {
            if (n.k == null) return;
            switch (n.k)
            {
                case "car":
                    Cursor.lockState = CursorLockMode.None; mode = Mode.Drive; car = n.car; car.ai = false; car.speed = 0; body.gameObject.SetActive(false); cc.enabled = false;
                    ui.Toast(car.taxi ? "دوس E تاني عشان تبدأ شغلانة التاكسي" : "سوق بالأسهم أو WASD، و E عشان تنزل"); break;
                case "exit":
                    mode = Mode.Walk; var side = car.t.TransformPoint(new Vector3(-2.4f, 0, 0)); cc.transform.position = side + Vector3.up * 0.2f;
                    cc.enabled = true; body.gameObject.SetActive(true); car = null; jobs.EndFare(); break;
                case "fare": jobs.StartFare(); break;
                case "taxi": ui.TaxiPanel(); break;
                case "catch": jobs.Catch(n.th); break;
                case "cafe": ui.CafePanel(n.cafe); break;
                case "security": ui.Security(); break;
                case "fly": ui.FlyPanel(); break;
                case "council": ui.CouncilPanel(); break;
                case "build": ui.BuildPanel(cc.transform.position); break;
                case "guard": jobs.StartGuard(); break;
            }
        }

        public void ExitCar() { Act(new Near { k = "exit" }); }
        public void Board(Region from)
        {
            plane.Reset(from); mode = Mode.Fly; body.gameObject.SetActive(false); cc.enabled = false;
            plane.throttle = 0.2f; ui.Toast("الطيارة: W/S أو Shift للبنزين، الأسهم فوق وتحت للمقدمة، A/D تميل. انزل على أي ممر ووقف.");
        }
        public void LeavePlane(Vector3 at)
        {
            mode = Mode.Walk; cc.enabled = false; cc.transform.position = at + new Vector3(0, 0.4f, -14); cc.enabled = true; body.gameObject.SetActive(true);
        }
        public void Teleport(Vector3 at) { if (mode != Mode.Walk) return; cc.enabled = false; cc.transform.position = at; cc.enabled = true; }

        public void SetQuality(int q)
        {
            quality = Mathf.Clamp(q, 0, 3); st.quality = quality; st.Save();
            Gfx.Apply(quality, cam, sky.sun); people.SetCount(Gfx.Crowd(quality));
        }

        void OnApplicationPause(bool p) { if (p && st != null) st.Save(); }
        void OnDestroy() { if (st != null) st.Save(); if (I == this) I = null; }
    }
}
