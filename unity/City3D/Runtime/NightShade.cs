// The night creature. After midnight (game clock) when you walk alone, something very tall starts following you.
// It only moves when you are not looking at it, the street lamps near you flicker, a heartbeat grows louder,
// colours drain and the edges go dark. If it reaches you: it is suddenly in your face with a scream. Then it is gone.
// Can be switched off in the menu ("الرعب بالليل").
using UnityEngine;

namespace AserCity3D
{
    public class NightShade
    {
        readonly Transform t; readonly AudioSource heart, scream, whisper;
        float cool = 40, scare, fear, flicker;
        bool active;
        readonly Rng r = new Rng(666);

        public NightShade(Transform parent)
        {
            t = Models.Shade(parent); t.gameObject.SetActive(false);
            var ag = new GameObject("shade audio"); ag.transform.SetParent(parent, false);
            heart = ag.AddComponent<AudioSource>(); heart.clip = Beat(); heart.spatialBlend = 0; heart.volume = 0;
            scream = ag.AddComponent<AudioSource>(); scream.clip = Scream(); scream.spatialBlend = 0; scream.volume = 1;
            whisper = t.gameObject.AddComponent<AudioSource>(); whisper.clip = Whisper(); whisper.loop = true; whisper.spatialBlend = 1; whisper.maxDistance = 40; whisper.rolloffMode = AudioRolloffMode.Linear; whisper.volume = 0.6f;
        }

        public void Tick(float dt, Vector3 player, Camera cam, DayNight sky, bool allowed, CityUI ui)
        {
            bool deepNight = sky.clock < 0.18f || sky.clock > 0.96f;
            if (scare > 0)
            {
                scare -= dt;
                t.position = cam.transform.position + cam.transform.forward * 0.9f - Vector3.up * 3.1f;
                var bf = -cam.transform.forward; bf.y = 0; if (bf.sqrMagnitude > 0.001f) t.rotation = Quaternion.LookRotation(bf);
                cam.transform.position += Random.insideUnitSphere * 0.08f * scare;
                if (ui) ui.flash = Mathf.Max(ui.flash, scare);
                if (scare <= 0) { Hide(); cool = 90 + r.F() * 90; }
                PostFX.Fear(1); return;
            }
            if (!allowed || !deepNight) { if (active) Hide(); fear = Mathf.MoveTowards(fear, 0, dt); PostFX.Fear(fear); heart.volume = fear * 0.6f; return; }
            if (!active)
            {
                cool -= dt;
                if (cool <= 0)
                {
                    active = true; t.gameObject.SetActive(true);
                    var back = -cam.transform.forward; back.y = 0; back.Normalize();
                    t.position = player + Quaternion.Euler(0, r.R(-50, 50), 0) * back * 28; t.position = new Vector3(t.position.x, 0.25f, t.position.z);
                    whisper.Play(); heart.loop = true; heart.Play();
                }
                return;
            }
            var to = player - t.position; to.y = 0; float d = to.magnitude;
            var vp = cam.WorldToViewportPoint(t.position + Vector3.up * 2);
            bool seen = vp.z > 0 && vp.x > 0.05f && vp.x < 0.95f && vp.y > 0 && vp.y < 1 && !Physics.Linecast(cam.transform.position, t.position + Vector3.up * 2.5f, ~0, QueryTriggerInteraction.Ignore);
            if (!seen) t.position += to.normalized * Mathf.Lerp(3.5f, 7.5f, Mathf.InverseLerp(30, 6, d)) * dt;
            else { flicker += dt; if (flicker > 6 && d > 10) { /* stared at too long: it slips away and comes back later */ Hide(); cool = 30; return; } }
            t.rotation = Quaternion.LookRotation(to.normalized);
            fear = Mathf.Clamp01(Mathf.InverseLerp(30, 4, d));
            heart.volume = 0.25f + fear * 0.75f; heart.pitch = 0.8f + fear * 0.9f;
            PostFX.Fear(fear);
            // lamps flicker near it
            foreach (var l in sky.pool) if (l.enabled) l.intensity = r.F() < fear * 0.5f ? 0.1f : 2.4f;
            if (d < 2.2f) { scare = 1.6f; scream.Play(); whisper.Stop(); heart.Stop(); }
        }
        void Hide() { active = false; flicker = 0; t.gameObject.SetActive(false); whisper.Stop(); heart.Stop(); fear = 0; PostFX.Fear(0); }

        // ---- sounds made in code
        static AudioClip Beat()
        {
            int rate = 22050, n = rate; var d = new float[n];
            for (int i = 0; i < n; i++)
            {
                float tt = i / (float)rate, a = 0;
                foreach (var start in new[] { 0f, 0.22f }) { float u = tt - start; if (u > 0 && u < 0.16f) a += Mathf.Sin(u * 2 * Mathf.PI * (55 - u * 120)) * Mathf.Exp(-u * 26) * (start == 0 ? 1 : 0.7f); }
                d[i] = a * 0.9f;
            }
            var c = AudioClip.Create("heartbeat", n, 1, rate, false); c.SetData(d, 0); return c;
        }
        static AudioClip Scream()
        {
            int rate = 22050, n = (int)(rate * 1.4f); var d = new float[n]; var r = new Rng(9); float ph = 0, ph2 = 0;
            for (int i = 0; i < n; i++)
            {
                float tt = i / (float)rate, env = Mathf.Min(1, tt * 30) * Mathf.Exp(-tt * 1.6f);
                ph += 2 * Mathf.PI * (900 + Mathf.Sin(tt * 37) * 180 - tt * 300) / rate; ph2 += 2 * Mathf.PI * (1330 + Mathf.Sin(tt * 23) * 260) / rate;
                d[i] = Mathf.Clamp((Mathf.Sin(ph) * 0.5f + Mathf.Sign(Mathf.Sin(ph2)) * 0.25f + (r.F() - 0.5f) * 0.7f) * env * 1.4f, -1, 1);
            }
            var c = AudioClip.Create("scream", n, 1, rate, false); c.SetData(d, 0); return c;
        }
        static AudioClip Whisper()
        {
            int rate = 22050, n = rate * 3; var d = new float[n]; var r = new Rng(3); float lp = 0;
            for (int i = 0; i < n; i++)
            {
                float tt = i / (float)rate; lp += ((r.F() - 0.5f) - lp) * 0.08f;
                float env = Mathf.Pow(Mathf.Abs(Mathf.Sin(tt * 2.1f) * Mathf.Sin(tt * 0.7f + 1)), 2);
                d[i] = lp * env * 2.2f;
            }
            var c = AudioClip.Create("whisper", n, 1, rate, false); c.SetData(d, 0); return c;
        }
    }
}
