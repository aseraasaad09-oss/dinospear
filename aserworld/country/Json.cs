// A small JSON reader and writer, so the country rules need no package. Objects are Dictionary<string, object>, lists are List<object>,
// numbers are double, and the rest is string, bool or null.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;

namespace AserWorld.Country
{
    public static class Json
    {
        public static object Read(string s)
        {
            int i = 0; object v = Value(s, ref i); Skip(s, ref i);
            if (i < s.Length) throw new FormatException("JSON: extra text at " + i);
            return v;
        }
        public static Dictionary<string, object> Obj(object o) { return o as Dictionary<string, object> ?? new Dictionary<string, object>(); }
        public static List<object> List(object o) { return o as List<object> ?? new List<object>(); }
        public static object Get(Dictionary<string, object> o, string k) { object v; return o != null && o.TryGetValue(k, out v) ? v : null; }
        public static double Num(object o, double or = 0) { return o is double d ? d : o is bool b ? (b ? 1 : 0) : or; }
        public static string Str(object o) { return o as string ?? ""; }

        static void Skip(string s, ref int i) { while (i < s.Length && (s[i] == ' ' || s[i] == '\n' || s[i] == '\r' || s[i] == '\t' || s[i] == '\uFEFF')) i++; }
        static object Value(string s, ref int i)
        {
            Skip(s, ref i); if (i >= s.Length) throw new FormatException("JSON: ends early");
            char c = s[i];
            if (c == '{')
            {
                var o = new Dictionary<string, object>(); i++; Skip(s, ref i); if (s[i] == '}') { i++; return o; }
                while (true)
                {
                    Skip(s, ref i); string k = Text(s, ref i); Skip(s, ref i); if (s[i++] != ':') throw new FormatException("JSON: ':' expected at " + i);
                    o[k] = Value(s, ref i); Skip(s, ref i); char e = s[i++]; if (e == '}') return o; if (e != ',') throw new FormatException("JSON: ',' expected at " + i);
                }
            }
            if (c == '[')
            {
                var l = new List<object>(); i++; Skip(s, ref i); if (s[i] == ']') { i++; return l; }
                while (true) { l.Add(Value(s, ref i)); Skip(s, ref i); char e = s[i++]; if (e == ']') return l; if (e != ',') throw new FormatException("JSON: ',' expected at " + i); }
            }
            if (c == '"') return Text(s, ref i);
            if (string.CompareOrdinal(s, i, "true", 0, 4) == 0) { i += 4; return true; }
            if (string.CompareOrdinal(s, i, "false", 0, 5) == 0) { i += 5; return false; }
            if (string.CompareOrdinal(s, i, "null", 0, 4) == 0) { i += 4; return null; }
            int a = i; while (i < s.Length && "+-.0123456789eE".IndexOf(s[i]) >= 0) i++;
            return double.Parse(s.Substring(a, i - a), NumberStyles.Float, CultureInfo.InvariantCulture);
        }
        static string Text(string s, ref int i)
        {
            if (s[i] != '"') throw new FormatException("JSON: text expected at " + i);
            var b = new StringBuilder(); i++;
            while (s[i] != '"')
            {
                char c = s[i++]; if (c != '\\') { b.Append(c); continue; }
                c = s[i++];
                switch (c)
                {
                    case 'n': b.Append('\n'); break; case 't': b.Append('\t'); break; case 'r': b.Append('\r'); break; case 'b': b.Append('\b'); break; case 'f': b.Append('\f'); break;
                    case 'u': b.Append((char)int.Parse(s.Substring(i, 4), NumberStyles.HexNumber, CultureInfo.InvariantCulture)); i += 4; break;
                    default: b.Append(c); break;
                }
            }
            i++; return b.ToString();
        }

        public static string Write(object o) { var b = new StringBuilder(); Put(b, o); return b.ToString(); }
        static void Put(StringBuilder b, object o)
        {
            if (o == null) b.Append("null");
            else if (o is string s)
            {
                b.Append('"');
                foreach (char c in s) { if (c == '"' || c == '\\') b.Append('\\').Append(c); else if (c < 32) b.Append("\\u").Append(((int)c).ToString("x4")); else b.Append(c); }
                b.Append('"');
            }
            else if (o is bool t) b.Append(t ? "true" : "false");
            else if (o is IDictionary<string, object> d) { b.Append('{'); bool f = true; foreach (var e in d) { if (!f) b.Append(','); f = false; Put(b, e.Key); b.Append(':'); Put(b, e.Value); } b.Append('}'); }
            else if (o is System.Collections.IEnumerable l) { b.Append('['); bool f = true; foreach (var e in l) { if (!f) b.Append(','); f = false; Put(b, e); } b.Append(']'); }
            else b.Append(Number(Convert.ToDouble(o, CultureInfo.InvariantCulture)));
        }
        public static string Number(double v)
        {
            if (double.IsNaN(v) || double.IsInfinity(v)) return "0";
            return v == Math.Floor(v) && Math.Abs(v) < 1e15 ? ((long)v).ToString(CultureInfo.InvariantCulture) : v.ToString("R", CultureInfo.InvariantCulture);
        }
    }
}
