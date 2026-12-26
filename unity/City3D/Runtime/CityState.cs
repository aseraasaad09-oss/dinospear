// Money and save for City 3D: cafés, what you built on your land, reputation, jobs, the council.
// Coins go through City3DBridge so Aser World can plug in its own wallet; without it they are kept in PlayerPrefs.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AserCity3D
{
    // Aser World (or the Claude Code session on the PC) can set these to use the game's own money and save.
    public static class City3DBridge
    {
        public static Func<long> GetCoins;
        public static Action<long> AddCoins;
        public static Action<string> OnToast;          // show City 3D messages in Aser World's own UI
        public static Action OnLeave;                  // called when the player leaves City 3D
        public static string ReturnScene;              // the scene to go back to (set by City3DPortal)
    }

    [Serializable]
    public class Built { public string t; public int x, z, paid; }

    [Serializable]
    public class CityState
    {
        public List<int> cafes = new List<int>();
        public List<Built> built = new List<Built>();
        public float rep;
        public int jobs;
        public bool mayor, cand;
        public int tax = 10, round;
        public long roundEnd, last;
        public bool seen;
        public string look = "Man";
        public int quality = -1;
        public bool scary = true;

        const string KEY = "city3d.save", COINS = "city3d.coins";
        public static CityState Load()
        {
            CityState s = null;
            try { s = JsonUtility.FromJson<CityState>(PlayerPrefs.GetString(KEY, "")); } catch { }
            if (s == null) s = new CityState();
            if (s.last == 0) s.last = Now();
            return s;
        }
        public void Save() { last = Now(); PlayerPrefs.SetString(KEY, JsonUtility.ToJson(this)); PlayerPrefs.Save(); }
        public static long Now() { return DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(); }

        public static long Coins
        {
            get { return City3DBridge.GetCoins != null ? City3DBridge.GetCoins() : long.Parse(PlayerPrefs.GetString(COINS, "300")); }
        }
        public static void Add(long n)
        {
            if (City3DBridge.AddCoins != null) { City3DBridge.AddCoins(n); return; }
            PlayerPrefs.SetString(COINS, Math.Max(0, Coins + n).ToString());
        }

        public static readonly Dictionary<string, BuildKind> Kinds = new Dictionary<string, BuildKind>
        {
            { "house", new BuildKind("بيت", 120, 0, 7, "d9c7a3") },
            { "shop", new BuildKind("محل", 320, 2, 6, "c98b55") },
            { "tower", new BuildKind("برج", 1400, 6, 42, "6f8aa6") },
            { "park", new BuildKind("جنينة", 80, 0, 0.4f, "3f8f3f") },
            { "fountain", new BuildKind("نافورة", 60, 0, 2, "cfc6b6") },
        };

        // coins per minute from cafés and shops, after tax (the mayor pays none and collects 14 a minute)
        public float PerMinute()
        {
            float n = 0;
            foreach (var id in cafes) n += C.CafePay(id);
            foreach (var b in built) { BuildKind k; if (Kinds.TryGetValue(b.t, out k)) n += k.pay; }
            n *= 1 - (mayor ? 0 : tax / 100f);
            if (mayor) n += 14;
            return n;
        }
        // money made while the game was closed, up to 8 hours
        public int Offline()
        {
            float mins = Mathf.Min(C.OFFLINE_CAP_MIN, (Now() - last) / 60000f);
            return mins < 1 ? 0 : Mathf.FloorToInt(PerMinute() * mins);
        }
    }

    public class BuildKind
    {
        public string ar; public int price, pay; public float h; public Color col;
        public BuildKind(string ar, int price, int pay, float h, string col) { this.ar = ar; this.price = price; this.pay = pay; this.h = h; this.col = Tex.Hex(col); }
    }
}
