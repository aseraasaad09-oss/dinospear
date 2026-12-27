#!/usr/bin/env python3
"""Builds games/horror/snd/*.mp3 from real recordings.
Every source is a CC0 (public domain) clip of FSD50K / freesound.org; the number is its freesound id.
usage: make_sounds.py <folder with id.wav files, missing ones are downloaded> [name ...]"""
import sys, os, json, subprocess, urllib.request, numpy as np
SR = 44100; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../games/horror/snd'); RAW = sys.argv[1]
SRC = 'https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/%s/%s.wav'
def clip(i):
    p = f'{RAW}/{i}.wav'
    if not os.path.exists(p):
        for s in ('dev', 'eval'):
            try: urllib.request.urlretrieve(SRC % (s, i), p); break
            except Exception: pass
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
def env(x, n=441): return np.sqrt(np.convolve(x * x, np.ones(n) / n, 'same') + 1e-12)
def band(x, lo=0, hi=0):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones(len(f))
    if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 6)
    if hi: g *= 1 / np.sqrt(1 + (f / hi) ** 6)
    return np.fft.irfft(X * g, len(x))
def part(i, at=0, gain=1, rate=1, start=None, dur=None, rev=False, lo=0, hi=0, fin=0.003, fout=0.15):
    """start: seconds, 'hit' = just before the loudest attack, None = first sound"""
    x = clip(i); e = env(x); pk = e.max(); s = int(start * SR) if isinstance(start, (int, float)) else None
    if s is None:
        a = int(np.argmax(e > pk * (0.6 if start == 'hit' else 0.06))); s = max(0, a - int(0.012 * SR))
    x = x[s:s + int((dur or 9) * SR * rate)]; x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
    if rev: x = x[::-1]
    if lo or hi: x = band(x, lo, hi)
    x = x / (env(x, 2205).max() + 1e-9) * 0.3 * gain; a, b = max(1, int(fin * SR)), max(1, min(len(x), int(fout * SR))); x[:a] *= np.linspace(0, 1, len(x[:a])); x[-b:] *= np.linspace(1, 0, b); return int(at * SR), x
def mix(ps, length, rev=0, drive=1, tail=0.25, peak=0.95):
    y = np.zeros(int(length * SR))
    for a, x in ps: n = min(len(x), len(y) - a); y[a:a + n] += x[:n] if n > 0 else 0
    if rev:
        r = np.random.default_rng(5); n = int(1.6 * SR); ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * 4.2); ir = band(ir, 150, 5200); ir /= np.sqrt((ir ** 2).sum()); N = len(y) + n; w = np.fft.irfft(np.fft.rfft(y, N) * np.fft.rfft(ir, N), N)[:len(y)]; y = y + w * rev
    y = np.tanh(y / (np.abs(y).max() + 1e-9) * 1.4 * drive); t = int(tail * SR); y[-t:] *= np.linspace(1, 0, t) ** 1.5; return y / (np.abs(y).max() + 1e-9) * peak
P = part
R = {
 # the moment you are caught: a different body of sound for each monster. All of them hit in the first 50 ms
 'scare_slk1': lambda: mix([P(340940, 0, 1.2, 0.9, 'hit'), P(278138, 0, 1, 1.35, 'hit'), P(430977, 0, 1.3, 1, 'hit', hi=900), P(10347, 0.5, 0.8, 1.2)], 2.3, 0.25, 1.8),
 'scare_slk2': lambda: mix([P(233558, 0, 1.2, 0.72, 'hit'), P(10360, 0, 0.9, 0.8, 'hit'), P(434425, 0, 1.4, 1, 'hit', hi=800), P(278138, 0.35, 1, 0.8, 'hit')], 2.2, 0.3, 1.8),
 'scare_crawler1': lambda: mix([P(53759, 0, 1.4, 1.45, 'hit'), P(276577, 0.05, 0.9, 1.1, 'hit'), P(272353, 0.02, 1, 0.8, 'hit'), P(144159, 0, 1, 1, 'hit'), P(244736, 0.42, 0.9, 0.9), P(144159, 0.8, 0.9, 0.85, 'hit'), P(434424, 0, 1, 1, 'hit', hi=500)], 2.1, 0.1, 1.7),
 'scare_crawler2': lambda: mix([P(320345, 0, 1.3, 1.15, 'hit'), P(272353, 0, 1.1, 0.7, 'hit'), P(403644, 0, 1.1, 0.9), P(403644, 0.3, 1, 1.1), P(403644, 0.52, 1, 0.8), P(147584, 0, 1.1, 1.3, 'hit')], 2.0, 0.1, 1.7),
 'scare_guest1': lambda: mix([P(178313, 0, 1.3, 0.68, 'hit'), P(410343, 0, 1.1, 0.85, 'hit'), P(406197, 0, 1.3, 0.85, 'hit')], 2.3, 0.3, 1.7),
 'scare_guest2': lambda: mix([P(175385, 0, 1.2, 0.6, 'hit'), P(20208, 0, 1.1, 0.8, 'hit'), P(209772, 0, 1.4, 0.8, 'hit')], 2.2, 0.3, 1.7),
 'scare_wax1': lambda: mix([P(378568, 0, 1.4, 0.9, 'hit'), P(104028, 0.03, 1.2, 1.12, 'hit'), P(321139, 0.55, 0.8, 1.1, 'hit'), P(434430, 0, 0.9, 1, 'hit', hi=600)], 2.2, 0.25, 1.5),
 'scare_wax2': lambda: mix([P(10339, 0, 1.3, 0.9, 'hit'), P(118198, 0, 1.3, 0.8, 'hit'), P(104031, 0.05, 1, 1.25, 'hit'), P(255111, 0, 1, 1.5, 'hit')], 2.2, 0.3, 1.5),
 'scare_nurse1': lambda: mix([P(343878, 0, 1.2, 1.0), P(104032, 0.24, 1.3, 0.92, 'hit'), P(164247, 0.24, 1.1, 0.8, 'hit'), P(177959, 0.25, 1, 1, 'hit'), P(434424, 0.24, 1, 1, 'hit', hi=600)], 2.4, 0.4, 1.7),
 'scare_nurse2': lambda: mix([P(169811, 0, 1.3, 0.8, 'hit'), P(386129, 0, 1, 0.8, 'hit'), P(231659, 0.3, 1, 1.1, 'hit'), P(149966, 0, 1, 1, 'hit')], 2.2, 0.45, 1.7),
 'scare_naddaha1': lambda: mix([P(402861, 0, 1.3, 0.95, 'hit'), P(316744, 0, 1.1, 0.8, 'hit'), P(132828, 0.05, 1.2, 1, 'hit'), P(147584, 0, 1, 1, 'hit')], 2.4, 0.6, 1.6),
 'scare_naddaha2': lambda: mix([P(377737, 0, 1.4, 1.35, 'hit'), P(152716, 0, 1.2, 1.4, 'hit'), P(316744, 0.1, 1.2, 0.6, 'hit'), P(255111, 0, 1, 1.3, 'hit')], 2.4, 0.7, 1.6),
 # it has just seen you
 'spot_slk': lambda: mix([P(10360, 0, 1.2, 1.1, 'hit'), P(202778, 0.1, 0.6, 0.6, 'hit'), P(255111, 0, 1, 1.4, 'hit')], 1.9, 0.5),
 'spot_crawler': lambda: mix([P(269111, 0, 1.2, 1.1, 'hit'), P(401713, 0.05, 1, 1.2, 'hit'), P(249811, 0, 0.7, 1.1, 'hit')], 1.6, 0.25),
 'spot_guest': lambda: mix([P(53760, 0, 1.3, 0.8, 'hit'), P(232761, 0, 0.9, 0.7, 'hit', hi=1500)], 2.0, 0.5),
 'spot_wax': lambda: mix([P(10344, 0, 1.2, 1.2, 'hit'), P(233606, 0, 0.4, 0.6, 'hit')], 1.7, 0.5),
 'spot_nurse': lambda: mix([P(211872, 0, 1.2, 0.85, 'hit'), P(161657, 0, 0.8, 0.7, 'hit')], 2.0, 0.6),
 'spot_naddaha': lambda: mix([P(152716, 0, 1.2, 0.85, 'hit'), P(377737, 0, 0.7, 1.1, 'hit')], 2.3, 1.1),
 # nerves
 'sting1': lambda: mix([P(10339, 0, 1.1, 1), P(255111, 0, 1, 1, 'hit')], 2.6, 0.5), 'sting2': lambda: mix([P(172407, 0, 1.2, 1.2, 'hit'), P(147584, 0, 1, 1, 'hit')], 2.8, 0.6), 'sting3': lambda: mix([P(10343, 0, 1, 0.8, 'hit'), P(380444, 0, 0.9, 0.8, 'hit')], 2.4, 0.4), 'sting4': lambda: mix([P(10362, 0, 1, 0.55, 'hit'), P(434430, 0, 0.8, 0.7, 'hit')], 2.6, 0.7),
 # what each of them sounds like when it is only near
 'idle_slk1': lambda: mix([P(172407, 0, 1, 0.9, dur=3)], 3, 0.4), 'idle_slk2': lambda: mix([P(323559, 0, 1, 0.7, dur=3)], 3, 0.4), 'idle_slk3': lambda: mix([P(399453, 0, 1, 0.8, dur=2.6)], 2.6, 0.5),
 'idle_crawler1': lambda: mix([P(53265, 0, 1, 0.8, dur=2.6)], 2.6, 0.2), 'idle_crawler2': lambda: mix([P(154642, 0, 1, 0.8), P(145361, 1.1, 0.7, 0.9)], 2, 0.2), 'idle_crawler3': lambda: mix([P(275388, 0, 1, 0.8, dur=2.8)], 2.8, 0.2),
 'idle_guest1': lambda: mix([P(231659, 0, 1, 0.85, 1.5, 3, fin=0.3)], 3, 0.2), 'idle_guest2': lambda: mix([P(264042, 0, 1, 0.85, dur=3.4)], 3.4, 0.2), 'idle_guest3': lambda: mix([P(345731, 0, 1, 0.8)], 2.4, 0.4),
 'idle_nurse1': lambda: mix([P(232816, 0, 1, 0.85, 1, 3.4)], 3.4, 0.4), 'idle_nurse2': lambda: mix([P(202606, 0, 1, 1.2, dur=3)], 3, 0.4), 'idle_nurse3': lambda: mix([P(193812, 0, 1, 0.8, 2, 3)], 3, 0.6),
 'idle_naddaha1': lambda: mix([P(152720, 0, 1, 0.8, dur=3.4)], 3.4, 1), 'idle_naddaha2': lambda: mix([P(22329, 0, 1, 0.9, dur=3.2)], 3.4, 1), 'idle_naddaha3': lambda: mix([P(152717, 0, 1, 0.7)], 3.4, 1),
 'whisper1': lambda: mix([P(143902, 0, 1, 1, 2, 2.6)], 2.8, 0.12), 'whisper2': lambda: mix([P(234044, 0, 1, 0.9, dur=2.4)], 2.6, 0.15), 'whisper3': lambda: mix([P(22329, 0, 1, 1.05, 2, 2.4), P(143902, 0.2, 0.9, 0.9, 7, 2)], 2.7, 0.12),
 'giggle1': lambda: mix([P(203230, 0, 1, 1)], 2, 0.8), 'giggle2': lambda: mix([P(370166, 0, 1, 1.15, dur=2)], 2.4, 0.8), 'breath1': lambda: mix([P(345464, 0, 1, 1.1, dur=2)], 2, 0),
 # the building
 'door1': lambda: mix([P(323556, 0, 1, 1.3, 'hit', 1.4)], 1.6, 0.2), 'door2': lambda: mix([P(104096, 0, 1, 1.1, dur=1.5)], 1.6, 0.2), 'door3': lambda: mix([P(214872, 0, 1, 1.1, 'hit', 1.4)], 1.6, 0.2),
 'glass1': lambda: mix([P(321139, 0, 1, 1, 'hit', 1.4)], 1.4, 0.1), 'glass2': lambda: mix([P(233606, 0, 1, 1, 'hit', 1.3)], 1.3, 0.1), 'glass3': lambda: mix([P(233607, 0, 1, 1, 'hit')], 1, 0.1),
 'splash1': lambda: mix([P(166969, 0, 1, 1, 'hit', 0.6)], 0.6), 'splash2': lambda: mix([P(166970, 0, 1, 1, 'hit', 0.6)], 0.6), 'splash3': lambda: mix([P(166976, 0, 1, 0.9, 'hit', 0.6)], 0.6),
 'far_slam1': lambda: mix([P(406197, 0, 1, 0.9, 'hit')], 2.6, 0.9), 'far_slam2': lambda: mix([P(209480, 0, 1, 0.8, 'hit')], 2.2, 0.9), 'far_knock1': lambda: mix([P(349288, 0, 1, 0.9)], 2.6, 0.7), 'far_knock2': lambda: mix([P(119833, 0, 1, 0.85)], 3, 0.7),
 'far_metal1': lambda: mix([P(164247, 0, 1, 0.7, 'hit')], 2.8, 1), 'far_metal2': lambda: mix([P(386129, 0, 1, 0.5, 'hit')], 3, 1), 'far_boom1': lambda: mix([P(147584, 0, 1, 0.8, 'hit')], 3, 0.5), 'far_creak1': lambda: mix([P(323554, 0, 1, 0.8, 1, 3)], 3.2, 0.7), 'far_creak2': lambda: mix([P(73622, 0, 1, 0.8, dur=2.6)], 3, 0.7), 'far_drip1': lambda: mix([P(166951, 0, 1, 0.8, 'hit', 0.8)], 1.8, 1), 'far_drip2': lambda: mix([P(166950, 0, 1, 0.9, 'hit', 0.8)], 1.8, 1), 'far_scream1': lambda: mix([P(104031, 0, 1, 0.85, 'hit', hi=1600)], 3, 2),
 # the director (fear.js): sudden faces. Short, dense, never the same body of sound
 'jolt1': lambda: mix([P(406088, 0, 1.3, 1.1, 'hit'), P(434424, 0, 1.4, 1, 'hit', hi=700), P(278138, 0, 0.9, 1.3, 'hit')], 1.5, 0.12, 2.6),
 'jolt2': lambda: mix([P(222584, 0, 1.4, 0.85, 'hit'), P(315935, 0, 1.3, 0.8, 'hit'), P(255111, 0, 1, 1.2, 'hit')], 1.6, 0.15, 2.6),
 'jolt3': lambda: mix([P(233558, 0, 1.3, 0.9, 'hit'), P(321230, 0, 1.2, 0.7, 'hit'), P(434425, 0, 1.4, 1, 'hit', hi=700)], 1.5, 0.12, 2.8),
 'jolt4': lambda: mix([P(178313, 0, 1.3, 1.25, 'hit'), P(378568, 0, 1, 0.8, 'hit'), P(149899, 0, 1.3, 0.7, 'hit')], 1.5, 0.12, 2.6),
 'jolt5': lambda: mix([P(401713, 0, 1.4, 1.2, 'hit'), P(252244, 0, 1.2, 0.62, 'hit'), P(406197, 0, 1.3, 0.8, 'hit')], 1.6, 0.18, 2.7),
 'jolt6': lambda: mix([P(340940, 0, 1.2, 1.25, 'hit'), P(48980, 0, 1.2, 0.7, 'hit'), P(147584, 0, 1.4, 1.1, 'hit')], 1.4, 0.1, 2.8),
 # the air fills up, then stops dead (they end at full strength on purpose)
 'riser1': lambda: mix([P(10343, 0, 1.2, 1, 1.6, 3.4, fin=1, fout=0.02)], 3.4, 0, 1.2, 0.02), 'riser2': lambda: mix([P(10347, 0, 1.2, 0.8, 0.6, 3, fin=1, fout=0.02), P(172407, 0, 0.5, 0.6, dur=3, fin=0.6)], 3, 0, 1.2, 0.02), 'riser3': lambda: mix([P(10339, 0, 1, 0.8, dur=2.8, rev=True, fin=0.8, fout=0.02), P(380444, 0, 0.5, 0.7, dur=2.8, fin=0.8)], 2.8, 0, 1.2, 0.02),
 # right at your ear, dry
 'ear1': lambda: mix([P(120654, 0, 1, 0.82, rev=True, fin=0.05)], 1.5), 'ear2': lambda: mix([P(120674, 0, 1, 0.8, rev=True, fin=0.05)], 2.6), 'ear3': lambda: mix([P(120672, 0, 1, 0.78, rev=True, fin=0.05)], 2), 'ear4': lambda: mix([P(277043, 0, 1, 0.9, dur=2.4)], 2.4), 'ear5': lambda: mix([P(202095, 0, 1, 0.85, 'hit', 2)], 2),
 'run1': lambda: mix([P(210866, 0, 1.2, 0.92, dur=2.6), P(210866, 0, 1, 0.6, dur=2.6, hi=260)], 2.6, 0.15, 1.3), 'thump1': lambda: mix([P(340289, 0, 1.2, 0.7, 'hit', hi=2400), P(434424, 0, 1, 1, 'hit', hi=400)], 1.4, 0.2, 1.4), 'thump2': lambda: mix([P(315935, 0, 1.2, 0.75, 'hit', hi=2600)], 1.4, 0.25, 1.4),
 'bang1': lambda: mix([P(349290, 0, 1.2, 0.8)], 2, 0.2, 1.8), 'bang2': lambda: mix([P(349292, 0, 1.2, 0.75)], 1.8, 0.2, 1.8), 'pop1': lambda: mix([P(378289, 0, 1.2, 1, 'hit', 0.9)], 1, 0.15), 'pop2': lambda: mix([P(321139, 0, 1.1, 1.4, 'hit', 0.8)], 1, 0.15),
}
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); names = sys.argv[2:] or list(R)
    for n in names:
        y = R[n](); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k' if n.startswith(('scare', 'spot', 'sting', 'jolt')) else '56k', '-map_metadata', '-1', f'{OUT}/{n}.mp3'], input=y.astype(np.float32).tobytes(), check=True)
    json.dump({'v': 1, 'files': sorted(R)}, open(f'{OUT}/list.json', 'w'))
