"""The close-up faces of the horror zone (what fills the screen in a scare).
Sculpted as smooth volumes, meshed, simplified and saved as one small binary per monster: games/horror/models/face_*.bin
  Uint32 vertices, Uint32 indices | Int16 xyz (metres / 0.4 * 32767) + pad | Int8 normal xyz, Uint8 jaw weight | Uint8 rgb, Uint8 wetness | Uint16 indices
x = right, y = up, z = towards you. pip install numpy scipy scikit-image fast-simplification     usage: make_faces.py [name ...]"""
import sys, os, math, numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../games/horror/models')
V = lambda *a: np.array(a, np.float32)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def cap(P, a, b, ra, rb):
    a, b = V(*a), V(*b); d = b - a; t = np.clip(((P - a) @ d) / max(float(d @ d), 1e-9), 0, 1); return np.linalg.norm(P - a - t[:, None] * d, axis=1) - (ra + (rb - ra) * t)
def ell(P, c, r): q = (P - V(*c)) / V(*r); n = np.linalg.norm(q, axis=1); g = np.linalg.norm(q / V(*r), axis=1); return n * (n - 1) / np.maximum(g, 1e-6)
class Face:
    def __init__(s, seed=1): s.my = -.08; s.p = []; s.r = np.random.RandomState(seed)
    def add(s, f, col, k=.01, op='+', jaw=-1, wet=.25): s.p.append((f, V(*col), k, op, jaw, wet))
    def e(s, c, r, col, k=.01, **o): s.add(lambda P: ell(P, c, r), col, k, **o)
    def line(s, pts, rad, col, k=.004, **o):
        for i in range(len(pts) - 1): s.add(lambda P, i=i: cap(P, pts[i], pts[i + 1], rad[i], rad[i + 1]), col, k, **o)
    def ev(s, P, full=False):
        d = np.full(len(P), 9., np.float32); C = np.zeros((len(P), 3), np.float32); t = np.clip((s.my + .012 - P[:, 1]) / .05, 0, 1); auto = t * t * (3 - 2 * t); J = auto.copy(); W = np.zeros(len(P), np.float32)
        for f, col, k, op, jaw, wet in s.p:
            e = f(P)
            if op == 'c': w = np.clip(.5 - e / k, 0, 1)
            elif op == '+': w = np.clip(.5 + .5 * (d - e) / max(k * .6, 5e-4), 0, 1); d = smin(d, e, k)
            else: w = np.clip(1 - np.maximum(e, 0) / .005, 0, 1) if op == '-' else 0; d = -smin(-d, e, k)
            if full: C += (col - C) * w[:, None]; W += (wet - W) * w; J = J if op in 'c-' else J + ((auto if jaw < 0 else jaw) - J) * w
        return (d, C, J, W) if full else d
RED, DARK, GUM, TOOTH = (.2, .012, .01), (.012, .004, .004), (.26, .035, .03), (.66, .54, .34)

def skull(F, sk, w=1, eye=.031, sock=1, brow=1, jaw=1, nose=1, cheek=1, my=-.075):
    F.e((0, .035, -.03), (.079 * w, .1, .098), sk, .02); F.e((0, -.03, -.005), (.06 * w, .075, .07), sk, .03)
    F.e((0, my - .055 * jaw, .012), (.046 * w, .034, .052), sk, .035)
    for x in (1, -1):
        F.line([(x * .058 * w, .03, -.03), (x * .066 * w, my - .01, -.035), (x * .036 * w, my - .06 * jaw, .02)], [.02, .018, .017], sk, .03)
        F.e((x * .05 * w, -.024, .046), (.022, .012 * cheek, .02), sk, .014); F.line([(x * .012, .026, .076), (x * .034, .034, .073), (x * .06 * w, .018, .05)], [.008 * brow, .012 * brow, .007], sk, .012)
        F.e((x * eye * w, .004, .08), (.0205 * sock, .0165 * sock, .036), DARK, .008, op='-', wet=.6)
    if nose: F.line([(0, .02, .075), (0, -.022, .098 * nose), ], [.008, .012], sk, .012); [F.e((x * .011, -.027, .087), (.009, .007, .009), sk, .006) for x in (1, -1)]; [F.e((x * .007, -.036, .096), (.0045, .005, .008), DARK, .003, op='-') for x in (1, -1)]
def eyes(F, x=.031, y=.004, z=.05, r=.0155, col=(.7, .66, .55), pup=.0045, iris=None, look=(0, 0), sides=(1, -1), veins=9):
    for s in sides:
        F.e((s * x, y, z), (r,) * 3, col, .001, wet=1)
        for i in range(veins): a = F.r.rand() * 6.28; F.line([(s * x + math.cos(a) * r, y + math.sin(a) * r, z + .006), (s * x + math.cos(a + .3) * r * .5, y + math.sin(a + .3) * r * .5, z + r * .9)], [.0009, .0003], (.45, .03, .02), .0009, op='c', wet=1)
        if iris: F.e((s * x + look[0], y + look[1], z + r), (pup * 2.1, pup * 2.1, .008), iris, .0008, op='c', wet=1)
        F.e((s * x + look[0], y + look[1], z + r), (pup, pup, .009), DARK, .0008, op='c', wet=1)
def maw(F, y, w, h, z=.07, curve=0, deep=.075, col=DARK):   # the hole + the gums
    F.my = y
    mid = lambda P: P - np.stack([0 * P[:, 0], curve * P[:, 0] ** 2, 0 * P[:, 0]], 1)
    F.add(lambda P: ell(mid(P), (0, y, z), (w * 1.14, h * 1.16, .03)) , GUM, .008, op='c', wet=1); F.add(lambda P: ell(mid(P), (0, y, z), (w, h, deep)), col, .006, op='-', wet=1)
    F.add(lambda P: np.maximum(np.abs(ell(mid(P), (0, y, z - .026), (w * .97, h * .97, .05))) - .004, np.abs(P[:, 2] - z + .022) - .009), GUM, .005, wet=1)
def teeth(F, y, w, h, z=.052, n=11, L=.016, r=.0036, curve=0, sharp=.25, mess=.35, col=TOOTH, rows=(1, -1), bend=.8):
    for u in rows:
        for i in range(n):
            t = (i - (n - 1) / 2) / ((n - 1) / 2) * .9; x = t * w; yy = y + curve * x * x + u * h * math.sqrt(1 - t * t) * .97; zz = z - bend * t * t * .022; l = L * (1 + mess * F.r.randn()); a = mess * .006 * F.r.randn(); c = tuple(v * (.6 + .5 * F.r.rand()) for v in col)
            F.line([(x, yy + u * .003, zz - .003), (x + a, yy - u * l, zz + .003 + abs(a))], [r * (.85 + .3 * F.r.rand()), max(.0007, r * sharp)], c, .0012, jaw=0 if u > 0 else -1, wet=.9)
def drip(F, x, y, z, l, r=.0022, col=RED, jaw=-1): F.line([(x, y, z), (x + F.r.randn() * .002, y - l * .6, z + .001), (x + F.r.randn() * .003, y - l, z)], [r, r * .7, r * 1.3], col, .003, wet=1)
def neck(F, sk, r=.036, tend=1, y=-.27):
    F.line([(0, -.06, -.045), (0, y, -.06)], [r * 1.05, r], sk, .03)
    for x in (1, -1):
        if tend: F.line([(x * .05, -.06, -.04), (x * .022, -.17, -.022), (x * .012, y, -.02)], [.009, .008, .008], sk, .01)
    for i in range(5): F.add(lambda P, i=i: np.maximum(np.abs(P[:, 1] + .15 + i * .022) - .003, np.abs(P[:, 2] + .02) - .02), tuple(c * .6 for c in sk), .006, op='c')
def strands(F, y, w, h, n, col, z=.066, r=.0016):   # skin that did not want to open
    for i in range(n): x = (F.r.rand() * 2 - 1) * w * .8; q = h * math.sqrt(1 - (x / w) ** 2); F.line([(x, y + q, z), (x + F.r.randn() * .004, y, z + .004), (x + F.r.randn() * .008, y - q, z)], [r * 2.4, r * .7, r * 2.4], col, .004, wet=.9)
def hair(F, n, col, L=.3, gap=.6, r=.0042, front=0, side=0):
    for i in range(n):
        a = gap + (2 * math.pi - 2 * gap) * i / (n - 1); x, z = math.sin(a) * .083, math.cos(a) * .1 - .03; w = F.r.randn() * .008; l = L * (.7 + .5 * F.r.rand())
        F.line([(x * .3, .137, z * .3 - .02), (x * .85, .1, z * .85 - .005), (x * 1.08 + w, .0, z * 1.05), (x * 1.0 + w * 2, -l * .6, z * .9 + w), (x * .8 + w * 3, -l, z * .8 + w)], [r * 1.5, r * 1.6, r * 1.3, r, r * .4], col, .005, wet=.8)
    for i in range(front):
        x = side * .045 + F.r.randn() * .024; F.line([(x * .3, .135, .02), (x * .8, .09, .074), (x + F.r.randn() * .006, .01, .098), (x * 1.05 + F.r.randn() * .01, -.09, .09), (x * .9 + F.r.randn() * .015, -.2, .06)], [r * 1.3, r * 1.2, r * .9, r * .7, r * .25], col, .003, wet=.9)

def slk():
    F = Face(2); sk = (.05, .04, .036); skull(F, sk, .9, sock=1.25, brow=1.3, jaw=1.9, nose=0, cheek=1.5, my=-.085); neck(F, sk, .026); F.e((0, -.026, .084), (.009, .015, .02), DARK, .005, op='-')
    maw(F, -.105, .047, .066, .06, deep=.09); teeth(F, -.105, .045, .064, .056, 15, .034, .0032, sharp=.12, mess=.4, col=(.78, .7, .52)); strands(F, -.105, .047, .066, 3, (.12, .03, .025)); eyes(F, z=.044, r=.0075, col=(1, .95, .8), pup=.0012, veins=0)
    for i in range(16): x = F.r.choice([-1, 1]) * (.02 + .055 * F.r.rand()); y = .11 - .22 * F.r.rand(); z = .075 - abs(x) * .7; F.line([(x, y, z - .02), (x * 1.15, y - .02, z + .012), (x * 1.3 + F.r.randn() * .01, y - .07, z + F.r.randn() * .015), (x * 1.2, y - .12, z - .02)], [.0022, .002, .0018, .0012], (.16, .03, .02), .004, wet=.8)
    for i in range(12): x = F.r.randn() * .03; F.line([(x, .1, .055), (x + F.r.randn() * .015, .06, .07), (x + F.r.randn() * .03, .03, .078)], [.0012, .0022, .001], (.2, .02, .015), .002, op='-', wet=.9)
    return F
def crawler():
    F = Face(4); F.my = 0; sk = (.36, .3, .28); F.e((0, .0, -.04), (.088, .092, .1), sk, .02); F.e((0, .07, -.03), (.06, .05, .08), sk, .03); neck(F, sk, .04, 1)
    for a in range(14): t = a / 14 * 6.283; F.line([(math.cos(t) * .105, math.sin(t) * .108, -.02), (math.cos(t) * .086, math.sin(t) * .09, .045), (math.cos(t) * .07, math.sin(t) * .074, .072)], [.01, .015, .008], sk if a % 2 else (.3, .16, .14), .01, wet=.7)
    F.e((0, 0, .075), (.069, .074, .15), (.1, .008, .008), .008, op='-', wet=1)
    for ring, (R, z, L) in enumerate([(.07, .062, .034), (.058, .034, .03), (.044, .004, .024), (.03, -.02, .018)]):
        n = 22 - ring * 4
        for i in range(n): t = (i + ring * .5) / n * 6.283 + F.r.randn() * .05; l = L * (.7 + .5 * F.r.rand()); c, s = math.cos(t), math.sin(t) * 1.06; F.line([(c * R, s * R, z), (c * (R - l * .8), s * (R - l * .8), z + l * .5)], [.0044 - ring * .0005, .0007], tuple(v * (.7 + .4 * F.r.rand()) for v in (.8, .68, .46)), .002, wet=1)
    for i in range(26): t = F.r.rand() * 6.283; F.line([(math.cos(t) * .12, math.sin(t) * .12, -.03), (math.cos(t + .1) * .1, math.sin(t + .1) * .1, .02), (math.cos(t - .05) * .082, math.sin(t - .05) * .084, .05)], [.0012, .0016, .0008], (.22, .03, .04), .003, op='c', wet=.6)
    for i in range(9): drip(F, F.r.randn() * .035, -.055 - F.r.rand() * .02, .075, .05 + .06 * F.r.rand(), .0018, (.3, .22, .16), 1)
    return F
def guest():
    F = Face(7); sk = (.36, .27, .21); skull(F, sk, .98, sock=1.35, brow=1.1, jaw=1.15, nose=1.12, cheek=1.6, my=-.07); neck(F, sk, .036)
    maw(F, -.075, .062, .03, .062, curve=7.5, deep=.075); teeth(F, -.075, .059, .025, .058, 15, .0185, .0031, curve=7.5, sharp=.7, mess=.16, col=(.72, .62, .4)); eyes(F, z=.057, r=.0185, col=(.82, .78, .68), pup=.0028, iris=(.2, .16, .1), veins=16)
    for x in (1, -1):
        for i in range(5): F.line([(x * (.05 + i * .004), .012 - i * .008, .06), (x * (.068 + i * .002), .006 - i * .014, .035)], [.0012, .0008], (.12, .06, .05), .002, op='-')
        for i in range(3): F.line([(x * (.02 + i * .008), -.03 - i * .002, .09 - i * .006), (x * (.047 + i * .009), -.045, .07 - i * .009), (x * (.06 + i * .006), -.075, .045 - i * .006)], [.001, .0022, .001], (.13, .07, .055), .003, op='-')
    for i in range(5): F.line([(-.045, .056 + i * .011, .058 - i * .006), (0, .061 + i * .011, .076 - i * .005), (.045, .056 + i * .011, .058 - i * .006)], [.0008, .0018, .0008], (.15, .09, .07), .002, op='-')
    F.add(lambda P: np.maximum(ell(P, (0, .085, -.03), (.087, .065, .104)), .097 + .12 * (P[:, 2] + .03) * -.1 - P[:, 1]), (.42, .39, .32), .002); drip(F, .03, -.098, .078, .04, .0016, (.22, .1, .06), 1)
    return F
def wax():
    F = Face(5); sk = (.68, .53, .42); skull(F, sk, .93, sock=1.15, brow=.7, jaw=1.4, nose=.95, cheek=1, my=-.08); neck(F, sk, .031, .0)
    F.e((-.031, .002, .07), (.027, .026, .05), DARK, .006, op='-', wet=.8); eyes(F, z=.052, r=.0165, col=(.86, .84, .78), pup=.004, iris=(.12, .2, .24), sides=(1,), veins=3, look=(-.003, 0))
    maw(F, -.085, .034, .042, .066, deep=.085); teeth(F, -.085, .032, .039, .06, 10, .0125, .0036, sharp=.7, mess=.2, col=(.78, .72, .58)); F.line([(-.028, -.075, .07), (-.05, -.055, .055), (-.066, -.03, .03)], [.007, .006, .002], (.24, .02, .015), .004, op='-', wet=1)
    for i in range(11): x = -.034 - .036 * F.r.rand(); y = .05 - .07 * F.r.rand(); z = .088 - abs(x) * .75; F.line([(x, y, z - .006), (x * 1.02, y - .03, z), (x * 1.03, y - .045 - .05 * F.r.rand(), z - .004)], [.004, .0042, .0062], sk, .008, wet=.9)
    for i in range(5): drip(F, -.034 + F.r.randn() * .006, -.012, .07, .02 + .025 * F.r.rand(), .0018, RED)
    for x, y in ((.05, .06), (.02, .085), (.058, -.03)): F.line([(x, y, .075 - x * .5), (x - .014, y - .012, .083 - x * .5), (x - .006, y - .03, .083 - x * .5), (x - .02, y - .045, .086 - x * .4)], [.0006, .0016, .0012, .0005], (.06, .02, .015), .002, op='-')
    hair(F, 26, (.03, .018, .014), .2, 1.05, .0045, front=2, side=1.3); return F
def nurse():
    F = Face(9); sk = (.46, .39, .33); skull(F, sk, .93, sock=.01, brow=.8, jaw=1.7, nose=.95, cheek=1.4, my=-.08); neck(F, sk, .03)
    maw(F, -.095, .05, .052, .06, deep=.085); teeth(F, -.095, .048, .05, .055, 14, .018, .0036, sharp=.45, mess=.45, col=(.6, .46, .26)); strands(F, -.095, .05, .052, 4, (.34, .13, .1), r=.0014)
    for i in range(7):
        y = .054 - i * .0115; t = (-1) ** i * .22 + F.r.randn() * .06; c = (.5, .44, .33) if i % 2 else (.4, .33, .24); F.add(lambda P, y=y, t=t: np.maximum(np.abs(np.minimum(ell(P, (0, .035, -.03), (.083, .106, .104)), ell(P, (0, -.005, .01), (.066, .075, .074)))) - .0022, np.abs(P[:, 1] - y - t * P[:, 0]) - .0075), c, .0015, wet=.1)
    for x in (1, -1):
        F.e((x * .031, .004, .083), (.018, .017, .02), (.09, .004, .004), .012, op='c', wet=1); F.e((x * .031, .004, .095), (.0125, .0105, .014), (.03, .002, .002), .006, op='-', wet=1)
        for i in range(5): drip(F, x * (.034 + .008 * F.r.randn()), -.008, .083, .015 + .03 * F.r.rand(), .0017, RED)
    F.add(lambda P: np.maximum(ell(P, (0, .115, -.02), (.062, .05, .06)), .112 - P[:, 1]), (.5, .47, .4), .002); F.add(lambda P: np.maximum(np.minimum(np.maximum(np.abs(P[:, 0]) - .004, np.abs(P[:, 1] - .138) - .014), np.maximum(np.abs(P[:, 0]) - .014, np.abs(P[:, 1] - .138) - .004)), -P[:, 2]), (.35, .01, .01), .002, op='c')
    hair(F, 20, (.03, .025, .02), .2, 1.1, .0042); return F
def naddaha():
    F = Face(11); sk = (.42, .5, .46); skull(F, sk, .9, sock=1.3, brow=.9, jaw=2.0, nose=.95, cheek=1.35, my=-.085); neck(F, sk, .029)
    maw(F, -.112, .037, .064, .062, deep=.1); teeth(F, -.112, .036, .061, .056, 12, .013, .003, sharp=.3, mess=.4, col=(.5, .5, .36)); eyes(F, z=.05, r=.0165, col=(.8, .88, .8), pup=.0014, veins=5)
    for i in range(34):
        s = F.r.choice([-1, 1]); x = s * (.02 + .045 * F.r.rand()); y = .09 - .2 * F.r.rand(); z = .085 - abs(x) * .75; F.line([(x, y, z), (x + F.r.randn() * .01, y - .014, z), (x + F.r.randn() * .016, y - .032, z - .002)], [.0011, .0009, .0004], (.05, .09, .1), .003, op='c', wet=.6)
    for i in range(5): drip(F, F.r.randn() * .017, -.165, .07, .03 + .07 * F.r.rand(), .0024, (.01, .012, .01), 1)
    for s in (1, -1): [drip(F, s * .033 + F.r.randn() * .007, -.008, .08, .02 + .04 * F.r.rand(), .0013, (.012, .014, .012)) for _ in range(3)]
    hair(F, 34, (.012, .014, .012), .34, 1.0, .0048, front=4, side=-1.25); return F
CAST = dict(slk=slk, crawler=crawler, guest=guest, wax=wax, nurse=nurse, naddaha=naddaha)

def build(n, vox=.0021, tris=21000):
    F = CAST[n](); lo, hi = V(-.135, -.27, -.15), V(.135, .185, .125); N = np.ceil((hi - lo) / vox).astype(int); ax = [lo[i] + np.arange(N[i]) * vox for i in range(3)]; cs = 4
    G = np.stack(np.meshgrid(*[a[::cs] for a in ax], indexing='ij'), -1).reshape(-1, 3).astype(np.float32); cd = F.ev(G).reshape([len(a[::cs]) for a in ax])
    from scipy.ndimage import map_coordinates
    full = map_coordinates(cd, np.stack(np.meshgrid(*[np.arange(k) / cs for k in N], indexing='ij')), order=1, mode='nearest').astype(np.float32); I = np.argwhere(np.abs(full) < vox * cs * 1.6); o = np.concatenate([F.ev((lo + q * vox).astype(np.float32)) for q in np.array_split(I, max(1, len(I) // 200000))]); full[tuple(I.T)] = o
    full[:, 0] = np.maximum(full[:, 0], .01); full[:, :, 0] = np.maximum(full[:, :, 0], .01); v, f, _, _ = marching_cubes(full, 0., spacing=(vox,) * 3); v = (v + lo).astype(np.float32)
    v, f = fs.simplify(v, f.astype(np.int32), target_count=tris); v = v.astype(np.float32); a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; fn = np.cross(b - a, c - a); nr = np.zeros_like(v)
    for i in range(3): np.add.at(nr, f[:, i], fn)
    nr /= np.linalg.norm(nr, axis=1, keepdims=True) + 1e-12
    if (F.ev(v + nr * .004) - F.ev(v - nr * .004)).mean() < 0: nr = -nr; f = f[:, ::-1]
    _, C, J, W = F.ev(v, True); ao = np.ones(len(v), np.float32)
    for h, w in ((.004, .3), (.012, .35), (.03, .3)): ao -= w * np.clip(1 - F.ev(v + nr * h) / h, 0, 1)
    C = np.clip(C * np.clip(ao, .05, 1)[:, None], 0, 1) ** (1 / 2.2); assert len(v) < 65536
    with open(f'{OUT}/face_{n}.bin', 'wb') as o:
        o.write(np.array([len(v), f.size], '<u4').tobytes()); o.write(np.concatenate([np.round(v / .4 * 32767), np.zeros((len(v), 1))], 1).astype('<i2').tobytes())
        x = np.zeros((len(v), 8), np.uint8); x[:, :3] = np.round(nr * 127).astype(np.int8).view(np.uint8); x[:, 3] = J * 255; x[:, 4:7] = C * 255; x[:, 7] = np.clip(W, 0, 1) * 255; o.write(x.tobytes()); o.write(f.astype('<u2').tobytes())
    print(n, len(v), 'v', len(f), 't', os.path.getsize(f'{OUT}/face_{n}.bin') // 1024, 'KB', flush=True)
if __name__ == '__main__':
    for n in sys.argv[1:] or CAST: build(n)
