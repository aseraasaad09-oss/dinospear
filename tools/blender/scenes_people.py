"""DINOSPEAR scene maker — the people (V01, V2.44): assets/models/scenes/p_*.glb.   2D drawings first: assets/img/scenes/p_*.svg
Run:  python tools/blender/scenes_people.py [name …]
Bones: root hips spine chest neck head mouth eyes · armL foreL handL (and R) · legL shinL footL (and R). Material «cloth» is the part the story can recolour."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scenes_kit import *
WHITE, INK = lin('f4f4f2'), lin('15171c')
def person(name, skin='e8b48a', hair='2b1a12', cloth='2563eb', legs='2f3b52', shoes='2a2320', H=1.0, head=1.0, fat=1.0, f=False, old=False, style='short', top='shirt', bottom='trousers', extra=(), sole='e5e7eb', eyecol='4a2e18', sleeves='long'):
    b = Body(); S = lin(skin); Hc = lin(hair); C = lin(cloth); LG = lin(legs)
    sk = b.mat('skin', (1, 1, 1), .62); cl = b.mat('cloth', C, .82); hr = b.mat('hair', (1, 1, 1), .55)
    metal = b.mat('metal', (1, 1, 1), .28, .85) if any(x in extra for x in ('crown', 'tiara', 'armor', 'badge', 'visor')) else sk
    G = lambda k: (k, k, k)                                                # cloth is grey shades × the material colour
    sh = .175 if not f else .155; hip = .098 if not f else .108; w = fat
    B = b.bone
    B('root', (0, 0, 0)); B('hips', (0, 0, .93), 'root'); B('spine', (0, 0, 1.06), 'hips'); B('chest', (0, 0, 1.22), 'spine'); B('neck', (0, .01, 1.44), 'chest'); B('head', (0, .005, 1.51), 'neck')
    B('eyes', (0, -.09, 1.622), 'head'); B('mouth', (0, -.095, 1.553), 'head')
    for s, n in ((1, 'L'), (-1, 'R')):
        B('arm' + n, (s * sh, .005, 1.385), 'chest'); B('fore' + n, (s * (sh + .035), .01, 1.115), 'arm' + n); B('hand' + n, (s * (sh + .05), -.012, .865), 'fore' + n)
        B('leg' + n, (s * hip * .93, 0, .9), 'hips'); B('shin' + n, (s * hip, -.004, .49), 'leg' + n); B('foot' + n, (s * hip, .012, .085), 'shin' + n)
    # ---- legs
    long = bottom in ('skirt', 'robe')
    for s, n in ((1, 'L'), (-1, 'R')):
        x = s * hip; T, K = 'leg' + n, 'shin' + n; bare = bottom == 'shorts' or long; lc = S if long else LG; c2 = S if bare else LG; k = w if not bare else 1
        L = [((x * .88, .004, .93), .088 * w, .1 * w, lc, {T: .5, 'hips': .5}), ((x * .92, .002, .84), .086 * w, .095 * w, lc, {T: .85, 'hips': .15}), ((x * .97, 0, .72), .077 * w, .084 * w, lc, T), ((x, -.002, .6), .066 * k, .071 * k, lc if not bare or long else LG, T)]
        if long: L = [((x * .97, 0, .72), .06 * w, .066 * w, S, T), ((x, -.002, .6), .06, .066, S, T)]
        if bottom == 'shorts': L += [((x, -.002, .555), .074, .078, LG, T), ((x, -.002, .553), .052, .056, S, T)]
        L += [((x, -.006, .53), .057 * k, .062 * k, c2, {T: .7, K: .3}), ((x, -.008, .485), .055 * k, .06 * k, c2, {T: .5, K: .5}), ((x, -.002, .44), .053 * k, .057 * k, c2, {T: .15, K: .85}), ((x, .01, .35), .053 * k, .059 * k, c2, K), ((x, .012, .24), .046 * k, .05 * k, c2, K), ((x, .012, .13), .046 if not bare else .035, .05 if not bare else .038, mul(c2, .85) if not bare else c2, K), ((x, .008, .085), .049 if not bare else .034, .056 if not bare else .038, mul(c2, .75) if not bare else c2, {K: .5, 'foot' + n: .5})]
        b.loft(L, lc, T, sk, 12)
        F = 'foot' + n; Sh = lin(shoes); ft = .92 if f else 1
        b.loft([((x, .075 * ft, .045), .03, .036), ((x, .055 * ft, .055), .041, .05), ((x, .01, .06), .045, .056), ((x * 1.02, -.05 * ft, .05), .05, .044), ((x * 1.04, -.105 * ft, .038), .052, .032), ((x * 1.04, -.15 * ft, .031), .042, .024), ((x * 1.03, -.172 * ft, .027), .02, .014)], Sh, F, sk, 12, (1, 0, 0), (0, 0, 1), pw=.85)
        b.loft([((x, .083 * ft, .007), .03, .009), ((x, .03, .007), .046, .009), ((x * 1.03, -.1 * ft, .007), .055, .009), ((x * 1.03, -.165 * ft, .007), .036, .009)], lin(sole), F, sk, 10, (1, 0, 0), (0, 0, 1), pw=.6)
    # ---- torso
    bust = .022 if f and H > .85 else 0; wst = .86 if f and H > .85 else 1; belly = .035 if fat > 1.15 else 0
    TW = lambda z: {'hips': 1} if z < .98 else {'hips': .5, 'spine': .5} if z < 1.05 else {'spine': 1} if z < 1.14 else {'spine': .4, 'chest': .6} if z < 1.22 else {'chest': 1}
    tr = [(.845, .10, .088, 0), (.88, .148, .108, 0), (.94, .156, .113, 0), (1.0, .15 * wst, .106, -.3), (1.08, .142 * wst, .1, -.6), (1.16, .152 * (wst + 1) / 2, .106, -.3), (1.25, .168, .114, -1), (1.32, .176, .11, -.8), (1.375, .165, .094, 0), (1.408, .135, .078, 0), (1.432, .095, .066, 0), (1.448, .066, .06, 0), (1.46, .056, .054, 0)]
    m = 1.0 if not f else .93
    under = bottom == 'trousers' or bottom == 'shorts'
    b.loft([((0, .004 + g * bust * .5 - (belly * .5 if .95 < z < 1.2 else 0), z), rx * w * m, ry * (1 + (w - 1) * 1.2) + abs(g) * bust * .6 + (belly * .6 if .95 < z < 1.2 else 0), G(.82 + .18 * min(1, (z - .85) / .3)), TW(z)) for z, rx, ry, g in tr if z > (.9 if under else .8)], G(1), 'spine', cl, 18, pw=.88)
    if under:
        b.loft([((0, .004, z), rx * w * m, ry * w, mul(LG, q), 'hips') for z, rx, ry, q in ((.84, .07, .05, .95), (.858, .125, .085, 1), (.885, .152, .108, 1), (.92, .157, .114, 1), (.945, .158, .1145, 1))], LG, 'hips', sk, 18, pw=.88)
        b.loft([((0, .004 - belly * .4, .935), .1605 * w * m, .118 * w + belly * .5), ((0, .004 - belly * .4, .968), .1575 * w * m, .1165 * w + belly * .5)], lin('2b1c12'), 'hips', sk, 18, pw=.88); b.ball((0, -.115 * w - belly, .952), (.022, .008, .016), lin('d8b04a'), 'hips', metal, 8, 4)
    if long:
        z0 = .33 if bottom == 'skirt' and H < 1.0 and f else .12; z1 = .47 if (f and top != 'gown' and bottom == 'skirt') else z0
        def SW(p):
            t = max(0, min(1, (.92 - p.z) / .3)); l = max(0, min(1, .5 + p.x * 5)); k = max(0, min(1, (.56 - p.z) / .3)) * .8
            return {'hips': 1 - t * .85 + .001, 'legL': t * .85 * l * (1 - k), 'legR': t * .85 * (1 - l) * (1 - k), 'shinL': t * .85 * l * k, 'shinR': t * .85 * (1 - l) * k}
        fl = .235 if top != 'gown' else .33; fl = fl if bottom == 'skirt' else .19
        def SK(i, j):
            a = 2 * PI * i; z = 1.0 + (z1 - 1.0) * j; t = j ** 1.15; hp = min(1, j * (1.0 - z1) / .16); rx = .152 * w * m + (fl - .152) * t + .03 * math.sin(hp * PI / 2) * (1 - t); ry = .112 * w + (fl * .86 - .112) * t + .024 * math.sin(hp * PI / 2) * (1 - t); k = 1 + .035 * t * math.cos(a * 9)
            return (math.cos(a) * rx * k, .004 + math.sin(a) * ry * k, z)
        b.grid(SK, 36, 7, G(1), SW, cl, True, lambda p, c: G(.74 + .26 * abs(math.cos(math.atan2(p.y, p.x) * 4.5))))
    # ---- arms and hands
    for s, n in ((1, 'L'), (-1, 'R')):
        A, Fo, Hd = 'arm' + n, 'fore' + n, 'hand' + n; x = s * sh; aw = (.93 if f else 1) * (1 + (w - 1) * .5); short = sleeves == 'short'
        up = [((x * .8, .004, 1.428), .012, .014, None, {'chest': .7, A: .3}), ((x * .84, .004, 1.421), .036 * aw, .038 * aw, None, {'chest': .6, A: .4}), ((x * .9, .004, 1.403), .053 * aw, .054 * aw, None, {'chest': .45, A: .55}), ((x * .98, .005, 1.37), .06 * aw, .062 * aw, None, {A: .75, 'chest': .25}), ((x * 1.04, .006, 1.335), .056 * aw, .06 * aw, None, {A: .92, 'chest': .08}), ((x + s * .016, .007, 1.29), .05 * aw, .055 * aw, None, A), ((x + s * .026, .009, 1.2), .046 * aw, .05 * aw, None, A)]
        lo = [((x + s * .032, .01, 1.145), .041 * aw, .044 * aw, None, {A: .7, Fo: .3}), ((x + s * .036, .01, 1.11), .04 * aw, .043 * aw, None, {A: .5, Fo: .5}), ((x + s * .039, .008, 1.07), .041 * aw, .043 * aw, None, {A: .2, Fo: .8}), ((x + s * .043, .002, .99), .038 * aw, .039 * aw, None, Fo), ((x + s * .049, -.008, .905), .032 * aw, .034 * aw, None, Fo), ((x + s * .05, -.012, .88), .033 * aw, .036 * aw, None, Fo)]
        if short: b.loft(up + [((x + s * .027, .009, 1.185), .05 * aw, .054 * aw, None, A)], G(.96), A, cl, 12); b.loft([((x + s * .026, .009, 1.2), .04 * aw, .044 * aw, None, A)] + [(r[0], r[1] * .88, r[2] * .88, None, r[4]) for r in lo], S, Fo, sk, 12)
        else: b.loft(up + lo, G(.97), A, cl, 12)
        hx = x + s * .051; gl = lin('f4f4f2') if 'gloves' in extra else S; h = .92 if f else 1
        b.loft([((hx, -.013, .885), .021, .026), ((hx, -.014, .862), .021, .029), ((hx, -.017, .83), .02, .04 * h), ((hx, -.019, .8), .019, .043 * h), ((hx, -.02, .776), .015, .038 * h)], gl, Hd, sk, 10)
        for i, (dy, ln) in enumerate(((-.032, .062), (-.011, .072), (.01, .067), (.029, .053))):
            q = -.02 + dy * h; b.loft([((hx, q, .785), .0105, .0105), ((hx - s * .003, q, .785 - ln * .5), .01, .0098), ((hx - s * .012, q, .785 - ln * .92), .0085, .0085), ((hx - s * .014, q, .785 - ln), .004, .004)], gl, Hd, sk, 6)
        b.loft([((hx - s * .004, -.042, .85), .012, .013), ((hx - s * .01, -.065, .82), .0115, .0115), ((hx - s * .014, -.074, .79), .0095, .0095), ((hx - s * .015, -.076, .778), .004, .004)], gl, Hd, sk, 6)
    # ---- neck and head (its own scale: children have bigger heads)
    nk = 1 if not f else .84
    b.loft([((0, .012, 1.41), .062 * nk, .06 * nk, S, 'chest'), ((0, .012, 1.45), .052 * nk, .053 * nk, mul(S, .9), {'chest': .4, 'neck': .6}), ((0, .008, 1.5), .049 * nk, .053 * nk, mul(S, .82), {'neck': .6, 'head': .4}), ((0, .004, 1.54), .05 * nk, .06 * nk, mul(S, .82), 'head')], S, 'neck', sk, 14)
    h0 = len(b.v); hz = 1.51
    PR = [(1.512, .022, .058, .03), (1.519, .038, .084, .052), (1.533, .052, .094, .07), (1.553, .0635, .0955, .083), (1.578, .071, .0945, .093), (1.603, .075, .0935, .1), (1.628, .0765, .0915, .104), (1.652, .0775, .0955, .106), (1.68, .077, .0935, .105), (1.706, .071, .083, .098), (1.728, .058, .064, .082), (1.743, .039, .041, .056), (1.751, .015, .015, .02)]
    jw = 1.0 if not f else .94
    def HP(a, z, add=0):
        for p, q in zip(PR, PR[1:]):
            if z <= q[0]: t = max(0, (z - p[0]) / (q[0] - p[0])); break
        else: p = q = PR[-1]; t = 0
        rx, rf, rb = (p[i] + (q[i] - p[i]) * t for i in (1, 2, 3)); 
        if z < 1.6: rx *= jw
        ca, sa = math.cos(a), math.sin(a); ry = rf if sa < 0 else rb; q = .92; 
        return V((math.copysign(abs(ca) ** q, ca) * (rx + add), math.copysign(abs(sa) ** .95, sa) * (ry + add), z))
    blush = mix(S, lin('d9534a'), .32 if (f or H < .85) else .16)
    def FS(p, c):
        if p.y > -.03: return c
        d = min((V((abs(p.x), p.y, p.z)) - V((.045, -.075, 1.585))).length / .035, 1); c = mix(blush, c, d); e = min((V((abs(p.x), p.y, p.z)) - V((.03, -.09, 1.625))).length / .03, 1); c = mul(c, .86 + .14 * e)
        return mix(c, lin('8d8178'), .28) if (not f and H > .9 and 'clean' not in extra and p.z < 1.572) else c
    zs = [p[0] for p in PR]
    n_seg = 22
    b.loft([((0, 0, z), 1, 1) for z in zs], S, 'head', sk, n_seg)
    k = h0
    for z in zs:                                                          # push the plain tube to the head's real outline
        for i in range(n_seg): p = HP(2 * PI * i / n_seg, z); b.v[k] = tuple(p); b.c[k] = FS(p, S); k += 1
    Y = lambda x, z: HP(math.atan2(-math.sqrt(max(0, 1 - min(1, abs(x) / .078) ** 2)), x / .078 if x else 0), z).y
    E, Mo = 'eyes', 'mouth'
    big = 1.18 if H < .85 else 1.06 if f else 1
    for s in (1, -1):
        ex, ez = s * .031, 1.624; ey = -.0835
        b.ball((ex, ey + .004, ez), (.0168 * big, .013, .0122 * big), lin('fbfbf8'), E, sk, 10, 4)
        b.ball((ex * .985, ey - .0062, ez - .0005), (.0082 * big, .0036, .0086 * big), lin(eyecol), E, hr, 9, 2, top=.98); b.ball((ex * .985, ey - .0086, ez - .0005), (.0046 * big, .0022, .0048 * big), (.004, .004, .005), E, hr, 8, 2); b.ball((ex - .0028, ey - .0104, ez + .0032), (.0017, .001, .0018), (1, 1, 1), E, sk, 5, 2)
        b.ball((ex, ey + .0035, ez + .0012), (.0186 * big, .0148, .0145 * big), mul(S, .86), 'head', sk, 10, 3, bottom=.42)                      # upper lid
        if f: b.loft([((ex - s * .017 * big, ey - .006, ez + .003), .0015, .002), ((ex, ey - .0125, ez + .0098 * big), .0015, .0026), ((ex + s * .014 * big, ey - .0075, ez + .0075 * big), .0015, .0026), ((ex + s * .021 * big, ey - .002, ez + .0095 * big), .0006, .0008)], INK, 'head', hr, 5, (0, 1, 0), (0, 0, 1))
        bz = 1.6475 if not old else 1.6455; bt = .0034 if f else .0052; bt = bt * 1.25 if old else bt; bc = Hc if style not in ('helmet', 'astro', 'mask') else lin('2b1a12')
        an = -.006 if 'angry' in extra else .001
        b.loft([((s * .013, Y(.013, bz) - .003, bz + an), .002, bt * .8), ((s * .028, Y(.028, bz) - .003, bz + .0052), .0024, bt), ((s * .043, Y(.043, bz) - .002, bz + .003), .0022, bt * .8), ((s * .052, Y(.052, bz) - .001, bz - .002), .001, bt * .3)], bc, 'head', hr, 6, (0, 1, 0), (0, 0, 1))
        b.ball((s * .0775, .008, 1.608), (.0085, .0165, .026), mul(S, .95), 'head', sk, 8, 6); b.ball((s * .083, .003, 1.61), (.004, .009, .015), mul(S, .72), 'head', sk, 6, 4)
    ns = .82 if f or H < .85 else 1
    b.loft([((0, -.0885, 1.632), .0062 * ns, .004), ((0, -.0955, 1.612), .0078 * ns, .009), ((0, -.105 + (1 - ns) * .02, 1.592), .0112 * ns, .0125), ((0, -.1035, 1.583), .0122 * ns, .0105), ((0, -.097, 1.5765), .006 * ns, .005)], mix(S, blush, .4), 'head', sk, 10)
    for s in (1, -1): b.ball((s * .0095 * ns, -.0975, 1.5835), (.0062 * ns, .0085, .0058), mix(S, blush, .4), 'head', sk, 7, 4)
    lip = mix(S, lin('b0323a'), .62 if f else .34); mz = 1.553
    b.ball((0, -.0935, mz), (.0215, .0075, .0032), lin('3a0f12'), Mo, sk, 12, 4)                                                                # the opening: this bone scales when they talk
    b.ball((0, -.0948, mz + .0032), (.022, .006, .0032), lip, 'head', sk, 12, 4); b.ball((0, -.0942, mz - .0036), (.0185, .0068, .0042), mix(lip, S, .15), Mo, sk, 12, 4)
    # ---- hair: a shell over the skull down to a hairline that changes around the head
    def shell(line, thick=.012, bump=0, rough=0, nu=30, nv=8, col=None, mat=None, zt=1.75, open=False):
        def fn(i, j):
            if j == 0 and not open: return V((0, .01, zt + thick * 1.15))
            a = 2 * PI * i; zl = line(a); z = zt - (zt - zl) * (1 - (1 - j) ** 1.6) if j < 1 else zl; z = zt - (zt - zl) * j ** 1.35
            t = thick * min(1, 1.25 - abs(j - .45)) if 0 < j < 1 else .001; t += bump * abs(math.sin(a * 5 + j * 7)) * math.sin(PI * min(1, j * 1.1)) if j < .95 else 0
            p = HP(a, min(z, 1.7505), t); p.z = z + (0 if open else (thick * 1.15) * max(0, 1 - j * 2.2)); return p
        c0 = col or Hc; b.grid(fn, nu, nv, c0, 'head', hr if mat is None else mat, True, lambda p, c: mul(c, .82 + .36 * abs(math.sin(math.atan2(p.y, p.x) * 11 + p.z * 40)) * .6 + .12))
    FRONT = lambda a: max(0, -math.sin(a))
    man_line = lambda a: 1.693 - .012 * abs(math.cos(a)) if FRONT(a) > .72 else (1.60 + .09 * ((FRONT(a) - .2) / .52) if FRONT(a) > .2 else 1.60 - .06 * min(1, max(0, math.sin(a) + .2) / .5))
    lady_line = lambda a: 1.697 + .008 * math.cos(a) if FRONT(a) > .6 else (1.585 + .11 * ((FRONT(a) - .15) / .45) if FRONT(a) > .15 else 1.56)
    if style in ('short', 'king', 'cape'): shell(man_line, .013, .003)
    if style == 'boy': shell(lambda a: man_line(a) - (.016 + .01 * math.sin(a * 13) if FRONT(a) > .6 else 0), .02, .008)
    if style == 'curly': shell(man_line, .02, .012)
    if style in ('long', 'princess', 'bun', 'pig', 'granny'): shell(lady_line, .014, .002)
    if style in ('long', 'princess'):
        zl = 1.36 if style == 'long' else 1.2
        def LH(i, j):
            a = -.16 * PI + (1.32 * PI) * i; z = 1.7 - (1.7 - zl) * j; p = HP(a, max(1.56, z), .014 + .012 * math.sin(PI * min(1, j * 1.2)) + .003 * math.cos(a * 14)); q = min(1, j * 1.6)
            return (p.x * (1 + .12 * q), p.y + .018 * q * (1 if p.y > 0 else .2), z)
        b.grid(LH, 26, 9, Hc, lambda p: {'head': 1} if p.z > 1.5 else {'head': .55, 'chest': .45} if p.z > 1.42 else {'head': .25, 'chest': .75}, hr, False, lambda p, c: mul(c, .8 + .45 * abs(math.sin(math.atan2(p.y, p.x) * 9))))
    if style in ('bun', 'granny'): b.ball((0, .075, 1.745), (.045, .042, .04), Hc, 'head', hr, 12, 8, shade=lambda p, c: mul(c, .8 + .35 * abs(math.sin(p.x * 160 + p.z * 90))))
    if style == 'pig':
        for s in (1, -1): b.ball((s * .098, .03, 1.665), (.014, .014, .014), lin('f9d423'), 'head', sk, 8, 5); b.loft([((s * .105, .032, 1.665), .012, .012), ((s * .135, .036, 1.655), .031, .031), ((s * .147, .036, 1.61), .033, .033), ((s * .14, .034, 1.56), .024, .024), ((s * .133, .032, 1.525), .005, .005)], Hc, 'head', hr, 10)
    if style == 'bald': shell(lambda a: 1.60 + .1 * FRONT(a) if FRONT(a) > .1 else 1.555, .011, .002, zt=1.672, open=True)
    if any(x in extra for x in ('beard', 'fullbeard')):
        ln = .045 if 'fullbeard' in extra else .02
        def BD(i, j):
            a = -PI * (.02 + .96 * i); up = 1.6 - .03 * math.sin(PI * i) ** 4 if True else 0; z = up + (1.512 - ln * math.sin(PI * i) - up) * j; p = HP(a, max(z, 1.52), .009 * math.sin(PI * min(1, j + .25)) + .003); 
            if z < 1.52: p.y = p.y - .004; p.z = z
            return p
        b.grid(BD, 20, 6, Hc, 'head', hr, False, lambda p, c: mul(c, .8 + .4 * abs(math.sin(p.x * 260))))
    if any(x in extra for x in ('mustache', 'beard', 'fullbeard')):
        for s in (1, -1): b.loft([((s * .001, -.1005, 1.5685), .004, .0045), ((s * .014, -.099, 1.5665), .005, .0062), ((s * .027, -.09, 1.5595), .0035, .0035), ((s * .033, -.084, 1.556), .001, .001)], Hc, 'head', hr, 7, (0, 1, 0), (0, 0, 1))
    if 'glasses' in extra:
        for s in (1, -1):
            ring = [(s * .031 + math.cos(t) * .0215, -.1045 + .006 * (math.cos(t) * s > 0) * abs(math.cos(t)), 1.623 + math.sin(t) * .0185) for t in [2 * PI * i / 16 for i in range(17)]]
            b.loft([(p, .0016, .0016, None, None, (math.cos(2 * PI * i / 16), 0, math.sin(2 * PI * i / 16)), (0, 1, 0)) for i, p in enumerate(ring)], INK, 'head', hr, 5); b.loft([((s * .052, -.099, 1.627), .0014, .002), ((s * .078, -.04, 1.627), .0014, .002), ((s * .082, .01, 1.62), .0014, .002)], INK, 'head', hr, 5, (1, 0, 0), (0, 0, 1))
        b.loft([((-.0095, -.1045, 1.626), .0014, .0014), ((.0095, -.1045, 1.626), .0014, .0014)], INK, 'head', hr, 5, (0, 1, 0), (0, 0, 1))
    # ---- outfits
    if top in ('shirt', 'polo', 'chefcoat', 'uniform'):
        cc = G(1.0) if top != 'chefcoat' else G(1); b.loft([((0, .008, 1.425), .074 * nk + .004, .068), ((0, .006, 1.462), .061 * nk + .004, .06), ((0, .006, 1.46), .056 * nk, .055)], cc, 'chest', cl, 16, cap=(0, 0))
        for i, z in enumerate((1.36, 1.28, 1.2, 1.12, 1.04)): b.ball((0 if top != 'chefcoat' else .03, -.1125 - (.012 if 1.2 < z < 1.33 else 0) * (1 + bust * 30) + (.022 if z > 1.34 else 0) - belly * (.9 if z < 1.2 else .2) - (w - 1) * .1, z), (.0055, .004, .0055), WHITE if top != 'chefcoat' else INK, TW(z), sk, 6, 3)
    if top == 'uniform':
        for s in (1, -1): b.ball((s * .075, -.104, 1.3), (.03, .012, .024), G(.8), 'chest', cl, 8, 4); b.ball((s * .15, .004, 1.412), (.035, .03, .008), lin('d8b04a'), {'chest': .6, 'arm' + ('L' if s > 0 else 'R'): .4}, metal, 8, 4)
        b.ball((.072, -.118, 1.335), (.016, .006, .02), lin('f2c744'), 'chest', metal, 6, 4)
    if 'coat' in extra:                                                    # an open doctor's coat
        def CT(i, j):
            a = -.36 * PI + (1.72 * PI) * i; a = a + PI * 0; z = 1.4 - (1.4 - .6) * j; k = 0
            for p, q in zip(tr[::-1], tr[::-1][1:]):
                if z >= q[0]: t = (p[0] - z) / (p[0] - q[0]); k = 1; rx = p[1] + (q[1] - p[1]) * t; ry = p[2] + (q[2] - p[2]) * t; break
            if not k or z < .95: rx, ry = .165 + (.95 - z) * .12, .12 + (.95 - z) * .16
            return (math.cos(a) * (rx + .013), .004 + math.sin(a) * (ry + .014), z)
        b.grid(CT, 28, 10, G(1), lambda p: TW(p.z) if p.z > .92 else {'hips': .6, 'legL': .4 * max(0, min(1, .5 + p.x * 5)), 'legR': .4 * (1 - max(0, min(1, .5 + p.x * 5)))}, cl, False)
        b.loft([((0, 0, z), .137, .1135 + (.01 if z > 1.2 else 0)) for z in (1.02, 1.12, 1.2, 1.3, 1.36)], lin('38a3c9'), 'chest', sk, 14, pw=.88)
        for s in (1, -1): b.loft([((s * .052, .01, 1.45), .004, .005), ((s * .062, -.075, 1.4), .004, .005), ((s * .05, -.127, 1.32), .004, .005), ((s * .02 + .01, -.137, 1.22 if s > 0 else 1.25), .004, .005)], INK, 'chest', sk, 6)
        b.ball((.03, -.139, 1.215), (.016, .007, .016), lin('c7ccd4'), 'chest', metal, 8, 4)
    if 'cape' in extra:
        cc = lin('c81e1e') if style != 'king' else lin('7a1020')
        def CP(i, j): a = PI * (.02 + .96 * i); z = 1.42 - 1.14 * j; r = .13 + .16 * j ** .8; return (math.cos(a) * r * (1 + .05 * math.cos(a * 12) * j), .03 + math.sin(a) * (.09 + .15 * j) * (1 + .06 * math.cos(a * 12) * j), z)
        b.grid(CP, 24, 8, cc, lambda p: {'chest': 1} if p.z > 1.2 else {'chest': .45, 'spine': .2, 'hips': .35} if p.z > .8 else {'hips': 1}, sk, False, lambda p, c: mul(c, .72 + .4 * abs(math.cos(math.atan2(p.y, p.x) * 6))))
        if style == 'king': b.loft([((0, .012, 1.385), .165, .112), ((0, .01, 1.42), .15, .1), ((0, .008, 1.455), .085, .078)], WHITE, 'chest', sk, 18)
    if 'emblem' in extra: b.loft([((0, -.128, 1.355), .042, .004), ((0, -.133, 1.33), .056, .004), ((0, -.135, 1.29), .034, .004), ((0, -.13, 1.25), .003, .003)], lin('f7c325'), 'chest', sk, 10, pw=.6); b.loft([((0, .004, .925), .163, .12), ((0, .004, .975), .16, .118)], lin('f7c325'), 'hips', sk, 18, pw=.88)
    if 'mask' in extra:
        def MK(i, j): a = -PI * (.06 + .88 * i); z = 1.648 - .044 * j + .006 * math.cos(abs(i - .5) * 9); p = HP(a, z, .0035); return p
        b.grid(MK, 22, 4, lin('c81e1e') if style != 'beanie' else INK, 'head', hr, False)
        for s in (1, -1): b.ball((s * .031, -.0965, 1.624), (.0165, .006, .0115), lin('fbfbf8'), E, sk, 12, 5); b.ball((s * .0305, -.1025, 1.624), (.0062, .0022, .0068), INK, E, hr, 8, 4)
    if style == 'beanie': shell(lambda a: 1.655, .014, .001, col=lin('23262e')); b.loft([((0, 0, z), 1, 1) for z in (1.652, 1.672)], INK, 'head', hr, 22, cap=(0, 0)); [b.v.__setitem__(len(b.v) - 44 + r * 22 + i, tuple(HP(2 * PI * i / 22, z, .019))) for r, z in enumerate((1.652, 1.672)) for i in range(22)]
    if style == 'cap':
        shell(man_line, .008, .002); cc = lin('16213f'); b.loft([((0, .004, 1.692), .088, .11), ((0, .004, 1.72), .09, .112)], INK, 'head', hr, 20); b.loft([((0, .004, 1.72), .091, .113), ((0, -.004, 1.748), .116, .136), ((0, 0, 1.762), .112, .13), ((0, .004, 1.774), .06, .07)], cc, 'head', hr, 20)
        b.grid(lambda i, j: (math.cos(-PI * (.12 + .76 * i)) * (.086 + .012 * j), math.sin(-PI * (.12 + .76 * i)) * (.106 + .05 * j), 1.698 - .02 * j), 12, 2, INK, 'head', hr, False); b.ball((0, -.128, 1.742), (.016, .008, .018), lin('f2c744'), 'head', metal, 6, 4)
    if style == 'turban':
        shell(man_line, .006)
        for i in range(4): t = i / 3; b.loft([((math.cos(a) * (.088 - .012 * t), .006 + math.sin(a) * (.106 - .016 * t), 1.69 + .024 * i + .012 * math.sin(a + i * 1.7)), .017, .0165, None, None, (math.cos(a), math.sin(a), 0), (0, 0, 1)) for a in [2 * PI * q / 18 for q in range(19)]], mul(WHITE, .93 + .03 * (i % 2)), 'head', sk, 7)
        b.ball((0, .006, 1.69), (.088, .106, .095), mul(WHITE, .86), 'head', sk, 16, 6, bottom=0)
    if style == 'chefhat': shell(man_line, .008, .002); b.loft([((0, .002, 1.688), .087, .108), ((0, .002, 1.755), .088, .108), ((0, 0, 1.768), .118, .135), ((0, 0, 1.81), .137, .15), ((0, .004, 1.852), .112, .122), ((0, .006, 1.868), .05, .055)], WHITE, 'head', sk, 20, shade=lambda p, c: mul(c, .86 + .14 * abs(math.cos(math.atan2(p.y, p.x) * 8))))
    if 'apron' in extra: b.grid(lambda i, j: (lambda a, z: (math.cos(a) * (.163 * w + .008), .004 + math.sin(a) * (.12 * w + .012 + belly + max(0, .95 - z) * .12), z))(-PI * (.12 + .76 * i), 1.0 - .42 * j), 14, 5, lin('dfe3ea'), lambda p: {'hips': .7, 'legL': .15, 'legR': .15} if p.z < .9 else 'hips', sk, False); b.loft([((0, .004, 1.47), .068, .068), ((0, 0, 1.44), .098, .09), ((0, -.01, 1.405), .118, .108), ((0, -.03, 1.36), .05, .096)], lin('d03a3a'), 'chest', sk, 16)
    if 'crown' in extra or 'tiara' in extra:
        gz, gr = (1.7, .088) if 'crown' in extra else (1.725, .068); hh = .062 if 'crown' in extra else .034; fr = 'tiara' in extra; n = 40
        def CR(i, j): a = 2 * PI * i if not fr else -PI * i; z = gz + (hh * (.45 + .55 * abs(math.cos(a * (4 if not fr else 5))) ** 1.5)) * j; r = gr + .012 * j; return (math.cos(a) * r, .004 + math.sin(a) * r * 1.22, z)
        b.grid(CR, n, 2, lin('ffc93a'), 'head', metal, not fr)
        for i in range(8 if not fr else 3): a = 2 * PI * i / 8 if not fr else -PI * (.3 + .2 * i); b.ball((math.cos(a) * (gr + .006), .004 + math.sin(a) * (gr + .006) * 1.22, gz + .018), .008, lin(('d3202c', '2b6fe0')[i % 2]), 'head', hr, 7, 5)
    if style == 'helmet':                                                   # knight
        st = lin('c3cad6'); b.loft([((0, .006, 1.5), .092, .108), ((0, .004, 1.56), .093, .112), ((0, .004, 1.6), .095, .114)], st, 'head', metal, 20, cap=(0, 0)); b.loft([((0, .004, 1.648), .096, .115), ((0, .004, 1.69), .093, .112), ((0, .006, 1.735), .072, .088), ((0, .008, 1.768), .035, .042), ((0, .01, 1.778), .004, .004)], st, 'head', metal, 20, cap=(0, 1))
        b.loft([((0, .004, 1.4), .12, .1), ((0, .004, 1.45), .078, .078), ((0, .006, 1.53), .07, .08)], st, 'chest', metal, 16)
        b.grid(lambda i, j: (math.cos(.12 * PI + .76 * PI * i) * .0955, .004 + math.sin(.12 * PI + .76 * PI * i) * .1145, 1.6 + .05 * j), 12, 1, st, 'head', metal, False); b.loft([((0, -.112, 1.655), .007, .006), ((0, -.119, 1.59), .006, .005)], st, 'head', metal, 6)
        b.loft([((0, .02, 1.775), .01, .016), ((0, .05, 1.835), .013, .034), ((0, .11, 1.845), .013, .038), ((0, .16, 1.79), .01, .026), ((0, .175, 1.73), .003, .006)], lin('c8202c'), 'head', hr, 8, (1, 0, 0), (0, 0, 1))
    if 'armor' in extra:
        st = lin('b9c1cf'); b.loft([((0, .002, z), rx + .012, ry + .014, None, TW(z)) for z, rx, ry in ((1.02, .15, .105), (1.1, .145, .102), (1.2, .158, .112), (1.3, .175, .118), (1.375, .16, .1), (1.43, .08, .07))], st, 'chest', metal, 18, pw=.88)
        for s, n in ((1, 'L'), (-1, 'R')):
            b.ball((s * (sh + .012), .004, 1.375), (.075, .078, .062), st, {'arm' + n: .8, 'chest': .2}, metal, 12, 6, bottom=-.35); b.loft([((s * (sh + .04), .008, 1.07), .051, .053), ((s * (sh + .048), -.006, .91), .044, .046)], st, 'fore' + n, metal, 12); b.ball((s * hip, -.045, .49), (.05, .035, .055), st, {'leg' + n: .5, 'shin' + n: .5}, metal, 10, 6); b.loft([((s * hip, -.002, .44), .062, .066), ((s * hip, .006, .3), .061, .067), ((s * hip, .01, .11), .056, .06)], st, 'shin' + n, metal, 12)
        b.loft([((0, .002, .98), .172, .128), ((0, .002, .86), .185, .14)], lin('7a1720'), 'hips', sk, 18, pw=.88)
    if style == 'fire':
        rd = lin('c81e1e'); shell(man_line, .008); b.ball((0, .004, 1.69), (.1, .118, .105), rd, 'head', hr, 20, 8, bottom=0); b.loft([((0, .02, 1.684), .128, .165), ((0, .02, 1.694), .128, .165), ((0, .008, 1.704), .1, .12)], rd, 'head', hr, 20); b.loft([((0, .01, z), .012, y) for z, y in ((1.775, .1), (1.803, .06), (1.808, .03))], rd, 'head', hr, 10); b.ball((0, -.116, 1.735), (.024, .01, .03), lin('f2c744'), 'head', metal, 7, 5)
    if 'stripes' in extra:
        for z, r1, r2 in ((1.0, .1545, .1135), (1.2, .163, .1145)): b.loft([((0, .004, z), r1 * w, r2 * w), ((0, .004, z + .035), (r1 + .002) * w, (r2 + .003) * w)], lin('f5e663'), TW(z), sk, 18, pw=.88)
        for s, n in ((1, 'L'), (-1, 'R')): b.loft([((s * (sh + .042), .003, 1.02), .044, .046), ((s * (sh + .045), 0, .985), .043, .045)], lin('f5e663'), 'fore' + n, sk, 12); b.loft([((s * hip, .011, .27), .056 * w, .06 * w), ((s * hip, .012, .235), .054 * w, .058 * w)], lin('f5e663'), 'shin' + n, sk, 12)
    if 'prison' in extra:
        for i in range(5): z = .99 + i * .075; k = [q for q in tr if q[0] <= z + .03][-1]; b.loft([((0, .004, z), k[1] + .0045, k[2] + .005), ((0, .004, z + .032), k[1] + .0045, k[2] + .005)], lin('e9ebef'), TW(z), sk, 18, pw=.88)
        for s, n in ((1, 'L'), (-1, 'R')):
            for z, r, bn in ((1.27, .056, 'arm'), (1.19, .053, 'arm'), (1.03, .047, 'fore'), (.95, .042, 'fore')): b.loft([((s * (sh + .02 + (1.27 - z) * .09), .008 - (1.27 - z) * .03, z), r, r + .003), ((s * (sh + .023 + (1.27 - z) * .09), .008 - (1.27 - z) * .03, z - .03), r - .001, r + .002)], lin('e9ebef'), bn + n, sk, 12)
    if style == 'astro':
        wh = lin('eef1f5'); b.ball((0, .012, 1.625), (.145, .15, .15), wh, 'head', sk, 22, 12)
        # the visor: a gold window on the front
        b.ball((0, -.03, 1.63), (.112, .125, .092), lin('f0b23a'), 'head', b.mat('visor', (1, 1, 1), .12, .9), 18, 8); b.loft([((math.cos(a) * .108, -.108 - .02 * math.cos(a) ** 2 * -1.2, 1.63 + math.sin(a) * .089), .01, .012, None, None, (math.cos(a), 0, math.sin(a)), (0, 1, 0)) for a in [2 * PI * q / 24 for q in range(25)]], lin('9aa3b2'), 'head', sk, 6)
        b.loft([((0, .01, 1.4), .13, .115), ((0, .01, 1.46), .12, .112), ((0, .012, 1.53), .1, .1)], lin('9aa3b2'), 'chest', sk, 18); b.loft([((0, .17, .98), .12, .05), ((0, .18, 1.02), .14, .07), ((0, .18, 1.38), .14, .07), ((0, .17, 1.42), .11, .05)], wh, 'chest', sk, 12, pw=.45); b.loft([((0, -.135, 1.13), .07, .022), ((0, -.142, 1.24), .07, .022)], lin('cdd4de'), 'chest', sk, 10, pw=.45)
        for i, q in enumerate(('d3202c', '2b6fe0', '1f9d4d')): b.ball((-.04 + i * .04, -.166, 1.19), .01, lin(q), 'chest', sk, 7, 4)
    if 'scarf' in extra: b.loft([((0, .008, 1.4), .1, .09), ((0, .004, 1.43), .098, .092), ((0, .004, 1.46), .075, .075)], lin('e05a8a'), 'chest', sk, 16)
    if 'cardigan' in extra:
        for s in (1, -1): b.loft([((s * .05, -.105 - bust * .3, z), .034, .016) for z in (1.0, 1.1, 1.2)] + [((s * .056, -.118, 1.3), .034, .016), ((s * .066, -.086, 1.39), .028, .018)], G(.82), 'chest', cl, 8)
    # children: scale the head around the neck
    if head != 1:
        for i in range(len(b.v)):
            t = b.w[i].get('head', 0) + b.w[i].get('eyes', 0) + b.w[i].get('mouth', 0)
            if t > 0: p = b.v[i]; k = 1 + (head - 1) * t; b.v[i] = (p[0] * k, p[1] * k, 1.5 + (p[2] - 1.5) * k)
        for n in ('eyes', 'mouth'): p, par = b.bones[n]; b.bones[n] = (V((p.x, p.y * head, 1.5 + (p.z - 1.5) * head)), par)
    b.save('p_' + name, H)
CAST = dict(
    man=dict(style='short', cloth='2f6fd6', legs='3a4256', extra=('mustache',)), woman=dict(f=True, skin='dc9f73', hair='3d1f10', cloth='c92f74', legs='26304a', style='long', top='tee', shoes='7a1c3e', extra=()),
    boy=dict(H=.74, head=1.3, hair='5b3a1e', cloth='f0951c', legs='2f5ea8', style='boy', top='tee', bottom='shorts', sleeves='short', shoes='e23b3b', extra=('clean',)), girl=dict(H=.72, head=1.3, f=True, hair='1f1410', cloth='ec4c98', style='pig', top='tee', bottom='skirt', sleeves='short', shoes='f3f4f6'),
    grandpa=dict(H=.97, skin='d99e73', hair='e3e4e6', cloth='7b8a6b', legs='5b5148', style='bald', fat=1.08, old=True, extra=('fullbeard', 'glasses')), grandma=dict(H=.93, f=True, fat=1.1, skin='d99e73', hair='d5d7db', cloth='7650b8', style='granny', bottom='skirt', top='tee', old=True, extra=('glasses',)),
    police=dict(cloth='27407f', legs='18233f', shoes='101216', style='cap', top='uniform', H=1.02, extra=('badge',)), doctor=dict(skin='b97a4b', hair='17100c', cloth='f4f6f8', legs='33607a', shoes='e9ebee', style='curly', top='tee', extra=('coat', 'badge')),
    teacher=dict(f=True, hair='6b3410', cloth='12756b', legs='2b2b33', style='bun', top='shirt', extra=('glasses',)), farmer=dict(skin='a9693f', hair='1c120c', cloth='78b4dc', style='turban', bottom='robe', top='tee', shoes='6b4423', extra=('mustache',)),
    thief=dict(cloth='22252d', legs='22252d', shoes='15161a', style='beanie', top='tee', extra=('mask', 'prison', 'angry')), chef=dict(fat=1.2, cloth='f4f4f2', legs='4b5563', shoes='23262e', style='chefhat', top='chefcoat', extra=('mustache', 'apron')),
    king=dict(H=1.03, hair='5a3418', cloth='8b1a2a', legs='f0e6d0', shoes='6b3d12', style='king', fat=1.1, top='tee', extra=('fullbeard', 'crown', 'cape')), princess=dict(f=True, skin='f0c4a0', hair='c9812a', cloth='9a5bd8', style='princess', top='gown', bottom='skirt', extra=('tiara',)),
    knight=dict(H=1.04, cloth='59606e', legs='59606e', shoes='7b8494', style='helmet', top='tee', extra=('armor',)), fireman=dict(H=1.03, cloth='b98a3c', legs='b98a3c', shoes='1a1a1c', style='fire', top='tee', fat=1.08, extra=('stripes', 'badge')),
    astronaut=dict(H=1.03, cloth='eef1f5', legs='e4e8ee', shoes='9aa3b2', style='astro', fat=1.22, top='tee', extra=('gloves',)), hero=dict(H=1.06, hair='14161c', cloth='1f55d0', legs='1f55d0', shoes='c81e1e', style='cape', top='tee', extra=('cape', 'emblem', 'mask', 'clean')))
for k in (sys.argv[1:] or CAST): person(k, **CAST[k])
