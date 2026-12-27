// The country rules of Aser World in plain C#: the same rules as games/aserworld/sim.js in the light version, line for line, with the same numbers
// (read from game.json) and the same words. No Unity calls. Only the host runs it: Do() for an order, Tick() ten times a second. Both answer with what happened.
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace AserWorld.Country
{
    using Map = Dictionary<string, object>;

    // ---------- the numbers, out of game.json (keys with or without "AW_")
    public class Tables
    {
        public class BuildInfo { public string Name, Gives; public double W, D, H, Money, Wood, Stone, Iron, Seconds; }
        public class GovInfo { public string Name, Does; public double Tax, Soldier, Time; }
        public class LawInfo { public string Name, Does; public Dictionary<string, double> Fx = new Dictionary<string, double>(); }
        public class DayGoal { public string K, Name; public double Need, Prize; }
        public class CityInfo { public string K; public double La, Lo; }

        public readonly Dictionary<string, BuildInfo> Build = new Dictionary<string, BuildInfo>();
        public readonly Dictionary<string, GovInfo> Gov = new Dictionary<string, GovInfo>();
        public readonly Dictionary<string, LawInfo> Law = new Dictionary<string, LawInfo>();
        public readonly Dictionary<string, string> Promise = new Dictionary<string, string>(), Money = new Dictionary<string, string>(), ItemName = new Dictionary<string, string>();
        public readonly Dictionary<string, double> Stack = new Dictionary<string, double>();
        public readonly List<string> Rival = new List<string>(), Letters = new List<string>(), Notes = new List<string>(), Signs = new List<string>();
        public readonly List<DayGoal> Day = new List<DayGoal>(); public readonly Dictionary<string, KeyValuePair<string, double>> Story = new Dictionary<string, KeyValuePair<string, double>>();
        public readonly List<CityInfo> City = new List<CityInfo>(); public readonly List<CityInfo> Realms = new List<CityInfo>();

        public static Tables Load(string gameJson)
        {
            var g = Json.Obj(Json.Read(gameJson)); var t = new Tables();
            Func<string, object> of = k => { object v = Json.Get(g, "AW_" + k) ?? Json.Get(g, k); if (v == null) throw new Exception("game.json has no AW_" + k); return v; };
            foreach (var e in Json.Obj(of("BUILD"))) { var a = Json.List(e.Value); t.Build[e.Key] = new BuildInfo { Name = Json.Str(a[0]), W = Json.Num(a[1]), D = Json.Num(a[2]), H = Json.Num(a[3]), Money = Json.Num(a[4]), Wood = Json.Num(a[5]), Stone = Json.Num(a[6]), Iron = Json.Num(a[7]), Seconds = Json.Num(a[8]), Gives = Json.Str(a[9]) }; }
            foreach (var e in Json.Obj(of("GOV"))) { var a = Json.List(e.Value); t.Gov[e.Key] = new GovInfo { Name = Json.Str(a[0]), Does = Json.Str(a[1]), Tax = Json.Num(a[2]), Soldier = Json.Num(a[3]), Time = Json.Num(a[4]) }; }
            foreach (var e in Json.Obj(of("LAW"))) { var a = Json.List(e.Value); var l = new LawInfo { Name = Json.Str(a[0]), Does = Json.Str(a[1]) }; foreach (var f in Json.Obj(a[2])) l.Fx[f.Key] = Json.Num(f.Value); t.Law[e.Key] = l; }
            foreach (var e in Json.Obj(of("PROMISE"))) t.Promise[e.Key] = Json.Str(e.Value);
            foreach (var e in Json.Obj(of("FX"))) t.Money[e.Key] = Json.Str(Json.List(e.Value)[0]);
            t.Rival.AddRange(Json.List(of("RIVAL")).Select(Json.Str)); t.Letters.AddRange(Json.List(of("LETTER")).Select(Json.Str)); t.Notes.AddRange(Json.List(of("NOTE")).Select(Json.Str)); t.Signs.AddRange(Json.List(of("SIGN")).Select(Json.Str));
            foreach (var e in Json.List(of("DAY"))) { var a = Json.List(e); t.Day.Add(new DayGoal { K = Json.Str(a[0]), Name = Json.Str(a[1]), Need = Json.Num(a[2]), Prize = Json.Num(a[3]) }); }
            foreach (var e in Json.List(of("STORY"))) { var a = Json.List(e); t.Story[Json.Str(a[0])] = new KeyValuePair<string, double>(Json.Str(a[1]), Json.Num(a[2])); }
            foreach (var e in Json.Obj(of("CITY"))) { var a = Json.List(e.Value); t.City.Add(new CityInfo { K = e.Key, La = Json.Num(a[0]), Lo = Json.Num(a[1]) }); }
            foreach (var e in Json.List(of("REALMS"))) { var a = Json.List(e); t.Realms.Add(new CityInfo { K = Json.Str(a[0]), La = Json.Num(a[1]), Lo = Json.Num(a[2]) }); }
            var big = Json.Obj(of("BIG")); var pile = Json.Obj(of("PILE"));
            foreach (var e in Json.Obj(of("ITEMS"))) { var a = Json.List(e.Value); t.ItemName[e.Key] = Json.Str(a[0]); double v = Json.Num(Json.Get(big, e.Key)); if (v == 0) v = Json.Num(Json.Get(pile, Json.Str(a[2]))); t.Stack[e.Key] = v == 0 ? 1 : v; }
            return t;
        }
    }

    public class CountryRules
    {
        public readonly Tables T;
        public readonly List<Nation> Nations = new List<Nation>();
        public readonly List<War> Wars = new List<War>();
        readonly Dictionary<string, Nation> byId = new Dictionary<string, Nation>();
        readonly List<Player> players = new List<Player>(); readonly Dictionary<string, Player> pid = new Dictionary<string, Player>();
        readonly Func<long> clock; readonly Func<double> rnd; int made, slow; List<Event> ev = new List<Event>();

        // How many more of a thing fit in this player's bag. The host can put the game's own bag here; the default counts squares like the light version.
        public Func<Player, string, double> Fits; public Func<Player, int> BagSize = p => 64;
        // True when something saves this player from dying in a lost war (in the light version: the fruit of a second life).
        public Func<Player, bool> SecondLife = p => false;

        // clock = milliseconds since 1970, rnd = 0 to 1 (1 never comes)
        public CountryRules(Tables tables, Func<long> clock, Func<double> rnd)
        {
            T = tables; this.clock = clock; this.rnd = rnd; Fits = Squares;
            for (int i = 0; i < T.Realms.Count; i++) Realm(i);
        }
        public Nation Find(string id) { Nation n; return id != null && byId.TryGetValue(id, out n) ? n : null; }
        public Player Who(string id) { Player p; return id != null && pid.TryGetValue(id, out p) ? p : null; }
        public IEnumerable<Player> Players { get { return players; } }

        // ---------- small helpers, the same as in sim.js
        static double Round(double v) { return Math.Floor(v + .5); }
        static double Num(double v, double a, double b) { return double.IsNaN(v) || double.IsInfinity(v) ? a : Math.Min(b, Math.Max(a, v)); }
        static string Clean(string s, int n) { var b = new StringBuilder(); foreach (char c in s ?? "") if (c > 31 && c != '<' && c != '>' && c != '&' && c != '"') b.Append(c); string r = b.ToString().Trim(); return r.Length > n ? r.Substring(0, n) : r; }
        static bool Colour(string s) { return s != null && s.Length == 7 && s[0] == '#' && s.Skip(1).All(c => c >= '0' && c <= '9' || c >= 'a' && c <= 'f' || c >= 'A' && c <= 'F'); }
        static string Base36(long v) { if (v == 0) return "0"; string s = ""; while (v > 0) { s = "0123456789abcdefghijklmnopqrstuvwxyz"[(int)(v % 36)] + s; v /= 36; } return s; }
        public static double Hash(string s) { unchecked { uint h = 2166136261; foreach (char c in s) h = (h ^ c) * 16777619; h = (h ^ h >> 15) * 2246822507; return (h ^ h >> 13) / 4294967296.0; } }
        public static double Dist(double a, double b, double c, double d) { double y = (a - c) * 111320, x = (b - d) * 111320 * Math.Cos(a * Math.PI / 180); return Math.Sqrt(y * y + x * x); }
        double R(double a, double b) { return a + rnd() * (b - a); }
        double Squares(Player p, string k)
        {
            double st = Stack(k), used = 0; foreach (var e in p.Bag) used += Math.Ceiling(e.Value / Stack(e.Key));
            double h = p.Has(k); return Math.Max(0, Math.Min(1e9, Math.Max(0, BagSize(p) - used) * st + (st - h % st) % st));
        }
        double Stack(string k) { double v; return T.Stack.TryGetValue(k, out v) ? v : 1; }
        double LawFx(Nation n, string k, double d = 1) { foreach (string l in n.Laws) { Tables.LawInfo i; double e; if (T.Law.TryGetValue(l, out i) && i.Fx.TryGetValue(k, out e)) d = k == "j" ? d + e : d * e; } return d; }
        Tables.GovInfo GovOf(Nation n) { Tables.GovInfo g; return T.Gov.TryGetValue(n.Gov, out g) ? g : T.Gov["king"]; }
        public double Mood(Nation n) { double g = n.Gov == "army" ? -10 : n.Gov == "repub" ? 6 : n.Gov == "shura" ? 3 : 0; return Math.Max(0, Math.Min(100, Round(60 + LawFx(n, "j", 0) + g + (n.Pr != "" ? 5 : 0) - (n.Out > clock() ? 15 : 0)))); }
        // your own money against the pound
        public double CoinRate(Nation n) { return Math.Max(.05, Round((1 + Math.Min(4, n.Stock("money") / 40000)) * (.6 + Mood(n) / 100) * (1 + n.B.Count / 200.0) * (1 + .04 * Math.Sin(clock() / 3600e3 * 1.7 + Hash("c" + n.Id) * 40)) * 1000) / 1000); }

        // ---------- what the players hear
        void Say(Player p, string s, bool bad = false) { ev.Add(new Event { To = p.Id, T = "say", S = s, Bad = bad }); }
        void News(string s, string except = "") { ev.Add(new Event { T = "news", S = s, Except = except }); }
        void Tell(Player p) { ev.Add(new Event { To = p.Id, T = "me" }); }
        void Cast(Nation n) { n.Dirty = true; foreach (var p in players) if (p.Dim == "" && (p.Nat == n.Id || Dist(n.La, n.Lo, p.La, p.Lo) < 3600)) ev.Add(new Event { To = p.Id, T = "nat", Nation = n.Id }); }
        void Post(Nation n, Nation from, string s, string k = "")
        {
            n.Mail.Insert(0, new Letter { By = from.Name, Id = from.Id, S = s, K = k, At = clock() }); if (n.Mail.Count > 12) n.Mail.RemoveRange(12, n.Mail.Count - 12);
            Cast(n); if (n.On != "") ev.Add(new Event { To = n.On, T = "letter", S = s, Data = new Map { ["by"] = from.Name } });
        }
        List<Event> Out() { var e = ev; ev = new List<Event>(); return e; }

        // ---------- prizes: the first time you do something, and three goals a day
        void Done(Player p, string k) { if (!p.Flags.Add(k)) return; KeyValuePair<string, double> s; if (T.Story.TryGetValue(k, out s)) { p.Money += s.Value; ev.Add(new Event { To = p.Id, T = "win", K = k, S = s.Key, N = s.Value }); } }
        public long DayOf(long now) { return (long)Math.Floor((now + 72e5) / 864e5); }
        public List<Tables.DayGoal> DayGoals(long day) { return T.Day.OrderBy(a => Hash(day + a.K)).Take(3).ToList(); }
        void Today(Player p, long d) { if (p.Day != d) { p.Day = d; p.DayCount.Clear(); p.DayCities.Clear(); } }
        void Count(Player p, string k, double n = 1)
        {
            long d = DayOf(clock()); var l = DayGoals(d); var a = l.Find(x => x.K == k); Today(p, d); if (a == null || !(n > 0)) return;
            Func<string, double> c = x => { double v; return p.DayCount.TryGetValue(x, out v) ? v : 0; };
            double was = c(k); if (was >= a.Need) return; p.DayCount[k] = Math.Min(a.Need, was + n); if (p.DayCount[k] < a.Need) return;
            p.Money += a.Prize; ev.Add(new Event { To = p.Id, T = "win", K = k, S = a.Name, N = a.Prize });
            if (l.All(q => c(q.K) >= q.Need)) { p.Money += 3000; ev.Add(new Event { To = p.Id, T = "win", K = "day", S = "خلصت مهام النهارده كلها", N = 3000 }); }
        }

        // ---------- the ten kingdoms of the world
        static readonly string[] Kings = { "حورس", "تيتو", "إيفان", "سيمبا", "ألب", "سيف", "جاك", "لونج", "بلو", "إريك" }, Cols = { "#e2a02f", "#3f9d5a", "#6fa6d8", "#c9803a", "#8c8fa6", "#d8b04a", "#b5603a", "#4fae8a", "#d8633a", "#5a6fc4" };
        void Realm(int i)
        {
            var n = new Nation { Id = "r" + i, Bot = true, Name = T.Realms[i].K, King = "الملك " + Kings[i % 10], Col = Cols[i % 10], La = T.Realms[i].La, Lo = T.Realms[i].Lo, Men = 14 + i * 5 };
            Action<string, double, double> put = (k, x, z) => n.B.Add(new Building { I = n.B.Count, K = k, X = x, Z = z });
            put("palace", 0, 0); put("camp", 28, 0); put("camp", -28, 4); put("market", 0, 30); put("farm", 34, 30); put("farm", -34, 32); put("school", 0, -30);
            for (int k = 0; k < 14; k++) put(k % 4 == 3 ? "block" : "house", (k % 7 - 3) * 16, 52 + k / 7 * 18);
            for (int k = -4; k < 5; k++) put("wall", k * 8, -52);
            Add(n);
        }
        void Add(Nation n) { Nations.Add(n); byId[n.Id] = n; }

        // ---------- coming and going
        public List<Event> Join(Player p)
        {
            if (pid.ContainsKey(p.Id)) Drop(p.Id);
            long now = clock(); players.Add(p); pid[p.Id] = p; var n = Find(p.Nat); if (n == null) p.Nat = "";
            p.NatOld = p.NatOld.Where(x => x != p.Nat && Find(x) != null).Take(4).ToList();
            foreach (string x in p.NatOld) { var o = Find(x); if (!o.Frozen) { o.Frozen = true; o.On = ""; o.Dirty = true; } }
            if (n != null) { if (n.Frozen) { n.Frozen = false; n.At = now; } n.On = p.Id; n.King = p.Name; YieldOf(n); }
            if (p.Lord != "") { var r = Find(p.Lord); if (r != null && r.Bot && r.Lord == "") { r.Lord = p.Name; r.King = p.Name; } else if (r == null || r.Lord != p.Name) p.Lord = ""; }
            Tell(p); News(p.Name + " دخل العالم", p.Id); return Out();
        }
        public List<Event> Leave(string id) { Drop(id); return Out(); }
        void Drop(string id)
        {
            var p = Who(id); if (p == null) return;
            foreach (var w in Wars.ToList()) if (w.A == p.Nat || w.B == p.Nat) Over(w, w.A == p.Nat ? w.B : w.A, "هرب من الحرب");
            players.Remove(p); pid.Remove(id); var n = Find(p.Nat); if (n != null) { n.On = ""; n.At = clock(); n.Dirty = true; }
        }
        // Where the player stands on Earth. City is the real city within 1.5 km, or "".
        public List<Event> Move(string id, double la, double lo)
        {
            var p = Who(id); if (p == null) return Out();
            p.La = Num(la, -85, 85); p.Lo = Num(lo, -180, 180); var at = T.City.Find(c => Dist(c.La, c.Lo, p.La, p.Lo) < 1500); string city = at == null ? "" : at.K;
            if (city != p.City)
            {
                p.City = city; if (city != "" && p.Dim == "") { Today(p, DayOf(clock())); if (p.DayCities.Add(city)) Count(p, "city"); }
                if (city != "" && p.Seen.Add(city) && p.Seen.Count >= 10) Done(p, "tour");
                Tell(p);
            }
            return Out();
        }

        // ---------- an order from a player
        public List<Event> Do(string id, Command m)
        {
            var p = Who(id); if (p == null || m == null) return Out(); long now = clock(); if (p.Dead != 0) return Out();
            if (p.Jail > now && m.T != "bail") { Say(p, "إنت في السجن. فاضل " + Math.Ceiling((p.Jail - now) / 1000.0) + " ثانية", true); return Out(); }
            if (p.Dim != "" && "found build raze train war take coup duel gov law camp ballot".Split(' ').Contains(m.T)) { Say(p, "ده بُعد تاني، الحاجات دي في عالمك", true); return Out(); }
            switch (m.T)
            {
                case "found": Found(p, m, now); break; case "coin": SetCoin(p, m); break; case "build": Build(p, m, now); break; case "raze": Raze(p, m); break; case "take": Take(p); break;
                case "train": Train(p, m); break; case "gov": SetGov(p, m, now); break; case "law": SetLaw(p, m, now); break; case "camp": Campaign(p, m, now); break; case "ballot": Ballot(p, m); break;
                case "dip": Dip(p, m, now); break; case "natpick": Pick(p, m, now); break; case "war": StartWar(p, m, now); break; case "waryes": Answer(p, m, now); break;
                case "coup": Coup(p, m, now); break; case "duel": Duel(p, m, now); break; case "bail": Bail(p, now); break;
            }
            return Out();
        }

        // ---------- founding, money, building
        Coin Mint(Coin c)
        {
            if (c == null) return null; if (c.K != null && T.Money.ContainsKey(c.K)) return new Coin { K = c.K };
            string n = Clean(c.N, 16), s = Clean(c.S, 3); if (n == "") return null;
            return new Coin { N = n, S = s != "" ? s : n.Substring(0, 1), C = Colour(c.C) ? c.C : "#d9a93a", F = T.Notes.Contains(c.F) ? c.F : "coin", G = T.Signs.Contains(c.G) ? c.G : "moon" };
        }
        void Found(Player p, Command m, long now)
        {
            if (p.Nat != "") { Say(p, "عندك دولة بالفعل", true); return; }
            if (p.City != "" || T.City.Any(c => Dist(p.La, p.Lo, c.La, c.Lo) < 1900)) { Say(p, "ابعد عن المدينة شوية، محتاج أرض فاضية", true); return; }
            foreach (var o in Nations) if (Dist(o.La, o.Lo, p.La, p.Lo) < 700) { Say(p, "الأرض دي قريبة من " + o.Name, true); return; }
            if (p.Money < 2000 || p.Has("wood") < 40 || p.Has("stone") < 20) { Say(p, "محتاج ٢٠٠٠ جنيه و٤٠ خشب و٢٠ حجر", true); return; }
            p.Money -= 2000; p.Bag["wood"] -= 40; p.Bag["stone"] -= 20; string name = Clean(m.Name, 24);
            var n = new Nation { Id = "n" + Base36((long)Math.Floor(rnd() * 1e9)) + Base36(made++), Name = name != "" ? name : "دولة " + p.Name, King = p.Name, Col = Colour(m.Col) ? m.Col : "#c94f3a", La = p.La, Lo = p.Lo, At = now, On = p.Id, Next = 1, Coin = Mint(m.Coin) };
            n.B.Add(new Building { K = "palace", S = now, E = now + 20000 }); Add(n); p.Nat = n.Id; Done(p, "nation"); News(p.Name + " أسّس " + n.Name); Cast(n); Tell(p);
        }
        void SetCoin(Player p, Command m)
        {
            var n = Find(p.Nat); var c = Mint(m.Coin); if (n == null) return; if (c == null) { Say(p, "اكتب اسم العملة", true); return; }
            n.Coin = c; News(n.Name + " بقت بتتعامل بـ" + (c.K != null ? T.Money[c.K] : c.N)); Cast(n); Say(p, "العملة اتعملت");
        }
        // Why this building can't stand here, or null when it can. The game can call it to colour the ghost before the player lets go.
        public string Blocked(Nation n, string k, double x, double z, int a)
        {
            var B = T.Build[k]; double w = a % 2 != 0 ? B.D : B.W, d = a % 2 != 0 ? B.W : B.D;
            if (Math.Sqrt(x * x + z * z) + Math.Max(w, d) / 2 > n.R) return "ده برا حدود الدولة"; if (n.B.Count >= 400) return "الدولة اتملت";
            foreach (var b in n.B) { var C = T.Build[b.K]; double bw = b.A % 2 != 0 ? C.D : C.W, bd = b.A % 2 != 0 ? C.W : C.D; if (Math.Abs(b.X - x) < (bw + w) / 2 - .1 && Math.Abs(b.Z - z) < (bd + d) / 2 - .1) return "المكان مشغول"; }
            return null;
        }
        void Build(Player p, Command m, long now)
        {
            var n = Find(p.Nat); Tables.BuildInfo B; if (n == null || !T.Build.TryGetValue(m.K, out B) || m.K == "palace") return;
            double x = Round(Num(m.X, -400, 400) / 4) * 4, z = Round(Num(m.Z, -400, 400) / 4) * 4; int a = (int)Math.Floor(Num(m.A, 0, 3)), fl = m.K == "tower" ? (int)Math.Floor(Num(m.F, 10, 150)) : 0;
            string no = Blocked(n, m.K, x, z, a); if (no != null) { Say(p, no, true); return; }
            int schools = n.B.Count(b => b.K == "school" && b.E <= now); if (n.B.Count(b => b.E > now) >= 4 + schools) { Say(p, "العمال مشغولين، استنى مبنى يخلص", true); return; }
            double u = fl > 0 ? fl : 1, money = B.Money * u; var c = new[] { new KeyValuePair<string, double>("wood", B.Wood * u), new KeyValuePair<string, double>("stone", B.Stone * u), new KeyValuePair<string, double>("iron", B.Iron * u) };
            foreach (var i in c) if (p.Has(i.Key) < i.Value) { Say(p, "ناقصك " + Json.Number(i.Value - p.Has(i.Key)) + " " + T.ItemName[i.Key], true); return; }
            if (p.Money < money) { Say(p, "ناقصك " + Json.Number(Math.Ceiling(money - p.Money)) + " جنيه", true); return; }
            p.Money -= money; foreach (var i in c) p.Bag[i.Key] = p.Has(i.Key) - i.Value;
            double speed = GovOf(n).Time * LawFx(n, "b") - Math.Min(.5, schools * .1); n.Next = (n.Next != 0 ? n.Next : n.B.Count) + 1;
            n.B.Add(new Building { I = n.Next, K = m.K, X = x, Z = z, A = a, F = fl, S = now, E = now + (long)Round(B.Seconds * u * speed * 1000) });
            if (n.B.Count > 5) Done(p, "build"); Count(p, "build"); n.R = Math.Min(400, 90 + n.B.Count * 4); Cast(n); Tell(p);
        }
        void Raze(Player p, Command m) { var n = Find(p.Nat); if (n == null) return; int i = n.B.FindIndex(b => b.I == m.I && b.K != "palace"); if (i < 0) return; n.B.RemoveAt(i); Cast(n); }

        // ---------- people, taxes, soldiers
        public struct Folk { public int People, Beds, Walls; }
        public Folk FolkOf(Nation n)
        {
            long now = clock(); var f = new Folk();
            foreach (var b in n.B) if (b.E <= now) { if (b.K == "house") f.People += 4; if (b.K == "block") f.People += 20; if (b.K == "tower") f.People += b.F * 6; if (b.K == "camp") f.Beds += 20; if (b.K == "wall") f.Walls++; }
            return f;
        }
        static readonly Dictionary<string, KeyValuePair<string, double>> Gives = new Dictionary<string, KeyValuePair<string, double>> { ["farm"] = new KeyValuePair<string, double>("food", 12), ["saw"] = new KeyValuePair<string, double>("wood", 10), ["quarry"] = new KeyValuePair<string, double>("stone", 10), ["mine"] = new KeyValuePair<string, double>("iron", 5), ["market"] = new KeyValuePair<string, double>("money", 60) };
        // What the country made since the last time, up to eight hours
        void YieldOf(Nation n)
        {
            long now = clock(); if (n.Frozen) { n.At = now; return; } double mins = Math.Min(480, (now - (n.At != 0 ? n.At : now)) / 60000.0); if (mins < .15) return; n.At = now;
            double lost = n.Out > now ? .5 : 1, tr = 1 + .1 * Math.Min(3, n.Trade.Count);
            foreach (var b in n.B) { KeyValuePair<string, double> g; if (b.E <= now && Gives.TryGetValue(b.K, out g)) n.St[g.Key] = Math.Min(b.K == "market" ? 1e6 : 20000, n.Stock(g.Key) + g.Value * mins * (b.K == "market" ? LawFx(n, "m") * tr * lost : 1)); }
            double f = FolkOf(n).People, eat = .1 * LawFx(n, "f"), fed = Math.Min(1, (n.Stock("food") + 20) / (f * eat * mins + 1));
            n.St["food"] = Math.Max(0, n.Stock("food") - f * eat * mins); n.St["money"] = Math.Min(1e6, n.Stock("money") + f * 1.5 * GovOf(n).Tax * LawFx(n, "t") * tr * lost * mins * (.4 + fed * .6)); n.Dirty = true;
        }
        void Take(Player p)
        {
            var n = Find(p.Nat); if (n == null) return; YieldOf(n); p.Money += Math.Floor(n.Stock("money")); var left = new Dictionary<string, double>();
            foreach (string k in new[] { "food", "wood", "stone", "iron" }) { double all = Math.Floor(n.Stock(k)), t = Math.Min(all, Fits(p, k)); p.Bag[k] = p.Has(k) + t; if (all > t) left[k] = all - t; }
            n.St = left; Say(p, left.Count > 0 ? "الشنطة اتملت، والباقي مستنيك في المخزن" : "استلمت إيراد الدولة"); Cast(n); Tell(p);
        }
        public double SoldierPrice(Nation n) { return Round(90 * GovOf(n).Soldier * LawFx(n, "s")); }
        void Train(Player p, Command m)
        {
            var n = Find(p.Nat); if (n == null) return; var c = FolkOf(n); int k = Math.Min((int)Math.Floor(Num(m.N, 1, 50)), Math.Min(c.Beds - n.Men, c.People / 2 - n.Men));
            if (k < 1) { Say(p, c.Beds <= n.Men ? "ابني معسكر جيش الأول" : "محتاج سكان أكتر", true); return; }
            double cost = SoldierPrice(n); if (p.Money < k * cost || p.Has("iron") < k) { Say(p, "كل جندي بـ" + Json.Number(cost) + " جنيه وحديدة", true); return; }
            Count(p, "train", k); p.Money -= k * cost; p.Bag["iron"] -= k; n.Men += k; Say(p, "درّبت " + k + " جندي"); Cast(n); Tell(p);
        }

        // ---------- kind of rule, laws, elections
        void SetGov(Player p, Command m, long now)
        {
            var n = Find(p.Nat); if (n == null || !T.Gov.ContainsKey(m.K) || n.Gov == m.K) return; if (n.Out > now) { Say(p, "إنت خسرت الانتخابات. ارجع للحكم الأول", true); return; }
            if (now < n.GovAt) { Say(p, "الناس لسه بتتعود على الحكم الجديد. استنى ١٠ دقايق", true); return; } if (p.Money < 5000) { Say(p, "تغيير الحكم بـ٥٠٠٠ جنيه", true); return; }
            YieldOf(n); p.Money -= 5000; n.Gov = m.K; n.GovAt = now + 600000; n.El = null; if (m.K != "repub") n.Out = 0; News(n.Name + " بقت " + T.Gov[m.K].Name); Cast(n); Tell(p);
        }
        void SetLaw(Player p, Command m, long now)
        {
            var n = Find(p.Nat); if (n == null || !T.Law.ContainsKey(m.K)) return; if (n.Out > now) { Say(p, "إنت مش في الحكم دلوقتي", true); return; } if (now < n.LawAt) { Say(p, "استنى شوية قبل القانون الجاي", true); return; }
            bool on = n.Laws.Contains(m.K); if (!on && n.Laws.Count >= 3) { Say(p, "3 قوانين بس في نفس الوقت. الغي واحد الأول", true); return; } n.LawAt = now + 30000; YieldOf(n); string name = T.Law[m.K].Name;
            if (!on && (n.Gov == "repub" || n.Gov == "shura") && rnd() > .25 + Mood(n) / 100) { Cast(n); Say(p, (n.Gov == "repub" ? "البرلمان" : "مجلس الشورى") + " رفض «" + name + "». جرّب تاني بعد شوية", true); return; }
            if (on) n.Laws.Remove(m.K); else n.Laws.Add(m.K); News(n.Name + (on ? " لغت قانون «" : ": قانون جديد «") + name + "»"); Cast(n); Say(p, on ? "القانون اتلغى" : "القانون اتطبّق");
        }
        Election NewElection(long at) { int a = (int)Math.Floor(R(0, T.Rival.Count)); return new Election { At = at, Rival = new[] { T.Rival[a], T.Rival[(a + 3) % T.Rival.Count] } }; }
        void Elect(Nation n, long now)
        {
            if (n.On == "") { if (n.El != null) n.El.Wait = true; return; } if (n.El != null && n.El.Wait) { n.El.Wait = false; n.El.At = Math.Max(n.El.At, now + 600000); }
            if (n.El == null) { n.El = NewElection(now + 1200000); Cast(n); return; }
            var E = n.El; if (now < E.At) { if (rnd() < .3) { int i = (int)Math.Floor(R(0, 2)); E.Votes[i] = Math.Min(30, E.Votes[i] + 1); n.Dirty = true; } return; }
            double me = 30 + Mood(n) * .4 + E.Me + E.V.Values.Count(c => c == 0) * 6; var rs = new double[2]; for (int i = 0; i < 2; i++) rs[i] = 22 + E.Votes[i] + R(0, 14) + E.V.Values.Count(c => c == i + 1) * 6;
            int best = rs[1] > rs[0] ? 1 : 0; double pc = Round(me / (me + rs[0] + rs[1]) * 100); string who = E.Rival[best];
            if (me >= rs[best]) { n.Out = 0; n.Rul = ""; News(n.King + " كسب انتخابات " + n.Name + " بـ " + pc + "٪"); ev.Add(new Event { To = n.On, T = "say", S = "كسبت الانتخابات بـ " + pc + "٪! الانتخابات الجاية بعد نص ساعة" }); }
            else { n.Out = now + 600000; n.Rul = who; if (n.Laws.Count > 0) n.Laws.RemoveAt(0); News(who + " كسب انتخابات " + n.Name + ". " + n.King + " خرج من الحكم ١٠ دقايق"); ev.Add(new Event { To = n.On, T = "say", S = "خسرت الانتخابات (" + pc + "٪). " + who + " هيحكم ١٠ دقايق والإيراد بالنص", Bad = true }); }
            n.El = NewElection(now + 1800000); n.Pr = ""; Cast(n);
        }
        void Campaign(Player p, Command m, long now)
        {
            var n = Find(p.Nat); var E = n == null ? null : n.El; if (E == null || n.Gov != "repub") { Say(p, "الانتخابات في الجمهورية بس", true); return; } if (E.At - now > 600000) { Say(p, "الحملة بتبدأ قبل الانتخابات بـ١٠ دقايق", true); return; }
            if (m.K == "speech") { if (now < E.Sp) { Say(p, "الناس لسه سامعة خطبتك. استنى دقيقة", true); return; } E.Sp = now + 60000; E.Me += 3; Say(p, "خطبة حلوة! +٣"); }
            else if (m.K == "poster") { if (now < E.Po) { Say(p, "استنى دقيقة ونص قبل البوسترات الجاية", true); return; } if (p.Money < 500) { Say(p, "البوسترات بـ٥٠٠ جنيه", true); return; } p.Money -= 500; E.Po = now + 90000; E.Me += 6; Say(p, "البوسترات اتعلقت في الشوارع! +٦"); Tell(p); }
            else if (m.K == "debate") { if (E.Deb) { Say(p, "المناظرة مرة واحدة", true); return; } E.Deb = true; bool w = rnd() < .45 + Mood(n) / 250; E.Me += w ? 8 : -4; Say(p, w ? "كسبت المناظرة! +٨" : "المناظرة ما مشيتش حلو. -٤", !w); }
            else if (T.Promise.ContainsKey(m.K)) { if (n.Pr != "") { Say(p, "إنت وعدت بالفعل: " + T.Promise[n.Pr], true); return; } n.Pr = m.K; E.Me += 5; Say(p, "وعدت الناس: " + T.Promise[m.K] + ". +٥"); }
            else return; Cast(n);
        }
        void Ballot(Player p, Command m)
        {
            var n = Find(m.To); if (n == null || n.El == null || n.Gov != "repub") return; if (Dist(n.La, n.Lo, p.La, p.Lo) > n.R + 400) { Say(p, "لازم تكون في الدولة عشان تصوّت", true); return; }
            if (n.El.V.ContainsKey(p.Id)) { Say(p, "إنت صوّت خلاص", true); return; } n.El.V[p.Id] = (int)Math.Floor(Num(m.C, 0, 2)); Say(p, "صوتك اتحسب"); Cast(n);
        }

        // ---------- letters, friends, trade, truce. K = msg (I = line), aid, trade, untrade, ally, break, truce, yes, no
        static readonly string[] Replies = { "وعليكم السلام يا صاحبي", "وصلتني رسالتك، شكراً", "مملكتي مفتوحة ليك", "هفكر وأرد عليك" };
        void Dip(Player p, Command m, long now)
        {
            Nation a = Find(p.Nat), b = Find(m.To); string k = m.K; if (a == null || b == null || a == b || now < p.DipAt) return; p.DipAt = now + 600; var W = Wars.Find(w => w.A == a.Id && w.B == b.Id || w.B == a.Id && w.A == b.Id);
            if (k == "msg") { if (now < p.MailAt) { Say(p, "استنى شوية قبل الرسالة الجاية", true); return; } p.MailAt = now + 8000; Post(b, a, T.Letters[(int)Math.Floor(Num(m.I, 0, T.Letters.Count - 1))]); Say(p, "الرسالة وصلت"); if (b.Bot) Post(a, b, Replies[(int)Math.Floor(rnd() * 4)]); return; }
            if (k == "aid")
            {
                if (p.Money < 1000) { Say(p, "محتاج 1,000 جنيه", true); return; } if (!a.Ally.ContainsKey(b.Id)) { Say(p, "المساعدة للحلفاء بس", true); return; } if (now < p.AidAt) { Say(p, "مساعدة واحدة كل 10 دقايق", true); return; }
                p.AidAt = now + 600000; p.Money -= 1000; b.St["money"] = b.Stock("money") + 1000; Post(b, a, "بعتلك 1,000 جنيه مساعدة"); Say(p, "المساعدة وصلت"); Tell(p); return;
            }
            if (k == "untrade") { if (!a.Trade.Remove(b.Id)) return; b.Trade.Remove(a.Id); Post(b, a, "معاهدة التجارة بينا خلصت"); Cast(a); Cast(b); Say(p, "المعاهدة اتلغت"); return; }
            if (k == "trade")
            {
                if (W != null) { Say(p, "مفيش تجارة وإنتوا في حرب", true); return; } if (a.Trade.ContainsKey(b.Id)) { Say(p, "بينكم معاهدة تجارة بالفعل"); return; } if (a.Trade.Count >= 3) { Say(p, "3 معاهدات تجارة كفاية", true); return; }
                if (b.Bot) { if (a.B.Count < 6) { Post(a, b, "اقتصادكم لسه صغير. ابنوا أكتر وتعالوا"); Say(p, b.Name + " رفضت", true); return; } Agree(a, b, k, null); return; }
                b.Ask[a.Id] = new Offer { K = k, By = a.Name, At = now }; Post(b, a, "عايزين معاهدة تجارة", k); Say(p, "العرض اتبعت لـ" + b.Name); return;
            }
            if (k == "break") { if (!a.Ally.Remove(b.Id)) return; b.Ally.Remove(a.Id); Post(b, a, "التحالف بينا خلص"); Cast(a); Say(p, "التحالف اتفك"); return; }
            if (k == "ally" || k == "truce")
            {
                bool ally = k == "ally"; if (ally && a.Ally.ContainsKey(b.Id)) { Say(p, "إنتوا حلفاء بالفعل"); return; } if (ally && W != null) { Say(p, "اعملوا هدنة الأول", true); return; } if (ally && a.Ally.Count >= 5) { Say(p, "5 حلفاء كفاية", true); return; }
                if (b.Bot) { if (ally ? a.B.Count < 4 : W != null && b.Men > a.Men * 1.5) { Post(a, b, ally ? "كبّر دولتك الأول: محتاج 4 مباني" : "إحنا بنكسب، مفيش هدنة"); Say(p, b.Name + " رفضت", true); return; } Agree(a, b, k, W); return; }
                b.Ask[a.Id] = new Offer { K = k, By = a.Name, At = now }; Post(b, a, ally ? "عايزين نبقى حلفاء" : "عايزين هدنة", k); Say(p, "العرض اتبعت لـ" + b.Name); return;
            }
            Offer q; if (k != "yes" && k != "no" || !a.Ask.TryGetValue(b.Id, out q)) return; a.Ask.Remove(b.Id); if (k == "no") { Post(b, a, "العرض مرفوض"); Cast(a); return; } Agree(a, b, q.K, W);
        }
        void Agree(Nation a, Nation b, string k, War W)
        {
            long now = clock();
            if (k == "trade") { a.Trade[b.Id] = b.Name; b.Trade[a.Id] = a.Name; News(a.Name + " و" + b.Name + " عملوا معاهدة تجارة"); Post(a, b, "معاهدة التجارة بدأت: دخل أكتر للاتنين"); Post(b, a, "معاهدة التجارة بدأت: دخل أكتر للاتنين"); Cast(a); Cast(b); return; }
            bool ally = k == "ally"; if (ally) { a.Ally[b.Id] = b.Name; b.Ally[a.Id] = a.Name; } else { if (W != null) Over(W, null, null); a.Truce[b.Id] = now + 3600000; b.Truce[a.Id] = now + 3600000; }
            News(a.Name + " و" + b.Name + (ally ? " بقوا حلفاء" : " عملوا هدنة ساعة")); string s = ally ? "إحنا حلفاء دلوقتي" : "الهدنة بدأت"; Post(a, b, s); Post(b, a, s);
        }
        int Helpers(Nation n) { int h = 0; foreach (string id in n.Ally.Keys) { var f = Find(id); if (f != null) h += f.Men / 4; } return Math.Min(60, h); }   // friends send a quarter of their soldiers

        // a player with more than one country picks which one lives; the others wait frozen
        void Pick(Player p, Command m, long now)
        {
            var n = Find(m.Id); if (n == null || !p.NatOld.Contains(m.Id)) return; if (now < p.NatPickAt) { Say(p, "تقدر تبدّل الدولة مرة كل ساعة", true); return; } if (Wars.Any(w => w.A == p.Nat || w.B == p.Nat)) { Say(p, "خلّص الحرب الأول", true); return; }
            var was = Find(p.Nat); if (was != null) { was.Frozen = true; was.On = ""; Cast(was); } p.NatOld.Remove(m.Id); if (was != null) p.NatOld.Add(was.Id);
            n.Frozen = false; n.On = p.Id; n.King = p.Name; n.At = now; p.Nat = n.Id; p.NatPickAt = now + 3600000; Cast(n); Say(p, "كمّلت بـ" + n.Name + (was != null ? "، و" + was.Name + " مستنياك متجمدة" : "")); Tell(p);
        }

        // ---------- taking a throne of one of the ten kingdoms: buy the guards, or face the king with a sword
        void Crown(Player p, Nation n)
        {
            foreach (var q in players) if (q.Lord == n.Id && q != p) { q.Lord = ""; Say(q, p.Name + " خد منك عرش " + n.Name, true); Tell(q); }
            var old = Find(p.Lord); if (old != null && old != n) { old.Lord = ""; Cast(old); } p.Lord = n.Id; n.Lord = p.Name; n.King = p.Name; n.Throne = clock() + 300000; Done(p, "throne"); News(p.Name + " بقى ملك " + n.Name); Cast(n); Tell(p);
        }
        Nation ThroneOf(Player p, Command m, long now)
        {
            var n = Find(m.To); if (n == null || !n.Bot) { Say(p, "ده بينفع مع ممالك العالم بس", true); return null; } if (p.Lord == n.Id) { Say(p, "إنت ملكها أصلا", true); return null; }
            if (n.Throne > now) { Say(p, "القصر متحصّن دلوقتي. ارجع بعد شوية", true); return null; } if (Dist(n.La, n.Lo, p.La, p.Lo) > n.R + 120) { Say(p, "لازم تروح للمملكة بنفسك", true); return null; } return n;
        }
        void Coup(Player p, Command m, long now)
        {
            var n = ThroneOf(p, m, now); if (n == null) return; double c = 10000 + n.Men * 200; if (p.Money < c || p.Has("sword") < 1 || p.Has("shield") < 1) { Say(p, "الانقلاب محتاج " + Json.Number(c) + " جنيه وسيف ودرع", true); return; }
            p.Money -= c; p.Bag["sword"]--; p.Bag["shield"]--; n.Throne = now + 60000; if (rnd() < .55) Crown(p, n); else Lock(p, 60, "الانقلاب فشل، والحرس مسكك");
        }
        void Duel(Player p, Command m, long now)
        {
            var n = ThroneOf(p, m, now); if (n == null) return; if (p.Has("sword") < 1) { Say(p, "محتاج سيف", true); return; } p.Bag["sword"]--; int sh = p.Has("shield") >= 1 ? 1 : 0; if (sh > 0) p.Bag["shield"]--; n.Throne = now + 60000;
            if (rnd() < .3 + sh * .2 + p.Hp / 1000) { Crown(p, n); return; } if (rnd() < .5) { Lock(p, 45, "الملك كسبك، والحرس حبسوك"); return; } Die(p, sh > 0 ? .02 : .05, "الملك كسب المبارزة");
        }
        void Lock(Player p, int s, string why) { p.Jail = clock() + s * 1000; News(p.Name + " اتحبس", p.Id); ev.Add(new Event { To = p.Id, T = "jail", N = s, S = why, Data = new Map { ["bail"] = 3000 } }); Tell(p); }
        void Bail(Player p, long now) { if (p.Jail <= now) return; if (p.Money < 3000) { Say(p, "الكفالة ٣٠٠٠ جنيه", true); return; } p.Money -= 3000; p.Jail = 0; Say(p, "خرجت بكفالة"); ev.Add(new Event { To = p.Id, T = "free" }); Tell(p); }

        // ---------- war. A king who agreed to the war and dies loses 10% of his money; one who never agreed loses 1%.
        bool InWar(string id) { return Wars.Any(w => w.A == id || w.B == id); }
        void StartWar(Player p, Command m, long now)
        {
            Nation a = Find(p.Nat), b = Find(m.To); if (a == null || b == null || a == b) return; if (a.Men < 1) { Say(p, "معندكش جيش", true); return; } if (InWar(a.Id) || InWar(b.Id)) { Say(p, "في حرب شغالة بالفعل", true); return; }
            if (!b.Bot && b.On == "") { Say(p, "الملك مش موجود دلوقتي، ما ينفعش تهجم عليه وهو برا", true); return; } if (a.Ally.ContainsKey(b.Id)) { Say(p, "دي دولة حليفة. فك التحالف الأول", true); return; }
            long t; if (a.Truce.TryGetValue(b.Id, out t) && t > now) { Say(p, "بينكم هدنة لسه مخلصتش", true); return; } if (b.Peace > now) { Say(p, "الدولة دي في هدنة", true); return; }
            var w = new War { A = a.Id, B = b.Id, Yes = b.Bot ? b.Men >= a.Men * .7 : (bool?)null, Ask = now + 20000, End = now + 240000, Next = now + (b.Bot ? 3000 : 20000) };
            if (!b.Bot) ev.Add(new Event { To = b.On, T = "warask", Data = new Map { ["by"] = a.Name, ["king"] = a.King, ["men"] = a.Men } });
            Wars.Add(w); a.Hp = b.Hp = 100; News(a.Name + " أعلنت الحرب على " + b.Name); Cast(a); Cast(b);
        }
        void Answer(Player p, Command m, long now) { var w = Wars.Find(x => x.B == p.Nat && x.Yes == null); if (w == null) return; w.Yes = m.Ok; w.Next = now + 3000; News(p.Name + (m.Ok ? " وافق على الحرب" : " رفض الحرب، بس الجيش جاي")); }
        void Fight(War w, long now)
        {
            Nation a = Find(w.A), b = Find(w.B); if (w.Yes == null && now > w.Ask) w.Yes = false; if (now < w.Next) return; w.Next = now + 3000;
            double A = a.Men + (a.Men > 0 ? Helpers(a) : 0), B = b.Men + FolkOf(b).Walls * .5 * LawFx(b, "w") + (b.Men > 0 ? Helpers(b) : 0);
            int la = (int)Math.Min(a.Men, Math.Ceiling(B * .09 * R(.5, 1.5))), lb = (int)Math.Min(b.Men, Math.Ceiling(A * .1 * R(.5, 1.5))); a.Men -= la; b.Men -= lb; if (a.Men == 0) a.Hp -= 8 + b.Men; if (b.Men == 0) b.Hp -= 8 + a.Men;
            foreach (var n in new[] { a, b }) { var o = n == a ? b : a; if (Who(n.On) != null) ev.Add(new Event { To = n.On, T = "war", Data = new Map { ["us"] = n.Men, ["them"] = o.Men, ["hp"] = Math.Max(0, n.Hp), ["foe"] = o.Name, ["fh"] = Math.Max(0, o.Hp), ["at"] = n == a ? 1 : 0, ["yes"] = n == a || w.Yes == true ? 1 : 0 } }); }
            if (a.Hp <= 0) Over(w, b.Id, null); else if (b.Hp <= 0) Over(w, a.Id, null); else if (now > w.End) Over(w, null, null);
        }
        void Over(War w, string win, string why)
        {
            Wars.Remove(w); Nation a = Find(w.A), b = Find(w.B); foreach (var n in new[] { a, b }) { n.Peace = clock() + 300000; n.Dirty = true; }
            if (win != null)
            {
                Nation V = win == a.Id ? a : b, L = V == a ? b : a; Player lp = Who(L.On), wp = Who(V.On); bool agreed = L == a || w.Yes == true; double loot = L.Bot ? 3000 + L.B.Count * 150 : 0;
                if (lp != null) loot = Die(lp, agreed ? .1 : .01, why ?? "مات في الحرب"); if (L.Bot) L.Men = 10;
                if (wp != null) { wp.Money += loot; wp.Wins++; Done(wp, "war"); ev.Add(new Event { To = wp.Id, T = "warend", N = Round(loot), Data = new Map { ["win"] = 1, ["foe"] = L.Name } }); Tell(wp); }
                News(V.Name + " كسبت الحرب على " + L.Name);
            }
            else foreach (var n in new[] { a, b }) if (n.On != "") ev.Add(new Event { To = n.On, T = "warend", Data = new Map { ["win"] = 0, ["draw"] = 1 } });
            Cast(a); Cast(b);
        }
        double Die(Player p, double part, string why)
        {
            if (SecondLife(p)) { p.Hp = 70; p.Safe = clock() + 5000; Say(p, "العمر التاني اشتغل. قوم!"); Tell(p); return 0; }
            double lose = Math.Floor(p.Money * part); p.Money -= lose; if (part >= .1) foreach (string k in new[] { "wood", "stone", "iron", "food" }) p.Bag[k] = Math.Floor(p.Has(k) * .9);
            p.Dead = clock() + 6000; p.Hp = 0; ev.Add(new Event { To = p.Id, T = "dead", N = lose, S = why, Data = new Map { ["pc"] = Round(part * 100), ["back"] = 6000 } }); Tell(p); return lose;
        }

        // ---------- the clock: call it ten times a second
        public List<Event> Tick()
        {
            long now = clock(); slow++; foreach (var w in Wars.ToList()) Fight(w, now);
            foreach (var p in players) if (p.Dead != 0 && now > p.Dead) { p.Dead = 0; p.Hp = 100; p.Safe = now + 15000; var n = Find(p.Nat); ev.Add(new Event { To = p.Id, T = "alive", Data = new Map { ["la"] = n == null ? 0 : n.La, ["lo"] = n == null ? 0 : n.Lo } }); Tell(p); }
            foreach (var p in players) if (p.Jail != 0 && now > p.Jail) { p.Jail = 0; ev.Add(new Event { To = p.Id, T = "free" }); Tell(p); }
            if (slow % 100 == 0) foreach (var n in Nations)
            {
                if (n.Bot) { if (n.Men < 60 && rnd() < .1) n.Men++; }
                else if (n.On != "") { YieldOf(n); var p = Who(n.On); if (p != null && !p.Flags.Contains("tower") && n.B.Any(b => b.K == "tower" && b.E <= now)) { Done(p, "tower"); Tell(p); } }
            }
            if (slow % 50 == 0) foreach (var n in Nations) if (!n.Bot && n.Gov == "repub") Elect(n, now);
            if (slow % 600 == 0) foreach (var p in players) if (p.Lord != "") { var n = Find(p.Lord); if (n == null || n.Lord != p.Name) { p.Lord = ""; continue; } double g = 200 + n.Men * 12; p.Money += g; Say(p, "جزية " + n.Name + ": +" + Json.Number(g)); Tell(p); }
            return Out();
        }

        // ---------- saving: the players' countries. The ten kingdoms are always there; their thrones come back with the player who holds them.
        public string Save() { return Json.Write(new Map { ["v"] = 1, ["made"] = made, ["nations"] = Nations.Where(n => !n.Bot).Select(n => { var o = n.ToJson(); foreach (string k in new[] { "on", "hp", "peace", "throne" }) o.Remove(k); return (object)o; }).ToList() }); }
        public void Load(string save)
        {
            var o = Json.Obj(Json.Read(save)); made = Math.Max(made, (int)Json.Num(Json.Get(o, "made")));
            foreach (var e in Json.List(Json.Get(o, "nations"))) { var n = Nation.FromJson(Json.Obj(e)); if (n.Id == "" || byId.ContainsKey(n.Id)) continue; n.B.RemoveAll(b => !T.Build.ContainsKey(b.K)); n.On = ""; Add(n); }
        }
    }
}
