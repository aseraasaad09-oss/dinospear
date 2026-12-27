// What the country rules remember. Everything here can be saved as JSON, in the same shape the light version keeps.
using System;
using System.Collections.Generic;
using System.Linq;

namespace AserWorld.Country
{
    using Map = Dictionary<string, object>;

    public class Building { public int I; public string K = ""; public double X, Z; public int A, F; public long S, E; }   // number, kind, metres from the palace, quarter turns, floors, started, ready
    public class Coin { public string K, N, S, C, F, G; }   // K = a real money's code; or an own one: name, sign, colour, shape, picture
    public class Letter { public string By, Id, S, K; public long At; }
    public class Offer { public string K, By; public long At; }
    public class Election { public long At; public string[] Rival = new string[2]; public double[] Votes = new double[2]; public double Me; public Dictionary<string, int> V = new Dictionary<string, int>(); public bool Deb, Wait; public long Sp, Po; }

    public class Nation
    {
        public string Id = "", Name = "", King = "", Col = "#c94f3a", On = "", Lord = "", Gov = "king", Rul = "", Pr = "";
        public bool Bot, Frozen, Dirty;
        public double La, Lo, R = 90, Hp = 100; public int Men, Next;
        public long At, Out, GovAt, LawAt, Peace, Throne;
        public Dictionary<string, double> St = new Dictionary<string, double>();
        public List<Building> B = new List<Building>();
        public List<string> Laws = new List<string>();
        public Dictionary<string, string> Ally = new Dictionary<string, string>(), Trade = new Dictionary<string, string>();
        public Dictionary<string, long> Truce = new Dictionary<string, long>();
        public Dictionary<string, Offer> Ask = new Dictionary<string, Offer>();
        public List<Letter> Mail = new List<Letter>();
        public Coin Coin; public Election El;

        internal double Stock(string k) { double v; return St.TryGetValue(k, out v) ? v : 0; }

        public Map ToJson()
        {
            var o = new Map { ["id"] = Id, ["name"] = Name, ["king"] = King, ["col"] = Col, ["la"] = La, ["lo"] = Lo, ["r"] = R, ["men"] = Men, ["gov"] = Gov, ["lord"] = Lord, ["rul"] = Rul, ["pr"] = Pr, ["bot"] = Bot ? 1 : 0, ["frozen"] = Frozen ? 1 : 0, ["on"] = On, ["next"] = Next, ["hp"] = Hp, ["at"] = At, ["out"] = Out, ["govAt"] = GovAt, ["lawAt"] = LawAt, ["peace"] = Peace, ["throne"] = Throne };
            o["st"] = St.ToDictionary(e => e.Key, e => (object)e.Value);
            o["b"] = B.Select(b => (object)new Map { ["i"] = b.I, ["k"] = b.K, ["x"] = b.X, ["z"] = b.Z, ["a"] = b.A, ["f"] = b.F, ["s"] = b.S, ["e"] = b.E }).ToList();
            o["laws"] = Laws.Cast<object>().ToList();
            o["ally"] = Ally.ToDictionary(e => e.Key, e => (object)e.Value); o["trade"] = Trade.ToDictionary(e => e.Key, e => (object)e.Value); o["truce"] = Truce.ToDictionary(e => e.Key, e => (object)e.Value);
            o["ask"] = Ask.ToDictionary(e => e.Key, e => (object)new Map { ["k"] = e.Value.K, ["by"] = e.Value.By, ["at"] = e.Value.At });
            o["mail"] = Mail.Select(m => (object)new Map { ["by"] = m.By, ["id"] = m.Id, ["s"] = m.S, ["k"] = m.K, ["at"] = m.At }).ToList();
            if (Coin != null) o["coin"] = Coin.K != null ? new Map { ["k"] = Coin.K } : new Map { ["n"] = Coin.N, ["s"] = Coin.S, ["c"] = Coin.C, ["f"] = Coin.F, ["g"] = Coin.G };
            if (El != null) o["el"] = new Map { ["at"] = El.At, ["r"] = new List<object> { new List<object> { El.Rival[0], El.Votes[0] }, new List<object> { El.Rival[1], El.Votes[1] } }, ["me"] = El.Me, ["v"] = El.V.ToDictionary(e => e.Key, e => (object)e.Value), ["deb"] = El.Deb ? 1 : 0, ["wait"] = El.Wait ? 1 : 0, ["sp"] = El.Sp, ["po"] = El.Po };
            return o;
        }
        public static Nation FromJson(Map o)
        {
            Func<string, string> s = k => Json.Str(Json.Get(o, k)); Func<string, double> d = k => Json.Num(Json.Get(o, k)); Func<string, long> l = k => (long)d(k); Func<string, Map> m = k => Json.Obj(Json.Get(o, k));
            var n = new Nation { Id = s("id"), Name = s("name"), King = s("king"), Col = s("col"), La = d("la"), Lo = d("lo"), R = Json.Num(Json.Get(o, "r"), 90), Men = (int)d("men"), Gov = s("gov") == "" ? "king" : s("gov"), Lord = s("lord"), Rul = s("rul"), Pr = s("pr"), Bot = d("bot") > 0, Frozen = d("frozen") > 0, On = s("on"), Next = (int)d("next"), Hp = Json.Num(Json.Get(o, "hp"), 100), At = l("at"), Out = l("out"), GovAt = l("govAt"), LawAt = l("lawAt"), Peace = l("peace"), Throne = l("throne") };
            foreach (var e in m("st")) n.St[e.Key] = Json.Num(e.Value);
            foreach (var e in Json.List(Json.Get(o, "b"))) { var b = Json.Obj(e); Func<string, double> q = k => Json.Num(Json.Get(b, k)); n.B.Add(new Building { I = (int)q("i"), K = Json.Str(Json.Get(b, "k")), X = q("x"), Z = q("z"), A = (int)q("a"), F = (int)q("f"), S = (long)q("s"), E = (long)q("e") }); }
            foreach (var e in Json.List(Json.Get(o, "laws"))) n.Laws.Add(Json.Str(e));
            foreach (var e in m("ally")) n.Ally[e.Key] = Json.Str(e.Value);
            foreach (var e in m("trade")) n.Trade[e.Key] = Json.Str(e.Value);
            foreach (var e in m("truce")) n.Truce[e.Key] = (long)Json.Num(e.Value);
            foreach (var e in m("ask")) { var a = Json.Obj(e.Value); n.Ask[e.Key] = new Offer { K = Json.Str(Json.Get(a, "k")), By = Json.Str(Json.Get(a, "by")), At = (long)Json.Num(Json.Get(a, "at")) }; }
            foreach (var e in Json.List(Json.Get(o, "mail"))) { var a = Json.Obj(e); n.Mail.Add(new Letter { By = Json.Str(Json.Get(a, "by")), Id = Json.Str(Json.Get(a, "id")), S = Json.Str(Json.Get(a, "s")), K = Json.Str(Json.Get(a, "k")), At = (long)Json.Num(Json.Get(a, "at")) }); }
            if (Json.Get(o, "coin") is Map c) n.Coin = Json.Get(c, "k") is string code ? new Coin { K = code } : new Coin { N = Json.Str(Json.Get(c, "n")), S = Json.Str(Json.Get(c, "s")), C = Json.Str(Json.Get(c, "c")), F = Json.Str(Json.Get(c, "f")), G = Json.Str(Json.Get(c, "g")) };
            if (Json.Get(o, "el") is Map el)
            {
                n.El = new Election { At = (long)Json.Num(Json.Get(el, "at")), Me = Json.Num(Json.Get(el, "me")), Deb = Json.Num(Json.Get(el, "deb")) > 0, Wait = Json.Num(Json.Get(el, "wait")) > 0, Sp = (long)Json.Num(Json.Get(el, "sp")), Po = (long)Json.Num(Json.Get(el, "po")) };
                var r = Json.List(Json.Get(el, "r")); for (int i = 0; i < 2 && i < r.Count; i++) { var a = Json.List(r[i]); n.El.Rival[i] = Json.Str(a[0]); n.El.Votes[i] = Json.Num(a[1]); }
                foreach (var e in Json.Obj(Json.Get(el, "v"))) n.El.V[e.Key] = (int)Json.Num(e.Value);
            }
            return n;
        }
    }

    // A player, only the part a country cares about. The host copies money and bag from the game before a command and back after it.
    public class Player
    {
        public string Id = "", Name = "", Nat = "", Lord = "", City = "", Dim = "";
        public double Money = 5000, Hp = 100, La, Lo; public int Wins;
        public Dictionary<string, double> Bag = new Dictionary<string, double>();
        public HashSet<string> Flags = new HashSet<string>(), Seen = new HashSet<string>(), DayCities = new HashSet<string>();
        public Dictionary<string, double> DayCount = new Dictionary<string, double>(); public long Day = -1;
        public List<string> NatOld = new List<string>();
        public long NatPickAt, Jail, Dead, Safe, DipAt, MailAt, AidAt;
        public double Has(string k) { double v; return Bag.TryGetValue(k, out v) ? v : 0; }

        public Map ToJson(long now)
        {
            return new Map { ["money"] = Math.Floor(Money + .5), ["nat"] = Nat, ["lord"] = Lord, ["wins"] = Wins, ["natOld"] = NatOld.Cast<object>().ToList(), ["natPickAt"] = NatPickAt, ["jail"] = Math.Max(0, Jail - now),
                ["bag"] = Bag.ToDictionary(e => e.Key, e => (object)e.Value), ["flags"] = Flags.ToDictionary(e => e, e => (object)1), ["seen"] = Seen.ToDictionary(e => e, e => (object)1),
                ["day"] = Day < 0 ? new Map() : new Map { ["d"] = Day, ["c"] = DayCount.ToDictionary(e => e.Key, e => (object)e.Value), ["v"] = DayCities.ToDictionary(e => e, e => (object)1) } };
        }
        public static Player FromJson(string id, string name, Map o, long now)
        {
            var p = new Player { Id = id, Name = name, Money = Json.Num(Json.Get(o, "money"), 5000), Nat = Json.Str(Json.Get(o, "nat")), Lord = Json.Str(Json.Get(o, "lord")), Wins = (int)Json.Num(Json.Get(o, "wins")), NatPickAt = (long)Json.Num(Json.Get(o, "natPickAt")), Safe = now + 15000 };
            double jail = Json.Num(Json.Get(o, "jail")); if (jail > 0) p.Jail = now + (long)Math.Min(9e4, jail);
            foreach (var e in Json.Obj(Json.Get(o, "bag"))) p.Bag[e.Key] = Json.Num(e.Value);
            foreach (var e in Json.Obj(Json.Get(o, "flags"))) if (Json.Num(e.Value) > 0) p.Flags.Add(e.Key);
            foreach (var e in Json.Obj(Json.Get(o, "seen"))) p.Seen.Add(e.Key);
            foreach (var e in Json.List(Json.Get(o, "natOld"))) p.NatOld.Add(Json.Str(e));
            var day = Json.Obj(Json.Get(o, "day")); if (day.ContainsKey("d")) { p.Day = (long)Json.Num(day["d"]); foreach (var e in Json.Obj(Json.Get(day, "c"))) p.DayCount[e.Key] = Json.Num(e.Value); foreach (var e in Json.Obj(Json.Get(day, "v"))) p.DayCities.Add(e.Key); }
            return p;
        }
    }

    public class War { public string A, B; public bool? Yes; public long Ask, End, Next; }

    // One thing a player asks for. T is the order's name: found, coin, build, raze, take, train, gov, law, camp, ballot, dip, natpick, war, waryes, coup, duel, bail.
    public class Command
    {
        public string T = "", K = "", To = "", Name = "", Col = "", Id = "";
        public double X = double.NaN, Z = double.NaN, A = double.NaN, F = double.NaN, N = double.NaN, I = double.NaN, C = double.NaN;
        public bool Ok; public Coin Coin;
        public static Command FromJson(Map o)
        {
            Func<string, string> s = k => Json.Str(Json.Get(o, k)); Func<string, double> d = k => Json.Num(Json.Get(o, k), double.NaN);
            var c = new Command { T = s("t"), K = s("k"), To = s("to"), Name = s("name"), Col = s("col"), Id = s("id"), X = d("x"), Z = d("z"), A = d("a"), F = d("f"), N = d("n"), I = d("i"), C = d("c"), Ok = Json.Num(Json.Get(o, "ok")) > 0 };
            if (Json.Get(o, "coin") is Map m) c.Coin = new Coin { K = Json.Get(m, "k") as string, N = Json.Str(Json.Get(m, "n")), S = Json.Str(Json.Get(m, "s")), C = Json.Str(Json.Get(m, "c")), F = Json.Str(Json.Get(m, "f")), G = Json.Str(Json.Get(m, "g")) };
            return c;
        }
    }

    // One thing that happened. To = the player who should hear it ("" = everyone, but not Except).
    // say: a line for the player (Bad = something is wrong) / news: a line for everyone / me: this player's money, bag or flags changed / nat: country Nation changed
    // win: a prize N for goal K / letter, warask, war, warend, dead, alive, jail, free: see Data
    public class Event { public string To = "", Except = "", T = "", S = "", K = "", Nation = ""; public bool Bad; public double N; public Map Data; }
}
