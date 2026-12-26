"""DINOSPEAR horror monsters (Blender 5.x as a module: pip install bpy scikit-image scipy).
Each body is sculpted as one smooth volume (capsules + carved sockets, ribs, cloth folds), turned into a mesh,
decimated in Blender, painted with vertex colours (skin + baked soft shadow), rigged and exported as one small .glb.
The game moves the bones itself, so there are no baked actions.   Usage: python make_monsters.py OUTDIR [id ...]"""
import sys, os, math
import numpy as np
from skimage.measure import marching_cubes
import bpy

OUT = os.path.abspath(sys.argv[1]); ONLY = sys.argv[2:]
os.makedirs(OUT, exist_ok=True)
V = lambda *a: np.array(a, dtype=np.float32)

# ---------- signed distance helpers (P = N x 3, z up, the character faces -y) ----------
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def cap(P, a, b, ra, rb):
    a, b = V(*a), V(*b); d = b - a; t = np.clip(((P - a) @ d) / max(float(d @ d), 1e-9), 0, 1)
    return np.linalg.norm(P - a - t[:, None] * d, axis=1) - (ra + (rb - ra) * t)
def ell(P, c, r):
    q = (P - V(*c)) / V(*r); n = np.linalg.norm(q, axis=1); return (n - 1) * min(r)

class Body:
    def __init__(s): s.parts = []; s.bones = []
    def bone(s, name, parent, a, b): s.bones.append((name, parent, a, b))
    def add(s, f, col, k=0.04, op='+'): s.parts.append((f, col, k, op))
    def sdf(s, P, want_col=False):
        d = np.full(len(P), 9.0, np.float32); C = np.zeros((len(P), 3), np.float32)
        for f, col, k, op in s.parts:
            e = f(P)
            if op == 'c':   # paint only
                if want_col: w = np.clip(.5 - e / k, 0, 1)[:, None]; C = C * (1 - w) + V(*col) * w
                continue
            if op == '+':
                if want_col:
                    w = np.clip(0.5 + 0.5 * (d - e) / max(k * 0.6, 1e-3), 0, 1)[:, None]; C = C * (1 - w) + V(*col) * w
                d = smin(d, e, k)
            else:
                if want_col and col is not None:
                    w = np.clip(1 - np.abs(e) / 0.018, 0, 1)[:, None]; w = np.maximum(w, (e < 0)[:, None]); C = C * (1 - w) + V(*col) * w
                d = smax(d, -e, k)
        return (d, C) if want_col else d

def limb(B, pts, rad, col, k=0.03):
    for i in range(len(pts) - 1):
        B.add(lambda P, a=pts[i], b=pts[i + 1], r=rad[i], q=rad[i + 1]: cap(P, a, b, r, q), col, k)

def hand(B, wrist, out, size, col, spread=1.0, fl=1.0, side=1):
    """palm + 4 long fingers + thumb hanging down from the wrist"""
    x, y, z = wrist; s = size
    B.add(lambda P: ell(P, (x, y, z - 0.055 * s), (0.026 * s, 0.045 * s, 0.062 * s)), col, 0.02 * s)
    for i in range(4):
        fy = y + (i - 1.5) * 0.031 * s * spread; L = (0.085, 0.1, 0.094, 0.074)[i] * s * fl
        a = (x, fy, z - 0.1 * s); m = (x - side * 0.008 * s, fy + (i - 1.5) * 0.006 * s, z - 0.1 * s - L * .55); e = (x - side * 0.026 * s, fy + (i - 1.5) * 0.008 * s, z - 0.1 * s - L)
        limb(B, [a, m, e], [0.0115 * s, 0.0105 * s, 0.005 * s], col, 0.005 * s)
    limb(B, [(x, y - 0.035 * s, z - 0.03 * s), (x - side * .01 * s, y - 0.075 * s, z - 0.075 * s), (x - side * 0.02 * s, y - 0.085 * s, z - 0.12 * s)], [0.016 * s, 0.013 * s, 0.007 * s], col, 0.012 * s)

def human(B, h=1.8, arm=1.0, leg=1.0, girth=1.0, hunch=0.0, headz=1.0, hands=1.0, skin=(.6, .5, .45), neck=1.0, gaunt=0.0, fl=1.0):
    s = h / 1.8; hip = 0.93 * s * leg; g = girth; hy = -hunch
    che = (0, hy * .55, hip + .43 * s); nk = (0, hy * .8, hip + .56 * s); hd = (0, hy * 1.1, hip + .56 * s + .1 * s * neck)
    B.bone('root', None, (0, 0, 0), (0, 0, .15)); B.bone('hips', 'root', (0, 0, hip), (0, 0, hip + .14 * s))
    B.bone('spine', 'hips', (0, 0, hip + .14 * s), che); B.bone('chest', 'spine', che, nk); B.bone('neck', 'chest', nk, hd)
    top = (0, hd[1] - .01, hd[2] + .24 * s * headz); B.bone('head', 'neck', hd, top)
    # torso
    B.add(lambda P: ell(P, (0, 0, hip + .02 * s), (.15 * s * g, .1 * s * g, .12 * s)), skin, .05)
    B.add(lambda P: cap(P, (0, 0, hip + .05 * s), che, .1 * s * g * (1 - gaunt * .35), .115 * s * g), skin, .06)
    B.add(lambda P: ell(P, (0, che[1], che[2] - .02 * s), (.165 * s * g, .108 * s * g, .17 * s)), skin, .05)
    limb(B, [(-.165 * s * g ** .5, nk[1] * .9, nk[2] - .085 * s), (0, nk[1] * .95, nk[2] - .015 * s), (.165 * s * g ** .5, nk[1] * .9, nk[2] - .085 * s)], [.042 * s * g, .05 * s * g, .042 * s * g], skin, .05)
    limb(B, [nk, hd], [.05 * s * g ** .5, .046 * s * g ** .5], skin, .04)
    if gaunt:
        for i in range(6):   # ribs
            z = che[2] + .06 * s - i * .036 * s
            B.add(lambda P, z=z: np.abs(np.linalg.norm((P - V(0, che[1], z - .0)) * V(1, 1.5, 0) , axis=1) - .163 * s * g) * .7 + np.abs(P[:, 2] - z + .25 * np.abs(P[:, 0]) - .02) * .8 - .006 * s, tuple(c * .8 for c in skin), .022)
        for i in range(9):   # spine bumps
            t = i / 8; c = (0, (1 - t) * .085 * s * g + t * (nk[1] + .055 * s), hip + .08 * s + t * (nk[2] - hip - .08 * s))
            B.add(lambda P, c=c: ell(P, c, (.018 * s, .026 * s, .016 * s)), skin, .02)
    for sd, x in (('L', 1), ('R', -1)):
        sh = (x * .178 * s * g ** .5, nk[1] * .9, nk[2] - .1 * s); el = (x * .235 * s * g ** .5, sh[1] + .02, sh[2] - .29 * s * arm); wr = (x * .245 * s * g ** .5, el[1] - .04, el[2] - .27 * s * arm)
        B.bone('upperarm.' + sd, 'chest', sh, el); B.bone('forearm.' + sd, 'upperarm.' + sd, el, wr); B.bone('hand.' + sd, 'forearm.' + sd, wr, (wr[0], wr[1], wr[2] - .16 * s * hands))
        r = s * g ** .8
        limb(B, [sh, el, wr], [.05 * r, .036 * r, .026 * r], skin, .03); B.add(lambda P, e=el: ell(P, e, (.036 * r,) * 3), skin, .02)
        hand(B, wr, x, s * hands, skin, 1.0, fl, x)
        hp = (x * .085 * s * g ** .5, 0, hip - .02 * s); kn = (x * .095 * s * g ** .5, -.015, hip * .52); an = (x * .095 * s * g ** .5, .02, .075 * s)
        B.bone('thigh.' + sd, 'hips', hp, kn); B.bone('shin.' + sd, 'thigh.' + sd, kn, an); B.bone('foot.' + sd, 'shin.' + sd, an, (an[0], -.15 * s, .02))
        limb(B, [hp, kn, an], [.075 * r, .045 * r, .03 * r], skin, .03); B.add(lambda P, e=kn: ell(P, (e[0], e[1] - .01, e[2]), (.045 * r,) * 3), skin, .02)
        limb(B, [(an[0], .03, .04 * s), (an[0], -.13 * s, .025 * s)], [.036 * s, .022 * s], skin, .03)
    return dict(s=s, hip=hip, head=hd, top=top, nk=nk, che=che)

def face(B, J, skin, dark=(.02, .012, .01), sock=1.0, mouth=(.05, .02), mz=0.0, jaw=1.0, teeth=False, eyes=None, wide=1.0, nose=True, hs=1.0):
    s = J['s'] * hs; x0, y0, z0 = J['head']; c = (0, y0 - .015 * s, z0 + .125 * s)
    B.add(lambda P: ell(P, (0, c[1] + .015 * s, c[2] + .02 * s), (.078 * s * wide, .098 * s, .1 * s)), skin, .03)
    B.add(lambda P: ell(P, (0, c[1] - .03 * s, c[2] - .07 * s * jaw), (.048 * s * wide, .06 * s, .055 * s * jaw)), skin, .035)
    for x in (1, -1):
        B.add(lambda P, x=x: ell(P, (x * .05 * s * wide, c[1] - .055 * s, c[2] - .022 * s), (.02 * s, .022 * s, .014 * s)), skin, .02)   # cheekbone
        B.add(lambda P, x=x: ell(P, (x * .034 * s * wide, c[1] - .07 * s, c[2] + .03 * s), (.026 * s, .018 * s, .01 * s)), skin, .02)    # brow
        if sock:
            B.add(lambda P, x=x: ell(P, (x * .032 * s * wide, c[1] - .092 * s, c[2] + .004 * s), (.02 * s * sock, .034 * s, .017 * s * sock)), dark, .012, '-')
        if eyes:
            B.add(lambda P, x=x: ell(P, (x * .032 * s * wide, c[1] - .066 * s, c[2] + .004 * s), (.0125 * s,) * 3), eyes, .002)
    if nose: limb(B, [(0, c[1] - .08 * s, c[2] + .01 * s), (0, c[1] - .1 * s, c[2] - .028 * s)], [.009 * s, .013 * s], skin, .015)
    if mouth:
        mw, mh = mouth; mc = (0, c[1] - .092 * s, c[2] - .068 * s * jaw - mz * s)
        B.add(lambda P: ell(P - np.stack([0 * P[:, 0], 0 * P[:, 0], 3.2 * P[:, 0] ** 2 / s], 1), mc, (mw * s, .05 * s, mh * s)), dark, .008, '-')
        if teeth:
            n = 9
            for i in range(n):
                tx = (i - (n - 1) / 2) / ((n - 1) / 2) * mw * .66 * s; ty = 6 * tx * tx / s; tz = 3.2 * tx * tx / s; h = mh * s * math.sqrt(max(.05, 1 - (tx / (mw * s)) ** 2))
                for u in (1, -1):
                    B.add(lambda P, tx=tx, tz=tz, u=u, h=h: cap(P, (tx, mc[1] + .022 * s + ty, mc[2] + tz + u * h), (tx, mc[1] + .016 * s + ty, mc[2] + tz + u * h * .25), .0052 * s, .0025 * s), (.75, .68, .5), .002)
    return c

def cloth(B, z0, z1, r0, r1, col, y=0.0, folds=11, amp=.02, k=.03, hem=.03, squash=.72):
    """a hanging cone of cloth with folds, thin shell filled in (closed at the bottom by the floor)"""
    def f(P):
        t = np.clip((z1 - P[:, 2]) / (z1 - z0), 0, 1); a = np.arctan2(P[:, 1] - y, P[:, 0])
        R = r1 + (r0 - r1) * t ** .8 + amp * t * np.sin(a * folds + 3 * t) + amp * .5 * t * np.sin(a * (folds * 2 + 1) - 5 * t)
        q = np.sqrt(P[:, 0] ** 2 + ((P[:, 1] - y) / squash) ** 2) - R
        ztop = P[:, 2] - z1; zb = z0 + hem * np.sin(a * 7) * .5 - P[:, 2]
        return np.maximum(np.maximum(q * .62, ztop * .9), zb * .9)
    B.add(f, col, k)

def hair(B, J, L, col, back=1.0, n=34, front=False, seed=3, thick=1.0):
    r = np.random.RandomState(seed); s = J['s']; x0, y0, z0 = J['head']; c = (0, y0, z0 + .15 * s)
    B.add(lambda P: smax(ell(P, (0, c[1] + .012 * s, c[2] + .015 * s), (.092 * s, .11 * s, .108 * s)), -(ell(P, (0, c[1] - .11 * s, c[2] - .05 * s), (.062 * s, .09 * s, .1 * s))), .01) if not front else ell(P, (0, c[1] + .005 * s, c[2] + .012 * s), (.094 * s, .115 * s, .11 * s)), col, .012)
    for i in range(n):
        a = (i / n) * math.tau if front else math.pi * (-.12 + 1.24 * i / (n - 1))
        px, py = .082 * s * math.cos(a), .095 * s * math.sin(a); l = L * (.75 + .35 * r.rand())
        limb(B, [(px, c[1] + py, c[2] - .0), (px * 1.35 + r.randn() * .01, c[1] + py * 1.25 + .012, c[2] - .3 * l), (px * 1.6 + r.randn() * .025, c[1] + py * 1.3 + .03 * back, c[2] - l)], [.02 * s * thick, .017 * s * thick, .004 * s], col, .012)

# ---------- the cast ----------
def slk():      # السلك: the tall wire-limbed thing of the Backrooms
    B = Body(); sk = (.045, .04, .038); J = human(B, 2.25, arm=1.5, leg=1.12, girth=.62, hunch=.16, neck=1.7, hands=1.7, skin=sk, gaunt=1, fl=1.4)
    face(B, J, (.09, .075, .066), sock=1.05, mouth=(.062, .03), jaw=1.35, teeth=True, wide=.92, nose=False, hs=1.05)
    r = np.random.RandomState(2)
    for i in range(16):   # loose wires
        a = r.rand() * 6.28; z = J['che'][2] + r.randn() * .16; p = (math.cos(a) * .09, J['che'][1] * .7 + math.sin(a) * .07, z)
        limb(B, [p, (p[0] * 1.9, p[1] * 1.7 - .02, z - .07), (p[0] * 2.1 + r.randn() * .05, p[1] * 1.9, z - .2 - r.rand() * .22)], [.008, .006, .004], (.1, .03, .02), .01)
    return B, 15000
def guest():    # الضيف: an old man in a galabeya with huge white clapping hands
    B = Body(); sk = (.42, .33, .27); J = human(B, 1.95, arm=1.18, leg=1.0, girth=.95, hunch=.2, hands=2.5, skin=sk, neck=1.1, fl=1.1)
    B.parts = [p for p in B.parts]
    face(B, J, sk, sock=1.0, mouth=(.055, .013), jaw=1.15, teeth=True, eyes=(.8, .78, .7), hs=1.02)
    g = (.115, .105, .1); cloth(B, .05, J['nk'][2] - .12, .34, .17, g, y=J['nk'][1] * .45, amp=.022)
    B.add(lambda P: np.maximum(ell(P, (0, J['che'][1] * 1.1, J['che'][2] + .02), (.215, .165, .25)), P[:, 2] - J['nk'][2] - .015), g, .04)
    B.add(lambda P: np.maximum(np.abs(P[:, 0]) - .012, np.maximum(-P[:, 1] * 0 + P[:, 1], np.abs(P[:, 2] - J['nk'][2] + .14) - .14)), (.05, .04, .04), .01, 'c')
    for sd in ('L', 'R'):   # wide sleeves
        b = [q for q in B.bones if q[0] == 'upperarm.' + sd][0]; f = [q for q in B.bones if q[0] == 'forearm.' + sd][0]
        limb(B, [b[2], f[2], tuple(V(*f[2]) * .12 + V(*f[3]) * .88)], [.075, .078, .092], g, .03)
        w = f[3]; hand(B, w, 1, 2.72 * 1.083, (.78, .75, .7), 1.0, 1.1, 1 if sd == 'L' else -1)
    s = J['s']; h = J['head']; B.add(lambda P: smax(ell(P, (0, h[1] + .005, h[2] + .19 * s), (.092, .112, .07)), -(P[:, 2] - h[2] - .175 * s), .01), (.5, .47, .4), .006)   # white cap
    return B, 15000
def wax():      # تمثال الشمع: a wax lady that only moves when nobody looks
    B = Body(); sk = (.72, .58, .47); J = human(B, 1.75, girth=.86, skin=sk, hands=1.05)
    face(B, J, sk, sock=.62, mouth=(.026, .0045), eyes=(.9, .88, .82), dark=(.25, .05, .04))
    hair(B, J, .16, (.05, .03, .025), n=20, thick=1.15)
    r = (.2, .025, .03); cloth(B, .07, J['hip'] + .1, .33, .115, r, amp=.03, folds=13)
    B.add(lambda P: np.maximum(ell(P, (0, 0, J['che'][2] - .05), (.158, .118, .2)), P[:, 2] - J['nk'][2] + .1), r, .015)
    limb(B, [(0, 0, J['hip'] + .02), (0, 0, J['che'][2] - .06)], [.125, .112], r, .05)
    q = np.random.RandomState(5)   # wax that melted and ran down the cheeks and neck
    for i in range(9):
        x = q.randn() * .04; z = J['nk'][2] + q.rand() * .05; limb(B, [(x, -.045, z), (x * 1.2, -.075, z - .05), (x * 1.3, -.098, z - .08 - q.rand() * .05)], [.005, .007, .009], sk, .014)
    return B, 13000
def nurse():    # الممرضة: blind, bandaged, follows sound
    B = Body(); sk = (.5, .44, .38); J = human(B, 1.85, arm=1.15, girth=.8, hunch=.1, skin=sk, hands=1.25, gaunt=.5, fl=1.25)
    c = face(B, J, sk, sock=0, mouth=(.05, .026), mz=.004, jaw=1.2, teeth=True)
    s = J['s']; w = (.62, .57, .48)
    for i in range(5):    # bandage rings around the eyes
        z = c[2] + .062 * s - i * .021 * s; tl = (-1) ** i * .16
        B.add(lambda P, z=z, tl=tl: np.maximum(np.abs(ell(P, (0, c[1] + .014 * s, c[2] + .02 * s), (.083 * s, .104 * s, .107 * s))) - .004, np.abs(P[:, 2] - z - tl * P[:, 0]) - .0125 * s), w if i % 2 else (.5, .43, .35), .006)
    for x in (1, -1): B.add(lambda P, x=x: ell(P, (x * .03 * s, c[1] - .094 * s, c[2] - .0), (.017, .012, .024)), (.2, .02, .015), .012)   # blood through the cloth
    d = (.52, .52, .47); cloth(B, .42, J['hip'] + .1, .2, .115, d, amp=.012, folds=9)
    B.add(lambda P: np.maximum(ell(P, (0, J['che'][1], J['che'][2] - .05), (.165, .122, .22)), P[:, 2] - J['nk'][2] + .05), d, .02)
    limb(B, [(0, 0, J['hip'] + .02), (0, J['che'][1] * .6, J['che'][2] - .06)], [.12, .115], d, .05)
    B.add(lambda P: np.maximum(np.abs(P[:, 0]) - .085, np.maximum(P[:, 1] + .04, np.abs(P[:, 2] - J['hip'] - .02) - .36)), (.7, .68, .62), .008, 'c')   # apron
    for q in ((.02, .22, .06), (-.03, .02, .075), (.04, -.14, .05), (-.01, -.26, .035)): B.add(lambda P, q=q: np.maximum(np.linalg.norm(P - V(q[0], -.13, J['hip'] + q[1]), axis=1) - q[2] - .012 * np.sin(P[:, 0] * 90) - .01 * np.sin(P[:, 2] * 70), P[:, 1] + .03), (.22, .025, .02), .02, 'c')
    B.add(lambda P: np.maximum(ell(P, (0, J['head'][1] + .02, c[2] + .1 * s), (.075, .07, .045)), -(P[:, 2] - c[2] - .085 * s)), (.68, .66, .6), .006)
    hair(B, J, .22, (.04, .035, .03), n=16, thick=.9)
    return B, 15000
def naddaha():  # النداهة: long wet hair, white dress over the canal
    B = Body(); sk = (.5, .56, .52); J = human(B, 1.8, arm=1.1, girth=.76, skin=sk, hands=1.15, neck=1.15, fl=1.2)
    face(B, J, sk, sock=.95, mouth=(.03, .024), jaw=1.05, eyes=(.75, .95, .85))
    hair(B, J, .95, (.018, .022, .02), n=30, thick=1.1, back=1.6)
    d = (.58, .62, .57); cloth(B, .02, J['nk'][2] - .09, .44, .125, d, amp=.045, folds=9, hem=.12)
    for sd in ('L', 'R'):
        b = [q for q in B.bones if q[0] == 'upperarm.' + sd][0]; limb(B, [b[2], b[3]], [.062, .085], d, .03)
    return B, 15000
def crawler():  # الزحّاف: a wet long-necked thing on four limbs in the pools
    B = Body(); sk = (.42, .4, .39); g = dict(s=1.0)
    hip, ch = (0, .42, .5), (0, -.2, .62); nk = (0, -.34, .64); hd = (0, -.56, .78)
    B.bone('root', None, (0, 0, 0), (0, 0, .1)); B.bone('hips', 'root', hip, (0, .12, .6)); B.bone('spine', 'hips', (0, .12, .6), ch); B.bone('chest', 'spine', ch, nk); B.bone('neck', 'chest', nk, hd); B.bone('head', 'neck', hd, (0, -.74, .8))
    limb(B, [hip, (0, .12, .6), ch], [.1, .085, .13], sk, .06); limb(B, [ch, nk, hd], [.11, .06, .045], sk, .05)
    for i in range(12): t = i / 11; B.add(lambda P, t=t: ell(P, (0, .45 - t * .8, .59 + .13 * math.sin(t * 2.6)), (.016, .022, .028)), sk, .018)
    for i in range(5): B.add(lambda P, y=-.24 + i * .06: np.maximum(np.abs(np.linalg.norm((P - V(0, 0, .6)) * V(1, 0, 1), axis=1) - .128) * .7, np.abs(P[:, 1] - y) - .001) - .007, (.3, .27, .26), .02)
    for sd, x in (('L', 1), ('R', -1)):
        for nm, p, a, par, fw in (('arm', (x * .13, -.22, .6), -1, 'chest', -.1), ('leg', (x * .1, .42, .5), 1, 'hips', .06)):
            k = (x * .42, p[1] + fw * 1.4, .74); e = (x * .5, p[1] + fw * 2.6, .1); u, l, h = ('upperarm.', 'forearm.', 'hand.') if nm == 'arm' else ('thigh.', 'shin.', 'foot.')
            B.bone(u + sd, par, p, k); B.bone(l + sd, u + sd, k, e); B.bone(h + sd, l + sd, e, (e[0], e[1] - .14, .02))
            limb(B, [p, k, e], [.055, .036, .024], sk, .03); B.add(lambda P, k=k: ell(P, k, (.036,) * 3), sk, .02)
            B.add(lambda P, e=e: ell(P, (e[0], e[1] - .03, .035), (.04, .05, .026)), sk, .02)
            for i in range(4): q = (i - 1.5) * .34; limb(B, [(e[0] + math.sin(q) * .03, e[1] - .06, .035), (e[0] + math.sin(q) * .11, e[1] - .05 - math.cos(q) * .07, .045), (e[0] + math.sin(q) * .16, e[1] - .05 - math.cos(q) * .15, .01)], [.013, .011, .006], sk, .01)
    # head: a long skull that splits open
    B.add(lambda P: ell(P, (0, -.64, .81), (.085, .14, .08)), sk, .04); B.add(lambda P: ell(P, (0, -.68, .745), (.06, .11, .035)), sk, .02)
    B.add(lambda P: ell(P, (0, -.74, .772), (.075, .12, .02)), (.12, .01, .01), .01, '-')
    for x in (1, -1):
        B.add(lambda P, x=x: ell(P, (x * .055, -.715, .84), (.026, .034, .022)), (.02, .01, .01), .01, '-')
        for i in range(6):
            y = -.79 + i * .035; w = .058 * math.sqrt(max(0.08, 1 - ((y + .66) / .14) ** 2))
            limb(B, [(x * w, y, .795), (x * w, y - .004, .767)], [.006, .0025], (.7, .65, .5), .002)
    return B, 13000

def hand_(B=None):   # the player's own hand and sleeve, fingers up, for clapping in first person
    B = Body(); sk = (.5, .34, .25); B.bone('root', None, (0, 0, 0), (0, 0, .1)); B.bone('hand', 'root', (0, 0, 0), (0, 0, -.2))
    hand(B, (0, 0, 0), 1, 1.08, sk, 1.05, .95, 1); limb(B, [(0, 0, -.03), (0, .005, .07), (0, .02, .3)], [.026, .03, .044], sk, .03); limb(B, [(0, .008, .1), (0, .022, .36)], [.044, .062], (.05, .09, .16), .008)
    return B, 5000
CAST = dict(hand=hand_, slk=slk, guest=guest, wax=wax, nurse=nurse, naddaha=naddaha, crawler=crawler)

def mesh(B, vox):
    pts = np.array([p for b in B.bones for p in b[2:4]]); lo = pts.min(0) - .5; hi = pts.max(0) + .42; lo[2] = -.03 if len(B.bones) > 2 else -.4
    n = np.ceil((hi - lo) / vox).astype(int); ax = [lo[i] + np.arange(n[i]) * vox for i in range(3)]
    # coarse pass first, then only the cells near the surface
    cs = 4; cg = [a[::cs] for a in ax]; G = np.stack(np.meshgrid(*cg, indexing='ij'), -1).reshape(-1, 3).astype(np.float32); cd = B.sdf(G).reshape([len(c) for c in cg])
    from scipy.ndimage import zoom, map_coordinates
    idx = np.stack(np.meshgrid(*[np.arange(k) / cs for k in n], indexing='ij')); full = map_coordinates(cd, idx, order=1, mode='nearest').astype(np.float32)
    near = np.abs(full) < vox * cs * 1.9; I = np.argwhere(near); out = np.empty(len(I), np.float32)
    for i in range(0, len(I), 400000): out[i:i + 400000] = B.sdf((lo + I[i:i + 400000] * vox).astype(np.float32))
    full[near] = out; full[:, :, 0] = np.maximum(full[:, :, 0], .01); full[:, :, -1] = np.maximum(full[:, :, -1], .01)
    v, f, _, _ = marching_cubes(full, 0.0, spacing=(vox,) * 3); return v + lo, f[:, ::-1]

def build(name):
    for c in (bpy.data.objects, bpy.data.meshes, bpy.data.armatures, bpy.data.materials):
        for x in list(c): c.remove(x)
    B, tris = CAST[name](); v, f = mesh(B, .0075)
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], f.tolist()); me.update(); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    # drop floating crumbs
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, tris / len(f)); bpy.ops.object.modifier_apply(modifier='d')
    for p in me.polygons: p.use_smooth = True
    n = len(me.vertices); P = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); N = np.empty(n * 3, np.float32); me.vertex_normals.foreach_get('vector', N); N = N.reshape(-1, 3)
    _, C = B.sdf(P, True); ao = np.ones(n, np.float32)
    for h, w in ((.02, .5), (.05, .35), (.11, .25)): ao -= w * np.clip(1 - B.sdf(P + N * h) / h, 0, 1)
    r = np.random.RandomState(1); nz = sum(np.sin(P @ (r.randn(3) * fr) + r.rand() * 6) for fr in (9, 17, 31, 52)) / 4
    C = C * (np.clip(ao, .12, 1) * (1 + .16 * nz))[:, None]
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.concatenate([np.clip(C, 0, 1), np.ones((n, 1), np.float32)], 1).ravel()); me.color_attributes.active_color = at
    mt = bpy.data.materials.new('body'); mt.use_nodes = True; nt = mt.node_tree; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; nt.links.new(a.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color']); me.materials.append(mt)
    # rig + weights from the distance to each bone
    ar = bpy.data.armatures.new('rig'); ro = bpy.data.objects.new('rig', ar); bpy.context.collection.objects.link(ro); bpy.context.view_layer.objects.active = ro; bpy.ops.object.mode_set(mode='EDIT')
    for nme, par, a_, b_ in B.bones:
        e = ar.edit_bones.new(nme); e.head = tuple(map(float, a_)); e.tail = tuple(map(float, b_))
        if par: e.parent = ar.edit_bones[par]
    bpy.ops.object.mode_set(mode='OBJECT')
    names = [b[0] for b in B.bones if b[0] != 'root']; D = np.stack([cap(P, b[2], b[3], 0, 0) for b in B.bones if b[0] != 'root'], 1)
    skirt = name in ('guest', 'wax', 'naddaha')
    for i, nm in enumerate(names):
        sx = 1 if nm.endswith('.L') else -1 if nm.endswith('.R') else 0
        if sx: D[:, i] += np.clip(-P[:, 0] * sx, 0, 1) * 1.5
        if skirt and nm[:4] in ('thig', 'shin', 'foot'): D[:, i] += .05
        if nm[:4] in ('uppe', 'fore', 'hand') and name != 'crawler':     # the body never follows the arms
            D[:, i] += np.clip(.15 - np.abs(P[:, 0]), 0, 1) * 2
    W = 1 / (D + .008) ** 5; keep = np.argsort(-W, 1)[:, :4]; M = np.zeros_like(W); np.put_along_axis(M, keep, np.take_along_axis(W, keep, 1), 1); M /= M.sum(1, keepdims=True)
    for i, nm in enumerate(names):
        g = ob.vertex_groups.new(name=nm)
        for j in np.nonzero(M[:, i] > .01)[0]: g.add([int(j)], float(M[j, i]), 'REPLACE')
    ob.parent = ro; ob.modifiers.new('a', 'ARMATURE').object = ro
    bpy.ops.object.select_all(action='SELECT'); fp = os.path.join(OUT, name + '.glb')
    bpy.ops.export_scene.gltf(filepath=fp, export_format='GLB', use_selection=True, export_animations=False, export_vertex_color='MATERIAL', export_yup=True)
    print(name, len(me.polygons), 'tris', os.path.getsize(fp) // 1024, 'KB', flush=True)

for n in CAST:
    if not ONLY or n in ONLY: build(n)
