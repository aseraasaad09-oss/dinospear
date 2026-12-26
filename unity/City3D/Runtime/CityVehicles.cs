// Cars and the plane. Traffic drives itself on the lanes, turns at crossings and stops for you.
// Parked cars and taxis can be driven. The plane takes off from the airport and lands on any region's runway.
using System.Collections.Generic;
using UnityEngine;

namespace AserCity3D
{
    public class Car
    {
        public Transform t; public Transform[] wheels; public Light head; public Material headMat;
        public float speed, yaw; public bool ai, taxi;
        public int axis, ri, dir; public float s, cruise;
        public Vector3 Pos { get { return t.position; } }
    }

    public class Traffic
    {
        public readonly List<Car> cars = new List<Car>();
        readonly Transform root; readonly Rng r = new Rng(5);
        static readonly string[] COLORS = { "c0392b", "2c3e50", "ecf0f1", "16a085", "8e44ad", "d35400", "7f8c8d", "1f4e8c", "111111", "f9a825" };
        const float LANE = 3.8f;

        public Traffic(Transform parent) { root = new GameObject("Traffic").transform; root.SetParent(parent, false); }

        public Car Add(Vector3 at, float yawDeg, Color col, bool taxi, bool ai)
        {
            var c = new Car { ai = ai, taxi = taxi, yaw = yawDeg * Mathf.Deg2Rad };
            c.t = Models.Car(root, taxi ? Tex.Hex("f9c21a") : col, taxi, out c.wheels, out var heads, out c.headMat); c.head = heads[0];
            c.t.position = at; c.t.eulerAngles = new Vector3(0, yawDeg, 0);
            cars.Add(c); return c;
        }
        public void Spawn(int count, CityWorld w)
        {
            for (int k = 0; k < count; k++)
            {
                var c = Add(Vector3.zero, 0, Tex.Hex(COLORS[k % COLORS.Length]), k % 5 == 0, true);
                c.axis = k % 2; c.ri = r.I(0, C.N + 1); c.dir = r.F() < 0.5f ? 1 : -1; c.s = r.R(C.X0 + 10, C.EDGE - 10); c.cruise = 9 + (k % 4) * 2; c.speed = c.cruise;
                Place(c);
            }
            // parked cars you can take, and taxis for the taxi job
            Add(w.council + new Vector3(12, 0, 4), 90, Tex.Hex("b71c1c"), false, false);
            Add(w.council + new Vector3(-12, 0, 4), -90, Tex.Hex("f9a825"), true, false);
            Add(w.land + new Vector3(10, 0, 10), 0, Tex.Hex("1565c0"), false, false);
            Add(new Vector3(w.airGate.x + 40, 0, C.AIR_TERM_Z - 8), 90, Tex.Hex("f9a825"), true, false);
            Add(new Vector3(C.RoadCenter(2) + 5, 0, C.RoadCenter(6) - 8), 0, Tex.Hex("f9a825"), true, false);
            Add(new Vector3(C.RoadCenter(6) - 5, 0, C.RoadCenter(2) + 8), 180, Tex.Hex("2e7d32"), false, false);
        }
        void Place(Car c)
        {
            float rc = C.RoadCenter(c.ri);
            Vector3 p; float yaw;
            if (c.axis == 0) { p = new Vector3(c.s, 0, rc - c.dir * LANE); yaw = c.dir > 0 ? 90 : -90; }
            else { p = new Vector3(rc + c.dir * LANE, 0, c.s); yaw = c.dir > 0 ? 0 : 180; }
            c.t.position = p; c.yaw = yaw * Mathf.Deg2Rad; c.t.eulerAngles = new Vector3(0, yaw, 0);
        }

        public void Tick(float dt, Vector3 player, Car mine, bool night)
        {
            foreach (var c in cars)
            {
                bool lit = night && (c.ai || c == mine);
                if (c.head.enabled != lit) { c.head.enabled = lit; c.head.intensity = lit ? 3.5f : 0; Mats.Emission(c.headMat, Tex.Hex("fff6d8") * (lit ? 3f : 0.2f)); }
                if (!c.ai) continue;
                // stop for the player and for the car in front
                var fwd = c.t.forward; float want = c.cruise;
                var toP = player - c.t.position; toP.y = 0;
                if (Vector3.Dot(toP, fwd) > 0 && Vector3.Dot(toP, fwd) < 12 && Vector3.Cross(fwd, toP).magnitude < 2.6f) want = 0;
                foreach (var o in cars)
                {
                    if (o == c) continue; var d = o.t.position - c.t.position; d.y = 0; float ahead = Vector3.Dot(d, fwd);
                    if (ahead > 0 && ahead < 9 && Vector3.Cross(fwd, d).magnitude < 2.2f) { want = Mathf.Min(want, o.ai ? Mathf.Max(0, o.speed - 1) : 0); }
                }
                c.speed += (want - c.speed) * Mathf.Min(1, dt * 2);
                float ns = c.s + c.dir * c.speed * dt;
                // crossings: sometimes turn onto the cross road
                for (int m = 0; m <= C.N; m++)
                {
                    float x = C.RoadCenter(m); if ((c.s - x) * (ns - x) > 0 || Mathf.Abs(ns - x) > 2) continue;
                    if (r.F() < 0.35f && m != 0 && m != C.N)
                    {
                        float old = C.RoadCenter(c.ri); c.axis = 1 - c.axis; c.ri = m; c.s = old; c.dir = r.F() < 0.5f ? 1 : -1; ns = c.s; break;
                    }
                }
                if (ns < C.X0 + 4 || ns > C.EDGE - 4) { c.dir = -c.dir; ns = Mathf.Clamp(ns, C.X0 + 4, C.EDGE - 4); }
                c.s = ns; Place(c);
                foreach (var w in c.wheels) w.Rotate(c.speed * dt / 0.38f * Mathf.Rad2Deg, 0, 0, Space.Self);
            }
        }

        // driving: arrows/WASD or the phone stick. Buildings and the sea stop you.
        public static void Drive(Car c, Vector2 input, float dt)
        {
            float maxF = c.taxi ? 26 : 30;
            c.speed += (input.y > 0 ? input.y * 14 : input.y * 20) * dt; if (Mathf.Abs(input.y) < 0.05f) c.speed *= 1 - dt * 0.8f;
            c.speed = Mathf.Clamp(c.speed, -8, maxF);
            c.yaw += input.x * dt * 1.8f * Mathf.Min(1, Mathf.Abs(c.speed) / 6) * Mathf.Sign(c.speed == 0 ? 1 : c.speed);
            var np = c.t.position + new Vector3(Mathf.Sin(c.yaw), 0, Mathf.Cos(c.yaw)) * c.speed * dt;
            if (Physics.CheckSphere(np + Vector3.up * 1.4f, 1.1f, ~0, QueryTriggerInteraction.Ignore) || Mathf.Abs(np.x) > 3500 || Mathf.Abs(np.z) > 3500) c.speed *= -0.3f;
            else c.t.position = np;
            c.t.eulerAngles = new Vector3(0, c.yaw * Mathf.Rad2Deg, 0);
            foreach (var w in c.wheels) w.Rotate(c.speed * dt / 0.38f * Mathf.Rad2Deg, 0, 0, Space.Self);
        }
    }

    public class Plane
    {
        public Transform t; public float speed, pitch, roll, yaw, throttle; public bool air; public string home = "مدينة أسير";
        readonly CityWorld w;
        public Plane(Transform parent, CityWorld w) { this.w = w; t = Models.Plane(parent); Reset(w.regions[0]); }

        public void Reset(Region at)
        {
            home = at.name; speed = pitch = roll = throttle = 0; air = false; yaw = at.runwayYaw * Mathf.Deg2Rad;
            t.position = at.runway + Vector3.up * Ground(at.runway); Apply();
        }
        float Ground(Vector3 p)
        {
            if (Vector2.Distance(new Vector2(p.x, p.z), new Vector2(C.ISL_X, C.ISL_Z)) < C.ISL_R) return 0.26f;
            return 0.04f;
        }
        bool InSea(Vector3 p)
        {
            if (Vector2.Distance(new Vector2(p.x, p.z), new Vector2(C.ISL_X, C.ISL_Z)) < C.ISL_R + 20) return false;
            return p.x > C.SEA_X + 10;
        }
        Region OnRunway(Vector3 p)
        {
            foreach (var r in w.regions)
            {
                if (r.runwayLen <= 0) continue;
                var d = p - r.runway; float along = d.x * Mathf.Sin(r.runwayYaw * Mathf.Deg2Rad) + d.z * Mathf.Cos(r.runwayYaw * Mathf.Deg2Rad);
                float side = d.x * Mathf.Cos(r.runwayYaw * Mathf.Deg2Rad) - d.z * Mathf.Sin(r.runwayYaw * Mathf.Deg2Rad);
                if (along > -60 && along < r.runwayLen + 20 && Mathf.Abs(side) < 26) return r;
            }
            return null;
        }

        // returns "crash", "landed:<region>" or null
        public string Fly(float throttleIn, float pitchIn, float rollIn, float dt)
        {
            throttle = Mathf.Clamp01(throttle + throttleIn * dt * 0.5f);
            float thrust = throttle * 26 - speed * 0.32f;
            speed = Mathf.Max(0, speed + thrust * dt);
            if (air) { roll += (rollIn * 0.9f - roll) * dt * 2; pitch += (pitchIn * 0.5f - pitch) * dt * 1.6f; yaw += roll * dt * 0.7f * Mathf.Min(1, speed / 30); }
            else { roll *= 0.9f; yaw += rollIn * dt * 0.5f; if (speed > 38 && pitchIn > 0) pitch = Mathf.Min(0.25f, pitch + dt * 0.4f); else pitch = Mathf.Max(0, pitch - dt); }
            float lift = Mathf.Max(0, (speed - 34) * 0.55f) * (0.6f + pitch * 2) - 9.8f;
            var v = new Vector3(Mathf.Sin(yaw) * Mathf.Cos(pitch), Mathf.Sin(pitch), Mathf.Cos(yaw) * Mathf.Cos(pitch)) * speed * dt;
            var p = t.position + v; if (air) p.y += lift * dt * 0.25f;
            float vs = v.y / Mathf.Max(dt, 1e-4f);
            if (!air && p.y > 1.5f) air = true;
            float g = Ground(p); string result = null;
            if (p.y <= g)
            {
                var rw = OnRunway(p);
                if (air && (vs < -9 || Mathf.Abs(roll) > 0.5f || InSea(p) || speed > 75)) return "crash";
                p.y = g; if (air) { air = false; pitch = 0; }
                if (rw == null && speed > 8 && !InSea(p)) speed *= 1 - dt * 1.5f;
                if (speed < 2 && throttle < 0.05f) result = "landed:" + (rw != null ? rw.name : "");
            }
            if (air && InSea(p) && p.y < 0.5f) return "crash";
            // hitting a building, a tower or a hill
            if (air && p.y > 1 && Physics.CheckSphere(p + Vector3.up * 2.6f, 1.6f, ~0, QueryTriggerInteraction.Ignore)) return "crash";
            if (p.y > 900) p.y = 900;
            t.position = p; Apply();
            return result;
        }
        void Apply() { t.rotation = Quaternion.Euler(0, yaw * Mathf.Rad2Deg, 0) * Quaternion.Euler(-pitch * Mathf.Rad2Deg, 0, 0) * Quaternion.Euler(0, 0, -roll * Mathf.Rad2Deg); }
    }
}
