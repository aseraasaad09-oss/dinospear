// People on the pavements: 30 to 45 walkers go round the blocks, stop now and then and look around.
// Thieves (street guard job) run away from the player. Optional: use your own character prefabs with an Animator
// that has a float parameter "Speed" (Idle/Walk/Run blend), set on City3DGame.characterPrefabs.
using System.Collections.Generic;
using UnityEngine;

namespace AserCity3D
{
    public class Walker
    {
        public Transform t; public Person body; public Animator anim;
        public Rect block; public float along, speed, wait, perim; public int dir;
        public bool thief; public Vector3 vel;
    }

    public class CityPeople
    {
        public readonly List<Walker> walkers = new List<Walker>();
        public readonly List<Walker> thieves = new List<Walker>();
        readonly Transform root; readonly CityWorld w; readonly Rng r = new Rng(21);
        readonly GameObject[] prefabs;

        public CityPeople(Transform parent, CityWorld w, GameObject[] prefabs)
        {
            this.w = w; this.prefabs = prefabs;
            root = new GameObject("People").transform; root.SetParent(parent, false);
        }

        public Walker Make(Person.Look look, int seed)
        {
            var wk = new Walker();
            if (prefabs != null && prefabs.Length > 0 && prefabs[seed % prefabs.Length])
            {
                wk.t = Object.Instantiate(prefabs[seed % prefabs.Length], root).transform;
                wk.anim = wk.t.GetComponentInChildren<Animator>();
            }
            else { wk.body = Person.Make(root, look, seed); wk.t = wk.body.transform; wk.body.lookAround = true; }
            return wk;
        }

        public void SetCount(int n)
        {
            n = Mathf.Clamp(n, 0, 80);
            while (walkers.Count > n) { var x = walkers[walkers.Count - 1]; Object.Destroy(x.t.gameObject); walkers.RemoveAt(walkers.Count - 1); }
            var looks = new[] { Person.Look.Man, Person.Look.Man2, Person.Look.Galabeya, Person.Look.Woman, Person.Look.Woman2 };
            while (walkers.Count < n)
            {
                int k = walkers.Count; var wk = Make(looks[k % looks.Length], k + 3);
                var b = w.curbs[r.I(0, w.curbs.Count)];
                wk.block = new Rect(b.xMin + 1.6f, b.yMin + 1.6f, b.width - 3.2f, b.height - 3.2f);
                wk.perim = 2 * (wk.block.width + wk.block.height); wk.along = r.F() * wk.perim; wk.dir = r.F() < 0.5f ? 1 : -1;
                wk.speed = r.R(1.1f, 1.6f);
                walkers.Add(wk);
            }
        }

        Vector3 OnPerimeter(Rect b, float a, out Vector3 fwd)
        {
            float wd = b.width, ht = b.height; a = Mathf.Repeat(a, 2 * (wd + ht));
            if (a < wd) { fwd = Vector3.right; return new Vector3(b.xMin + a, 0.25f, b.yMin); }
            a -= wd; if (a < ht) { fwd = Vector3.forward; return new Vector3(b.xMax, 0.25f, b.yMin + a); }
            a -= ht; if (a < wd) { fwd = Vector3.left; return new Vector3(b.xMax - a, 0.25f, b.yMax); }
            a -= wd; fwd = Vector3.back; return new Vector3(b.xMin, 0.25f, b.yMax - a);
        }

        public void SpawnThief(Vector3 near)
        {
            var th = Make(Person.Look.Thief, 900 + thieves.Count); th.thief = true;
            var b = w.curbs[r.I(0, w.curbs.Count)];
            for (int k = 0; k < 10; k++) { var c = w.curbs[r.I(0, w.curbs.Count)]; if (Vector2.Distance(c.center, new Vector2(near.x, near.z)) < 200) { b = c; break; } }
            th.t.position = new Vector3(b.center.x + 22, 0.25f, b.center.y);
            thieves.Add(th);
        }
        public void Remove(Walker th) { thieves.Remove(th); Object.Destroy(th.t.gameObject); }

        public void Tick(float dt, Vector3 player)
        {
            foreach (var wk in walkers)
            {
                float sp = 0;
                if (wk.wait > 0) wk.wait -= dt;
                else
                {
                    wk.along += wk.dir * wk.speed * dt; sp = wk.speed;
                    if (r.F() < dt * 0.04f) wk.wait = r.R(2, 6);
                    // step aside for the player
                }
                Vector3 fwd; var p = OnPerimeter(wk.block, wk.along, out fwd); if (wk.dir < 0) fwd = -fwd;
                var away = p - player; away.y = 0; if (away.magnitude < 1.4f) p += away.normalized * (1.4f - away.magnitude);
                wk.t.position = p; if (sp > 0) wk.t.rotation = Quaternion.Slerp(wk.t.rotation, Quaternion.LookRotation(fwd), dt * 6);
                if (wk.body) wk.body.speed = sp; if (wk.anim) wk.anim.SetFloat("Speed", sp);
            }
            foreach (var th in thieves)
            {
                var d = th.t.position - player; d.y = 0; float dist = d.magnitude;
                Vector3 want = dist < 30 ? d.normalized * 5.6f : (dist > 60 ? -d.normalized * 1.5f : Vector3.zero);
                th.vel = Vector3.Lerp(th.vel, want, dt * 3);
                var np = th.t.position + th.vel * dt;
                if (Physics.CheckSphere(np + Vector3.up, 0.4f, ~0, QueryTriggerInteraction.Ignore)) { th.vel = Quaternion.Euler(0, 90, 0) * th.vel; np = th.t.position + th.vel * dt; }
                np.x = Mathf.Clamp(np.x, C.X0, C.EDGE); np.z = Mathf.Clamp(np.z, C.X0, C.EDGE); np.y = 0.1f;
                th.t.position = np; if (th.vel.sqrMagnitude > 0.1f) th.t.rotation = Quaternion.LookRotation(th.vel);
                if (th.body) th.body.speed = th.vel.magnitude; if (th.anim) th.anim.SetFloat("Speed", th.vel.magnitude);
            }
        }
    }
}
