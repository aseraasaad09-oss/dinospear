"""DINOSPEAR scene maker — the animals (V01, V2.44): assets/models/scenes/a_*.glb.   2D drawings first: assets/img/scenes/a_*.svg
Run:  python tools/blender/scenes_animals.py [name …]
Bones: root hips body chest neck head jaw tail tail2 (trunk trunk2) · legFL shinFL … (FL FR BL BR). Front = -Y."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scenes_kit import *
def lerp(a, b, t): return a + (b - a) * t
def beast(name, L=1.5, legH=.85, chest=(.2, .27), belly=(.21, .25), rump=(.2, .26), leg=.06, foot=.055, hoof='2b211b', col='8a4f24', under=None, spots=None, neck=((0, -.62, 1.12), (0, -.95, 1.5)), nr=(.17, .1), head=.5, hr=(.085, .12), snout=(.055, .07), hdir=(0, -.75, -.66), hcol=None, muz=None, ear=('leaf', .13), mane=None, tail=('hair', .55), eye=.024, hump=0, H=1.0, paw=False, dip=0, extra=()):
    """L body length · legH shoulder height of the belly line · radii are half sizes (across, up)"""
    b = Body(); C = lin(col); U = lin(under) if under else mul(C, .82); sk = b.mat('cloth', (1, 1, 1), .78); hm = b.mat('hair', (1, 1, 1), .6)
    zc = legH + chest[1] * .72; y0, y1 = L / 2, -L / 2; N0, N1 = V(neck[0]), V(neck[1]); hd = V(hdir).normalized(); up = V((0, hd.z, -hd.y)); up = up if up.z > 0 else -up
    seed = [((i * 7919) % 97 / 97, (i * 104729) % 89 / 89, (i * 31) % 17 / 17) for i in range(90)]
    def SH(p, c):
        t = max(0, min(1, (zc - .02 - p.z) / (chest[1] * .8))); c = mix(c, U, t * .85) if p.z > legH * .9 else c
        if spots == 'tiger': q = math.sin(p.y * 34 + math.sin(p.z * 14 + abs(p.x) * 9) * 1.5); c = lin('17120f') if q > .62 and p.z > legH * .5 else c
        if spots == 'giraffe': q = math.sin(p.y * 17 + math.sin(p.z * 9) * 1.2) * math.sin(p.z * 15 + math.cos(p.y * 7 + p.x * 9) * 1.1); c = lin('9a5a26') if abs(q) > .28 and p.z > legH * .45 else c
        return c
    b.bone('root', (0, 0, 0)); b.bone('body', (0, 0, zc), 'root'); b.bone('hips', (0, y0 * .55, zc), 'body'); b.bone('chest', (0, y1 * .5, zc), 'body'); b.bone('neck', N0, 'chest'); b.bone('head', N1, 'neck'); J = N1 + hd * head * .35 - up * hr[1] * .5; b.bone('jaw', J, 'head')
    def LS(p, c): return SH(V((p.x, p.y, max(p.z, zc))) if not spots else p, c) if spots else mix(c, U, .35 * max(0, min(1, (legH * .5 - p.z) / (legH * .3))))
    # body
    R = []; n = 11
    for i in range(n + 1):
        t = i / n; y = lerp(y0, y1, t); e = math.sin(PI * min(1, max(0, t)) ** 1) ** .3 if 0 < t < 1 else .12
        a = rump if t < .3 else belly if t < .62 else chest; q = (t / .3 if t < .3 else (t - .3) / .32 if t < .62 else (t - .62) / .38); nx = belly if t < .3 else chest if t < .62 else chest
        rx, rz = lerp(a[0], nx[0], q), lerp(a[1], nx[1], q); z = zc - dip * math.sin(PI * t) + (hump * math.exp(-((t - .5) / .15) ** 2) * .55)
        rz2 = rz + (hump * math.exp(-((t - .5) / .15) ** 2) * .5)
        w = {'hips': 1} if t < .3 else {'hips': .4, 'body': .6} if t < .45 else {'body': 1} if t < .55 else {'body': .5, 'chest': .5} if t < .7 else {'chest': 1}
        R.append(((0, y, z), rx * e, rz2 * e, None, w))
    b.loft(R, C, 'body', sk, 20, (1, 0, 0), (0, 0, 1), shade=SH)
    # neck
    k = 6; d = (N1 - N0).normalized(); nu = V((0, -d.z, d.y)); K = []
    for i in range(k + 1):
        t = i / k; p = N0.lerp(N1, t) + V((0, .04 * math.sin(PI * t), 0)) * (N1 - N0).length; K.append((p, lerp(nr[0], nr[1], t ** .7) * (.8 if 'thin' in extra else 1), lerp(nr[0] * 1.35, nr[1] * 1.2, t ** .7), None, {'chest': max(0, 1 - t * 3), 'neck': min(1, t * 3) * (1 - max(0, t - .7) * 3.2), 'head': max(0, t - .7) * 3.2 + .001}))
    b.loft(K, C, 'neck', sk, 16, (1, 0, 0), nu, shade=SH)
    # head, muzzle, jaw
    HC = lin(hcol) if hcol else C; MZ = lin(muz) if muz else mul(HC, .8); hh = lambda t: N1 + hd * head * t
    b.loft([(hh(-.22), .02, .02), (hh(-.18), hr[0] * .62, hr[1] * .62), (hh(-.05), hr[0] * .95, hr[1] * .95), (hh(.12), hr[0], hr[1]), (hh(.3), hr[0] * .88, hr[1] * .86), (hh(.5) + up * .0, lerp(hr[0], snout[0], .75), lerp(hr[1], snout[1], .7)), (hh(.72), snout[0] * 1.02, snout[1], mix(HC, MZ, .7)), (hh(.88), snout[0] * 1.08, snout[1], MZ), (hh(.96), snout[0] * .82, snout[1] * .78, MZ), (hh(1), snout[0] * .3, snout[1] * .3, MZ)], HC, 'head', sk, 16, (1, 0, 0), up, shade=SH if spots == 'tiger' else None)
    jl = -up * snout[1] * .72; b.loft([(hh(.35) + jl * 1.1, hr[0] * .6, .02), (hh(.6) + jl, snout[0] * .85, snout[1] * .34), (hh(.85) + jl, snout[0] * .9, snout[1] * .36), (hh(.95) + jl * .9, snout[0] * .5, snout[1] * .2)], MZ, 'jaw', sk, 12, (1, 0, 0), up)
    for s in (1, -1):
        e = hh(.24) + V((s * hr[0] * .82, 0, 0)) + up * hr[1] * .34; b.ball(e, (eye, eye, eye), (.008, .006, .005), 'head', hm, 10, 5); b.ball(e + V((s * eye * .55, 0, 0)) - V((0, eye * .55, -eye * .45)), eye * .28, (1, 1, 1), 'head', hm, 5, 3); b.ball(e + up * eye * .35 + V((-s * eye * .15, 0, 0)), (eye * 1.25, eye * 1.35, eye * 1.1), mul(HC, .75), 'head', sk, 9, 4, (1, 0, 0), hd, up, bottom=.25)
        nz = hh(.95) + V((s * snout[0] * .45, 0, 0)) + up * snout[1] * .35; b.ball(nz, (snout[0] * .16, snout[0] * .16, snout[0] * .2), (.02, .012, .01), 'head', hm, 7, 3)
        kind, el = ear; ep = hh(-.06) + up * hr[1] * .78 + V((s * hr[0] * .62, 0, 0))
        if kind == 'leaf': o = (up * .85 + V((s * .45, 0, 0)) - hd * .12).normalized(); f = hd.cross(o).normalized(); b.loft([(ep, el * .13, el * .1), (ep + o * el * .35, el * .23, el * .09), (ep + o * el * .75, el * .16, el * .06), (ep + o * el, el * .02, el * .02)], HC, 'head', sk, 9, f, o.cross(f)); b.loft([(ep + o * el * .1 + hd * el * .07, el * .07, el * .04), (ep + o * el * .4 + hd * el * .09, el * .14, el * .03), (ep + o * el * .8 + hd * el * .05, el * .06, el * .02)], mix(HC, lin('d9a08c'), .6), 'head', sk, 7, f, o.cross(f))
        if kind == 'round': b.ball(ep + V((s * hr[0] * .15, 0, 0)), (el, el * .45, el), HC, 'head', sk, 10, 6, (1, 0, 0), hd, up); b.ball(ep + V((s * hr[0] * .15, 0, 0)) + hd * el * .3, (el * .65, el * .3, el * .65), lin('3a2417'), 'head', sk, 8, 4, (1, 0, 0), hd, up)
        if kind == 'fan':
            def FN(i, j): a = -.62 * PI + 1.3 * PI * i; r = el * j * (1 + .16 * math.sin(a * 2)); return hh(-.05) + V((s * (hr[0] * .8 + r * abs(math.cos(a * .5)) * .95), .1 * j - .03 + .05 * j * j, up.z * r * math.sin(a) * .95 - r * .18))
            b.grid(FN, 14, 4, mul(C, .93), lambda p: {'head': .5, ('earL' if s > 0 else 'earR'): .5} if abs(p.x) < hr[0] * 1.2 else 'earL' if s > 0 else 'earR', sk, False, lambda p, c: mix(c, lin('c79a94'), .25)); b.bone('earL' if s > 0 else 'earR', hh(-.05) + V((s * hr[0] * .8, 0, 0)), 'head')
    # legs
    for fy, F in ((y1 * .62, 'F'), (y0 * .64, 'B')):
        for s, sd in ((1, 'L'), (-1, 'R')):
            T, S = 'leg' + F + sd, 'shin' + F + sd; x = s * (chest if F == 'F' else rump)[0] * .56; kz = legH * .5; back = F == 'B'; b.bone(T, (x, fy, zc - .02), 'chest' if F == 'F' else 'hips'); b.bone(S, (x, fy + (.05 if back else 0) * legH, kz), T); by = .1 * legH if back else 0; big = 1.5 if back else 1.15
            TP = {T: .5, ('hips' if back else 'chest'): .5}; tz = zc + leg * .6; b.loft([((x * .9, fy, tz + leg * .75), leg * .1, leg * .1, None, TP), ((x * .92, fy, tz + leg * .55), leg * .75 * big, leg * 1.0 * big, None, TP), ((x * .96, fy, tz), leg * 1.35 * big, leg * 1.75 * big, None, TP), ((x, fy, legH * .98), leg * 1.35 * big, leg * 1.75 * big, None, T), ((x, fy - by * .1, legH * .8), leg * 1.12 * big, leg * 1.4 * big, None, T), ((x, fy + by * .2, legH * .64), leg * 1.02, leg * 1.18, None, T), ((x, fy + by * .7, kz * 1.05), leg * .92, leg, None, {T: .6, S: .4}), ((x, fy + by, kz * .88), leg * .86, leg * .9, None, {T: .2, S: .8}), ((x, fy + by * .8, kz * .55), leg * .68, leg * .72, None, S), ((x, fy + by * .5, kz * .28), leg * .72, leg * .75, None, S), ((x, fy + by * .3, kz * .16), foot * 1.02, foot * 1.05, None, S)], mul(C, .95) if 'socks' not in extra else C, T, sk, 12, shade=LS)
            hy = fy + by * .3
            if paw: b.loft([((x, hy + foot * .6, kz * .08), foot * .8, foot * .45), ((x, hy, kz * .11), foot * 1.15, foot * .8), ((x, hy - foot * 1.1, kz * .09), foot * 1.2, foot * .62), ((x, hy - foot * 1.75, kz * .06), foot * .8, foot * .35)], mix(C, lin('fff4e0'), .3), S, sk, 10, (1, 0, 0), (0, 0, 1))
            else: b.loft([((x, hy, kz * .19), foot * .98, foot), ((x, hy - foot * .12, kz * .1), foot * 1.12, foot * 1.18), ((x, hy - foot * .2, .004), foot * 1.25, foot * 1.35)], lin(hoof), S, hm, 12)
    # tail
    kind, tl = tail; tp = V((0, y0 - .02, zc + rump[1] * .62)); b.bone('tail', tp, 'hips'); b.bone('tail2', tp + V((0, .1, -tl * .45)), 'tail'); MN = lin(mane) if mane else mul(C, .4)
    if kind == 'hair': b.loft([(tp, .02, .02), (tp + V((0, .07, -.03)), .03, .03), (tp + V((0, .12, -tl * .3)), .05, .045), (tp + V((0, .12, -tl * .7)), .05, .04), (tp + V((0, .1, -tl)), .012, .01)], MN, 'tail', hm, 9)
    if kind == 'tuft': b.loft([(tp, .022, .022, C, 'tail'), (tp + V((0, .09, -tl * .15)), .018, .018, C, 'tail'), (tp + V((0, .12, -tl * .5)), .014, .014, C, {'tail': .5, 'tail2': .5}), (tp + V((0, .11, -tl * .8)), .014, .014, C, 'tail2'), (tp + V((0, .11, -tl * .86)), .036, .036, MN, 'tail2'), (tp + V((0, .11, -tl)), .005, .005, MN, 'tail2')], C, 'tail', sk, 8)
    if kind == 'long': b.loft([(tp + V((0, tl * .85 * math.sin(t * 1.5), -tl * .55 * t + tl * .5 * max(0, t - .6) ** 1.5 * 2)), .032 - .01 * t, .032 - .01 * t, None, {'tail': 1 - t, 'tail2': t + .001}) for t in [i / 8 for i in range(9)]] , C, 'tail', sk, 9, (1, 0, 0), (0, .5, .8), shade=SH)
    if kind == 'ball': b.ball(tp + V((0, .03, 0)), tl, lin('fffdf8'), 'tail', sk, 10, 6)
    # manes
    if mane and 'lion' not in extra:
        for i in range(9):
            t = i / 8; p = N0.lerp(N1, .12 + .95 * t) + V((0, .04 * math.sin(PI * t), 0)) - nu * (-1) * lerp(nr[0] * 1.35, nr[1] * 1.2, t ** .7) * .9 * (1 if nu.y > 0 else -1); q = V((0, .5, .6)); b.loft([(p - q * .05, .02, .055), (p + q * .05, .024, .05), (p + q * .1, .006, .03)], MN, 'neck' if t < .8 else 'head', hm, 7, (1, 0, 0), d)
        b.loft([(hh(-.14) + up * hr[1] * .8, .03, .03), (hh(.05) + up * hr[1] * 1.12, .035, .022), (hh(.25) + up * hr[1] * 1.0, .02, .012), (hh(.32) + up * hr[1] * .8, .004, .004)], MN, 'head', hm, 8, (1, 0, 0), up)
    if 'lion' in extra:
        for rr, off, cc, m in ((1.0, .0, '7a3a14', 22), (.86, -.1, '9a4e1c', 18), (.7, -.19, 'b7682a', 16)):
            c0 = hh(-.12) - V((0, off * .5, .05)); 
            for i in range(m):
                a = 2 * PI * i / m + off * 5; o = (V((math.cos(a), 0, 0)) + up * math.sin(a)).normalized(); r0 = hr[0] * .8; ln = .24 * rr * (1.15 if math.sin(a) < 0 else .85) + .025 * math.sin(i * 5.3); tq = hd.cross(o).normalized(); b.loft([(c0 + o * r0 - hd * .02, .05, .045), (c0 + o * (r0 + ln * .45) - hd * .035, .052, .04), (c0 + o * (r0 + ln * .85) - hd * .075 - V((0, 0, .02)), .026, .022), (c0 + o * (r0 + ln) - hd * .1 - V((0, 0, .03)), .003, .003)], mul(lin(cc), .85 + .3 * ((i * 7) % 5) / 5), 'head' if rr > .8 else 'head', hm, 6, tq, hd)
        b.ball(N0.lerp(N1, .35) + V((0, -.02, -.1)), (.19, .19, .25), lin('7a3a14'), 'neck', hm, 14, 8)
    if 'cat' in extra:                                                    # nose, cheeks, whiskers
        b.ball(hh(.97) + up * snout[1] * .5, (snout[0] * .42, snout[0] * .3, snout[1] * .28), lin('4a211c'), 'head', hm, 8, 4)
        for s in (1, -1):
            b.ball(hh(.8) + V((s * snout[0] * .5, 0, 0)) - up * snout[1] * .15, (snout[0] * .62, snout[0] * .55, snout[1] * .55), lin('fff3dd'), 'head', sk, 10, 6)
            for q in (-1, 0, 1): p = hh(.86) + V((s * snout[0] * .95, 0, 0)) + up * q * .012; b.loft([(p, .0022, .0022), (p + V((s * .13, .02, .012 * q)), .0006, .0006)], (.9, .9, .88), 'head', hm, 3, (0, 1, 0), (0, 0, 1))
    if 'trunk' in extra:
        t0 = hh(.8); b.bone('trunk', t0, 'head'); b.bone('trunk2', t0 + V((0, -.12, -.6)), 'trunk'); pts = [(0, 0), (-.09, -.2), (-.13, -.45), (-.13, -.75), (-.12, -1.05), (-.16, -1.3), (-.25, -1.42), (-.32, -1.42)]
        b.loft([(t0 + V((0, y, z)), lerp(snout[0] * 1.1, .055, i / 7), lerp(snout[0] * 1.2, .055, i / 7), mul(C, .92 + .1 * (i % 2)), {'trunk': max(0, 1 - i / 3.5) + .001, 'trunk2': min(1, i / 3.5)}, None, (0, 1, 0) if i < 5 else (0, .5, .85)) for i, (y, z) in enumerate(pts)], C, 'trunk', sk, 14)
        for s in (1, -1): q = hh(.72) + V((s * snout[0] * 1.02, 0, -.06)); b.loft([(q, .045, .045), (q + V((s * .06, -.16, -.22)), .042, .042), (q + V((s * .07, -.38, -.32)), .032, .032), (q + V((s * .05, -.56, -.27)), .005, .005)], lin('f6eedd'), 'head', hm, 9, (1, 0, 0), (0, .5, .85))
    if 'horns' in extra:
        for s in (1, -1): p = hh(-.05) + up * hr[1] * .9 + V((s * hr[0] * .35, 0, 0)); b.loft([(p, .022, .022), (p + up * .13, .018, .018), (p + up * .15, .03, .03, lin('3a2417')), (p + up * .19, .02, .02, lin('3a2417'))], C, 'head', sk, 8)
    if 'saddle' in extra:
        b.loft([((0, y, zc + hump * .52 + .01 - abs(y) * .25), belly[0] * 1.06, belly[1] + hump * .5 + .015) for y in (.3, .2, 0, -.2, -.3)], lin('b3262e'), 'body', sk, 20, (1, 0, 0), (0, 0, 1), cap=(0, 0), shade=lambda p, c: lin('f0b63a') if abs(math.sin(p.z * 38)) > .86 or abs(p.y) > .27 else lin('1f6f8b') if abs(math.sin(p.z * 19 + 1)) > .93 else c)
    if 'cheeks' in extra:
        for s in (1, -1): b.ball(hh(.62) + V((s * snout[0] * .5, 0, 0)) - up * .006, (.03, .03, .024), lin('fffdf8'), 'head', sk, 9, 5)
        b.ball(hh(1.0) + up * .012, (.012, .01, .009), lin('ef7f96'), 'head', hm, 7, 4)
    b.save('a_' + name, H)
Z = dict(
    horse=dict(col='7a4220', under='5d3118', mane='1c130e', L=1.55, legH=.86, neck=((0, -.6, 1.2), (0, -1.0, 1.72)), nr=(.17, .1), head=.56, extra=('socks',)),
    donkey=dict(col='7f8189', under='d9d6cf', muz='e7e3dc', mane='34343a', L=1.3, legH=.72, chest=(.18, .24), belly=(.2, .24), rump=(.18, .23), neck=((0, -.5, 1.0), (0, -.8, 1.33)), nr=(.14, .095), head=.5, ear=('leaf', .32), tail=('tuft', .55)),
    camel=dict(col='c1935a', under='a97d48', hoof='4a3726', mane='8a6236', L=1.6, legH=1.12, chest=(.23, .3), belly=(.24, .28), rump=(.19, .25), hump=.42, leg=.062, foot=.085, neck=((0, -.7, 1.3), (0, -1.28, 2.0)), nr=(.15, .085), head=.46, hr=(.085, .11), snout=(.062, .07), hdir=(0, -.95, -.25), ear=('leaf', .09), tail=('tuft', .6), extra=('saddle',)),
    lion=dict(col='c98f45', under='e8c891', paw=True, L=1.35, legH=.62, chest=(.19, .24), belly=(.175, .2), rump=(.17, .21), leg=.07, foot=.075, neck=((0, -.5, .88), (0, -.78, 1.12)), nr=(.17, .13), head=.34, hr=(.13, .13), snout=(.07, .06), hdir=(0, -.98, -.2), ear=('round', .05), tail=('tuft', .75), mane='5c2a10', eye=.026, extra=('lion', 'cat')),
    tiger=dict(col='e0812b', under='fbf0dc', spots='tiger', paw=True, L=1.4, legH=.6, chest=(.18, .22), belly=(.17, .2), rump=(.17, .21), leg=.068, foot=.072, neck=((0, -.52, .86), (0, -.8, 1.03)), nr=(.16, .125), head=.33, hr=(.13, .125), snout=(.07, .058), hdir=(0, -.98, -.2), ear=('round', .052), tail=('long', .95), eye=.026, extra=('cat',)),
    elephant=dict(col='8b909c', under='7a7f8b', hoof='6d6f78', L=2.2, legH=1.2, chest=(.55, .68), belly=(.6, .68), rump=(.52, .64), leg=.155, foot=.19, neck=((0, -.85, 1.85), (0, -1.2, 2.12)), nr=(.42, .34), head=.75, hr=(.33, .38), snout=(.17, .19), hdir=(0, -.72, -.69), ear=('fan', .72), tail=('tuft', .9), eye=.045, extra=('trunk',)),
    giraffe=dict(col='efc067', under='f7e2b4', spots='giraffe', hoof='4a3726', mane='8a4a1e', L=1.45, legH=1.75, chest=(.23, .32), belly=(.23, .28), rump=(.2, .27), leg=.07, foot=.075, neck=((0, -.55, 2.0), (0, -1.15, 3.75)), nr=(.18, .09), head=.52, hr=(.095, .12), snout=(.06, .065), hdir=(0, -.9, -.44), ear=('leaf', .17), tail=('tuft', .95), eye=.03, muz='f3dfb8', extra=('horns',)),
    rabbit=dict(col='b89a80', under='fffaf2', paw=True, L=.34, legH=.1, chest=(.075, .08), belly=(.09, .095), rump=(.095, .1), leg=.022, foot=.022, neck=((0, -.1, .2), (0, -.17, .27)), nr=(.06, .05), head=.12, hr=(.055, .056), snout=(.032, .03), hdir=(0, -.96, -.28), ear=('leaf', .2), tail=('ball', .035), eye=.0115, extra=('cheeks',)))
for k in (sys.argv[1:] or Z): beast(k, **Z[k])
