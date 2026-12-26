# SCENES WORDS — builds studio/scenes_words.bin: a small table "word -> meaning vector" for studio/scenes_text.js.
# The meanings come from minishlab/potion-multilingual-128M (MIT licence, https://huggingface.co/minishlab/potion-multilingual-128M):
# its Arabic whole words + English words + egyptian.tsv. Only words that are near something the maker can show are kept
# (a word that is not in the table simply means "nothing to put in the scene"), squeezed from 256 floats to 112 signed bytes a word.
# Usage: python words.py <folder with model.safetensors + tokenizer.json> <english words .json (npm an-array-of-english-words, MIT)>
import json, re, struct, sys, os
import numpy as np
from tokenizers import Tokenizer
from safetensors.numpy import load_file
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
MODEL, ENG = sys.argv[1], sys.argv[2]
DIM, NEAR1, NEAR2 = 112, .44, .60   # NEAR: how close a one-piece / many-piece word must be to be kept
tok = Tokenizer.from_file(os.path.join(MODEL, 'tokenizer.json'))
E = load_file(os.path.join(MODEL, 'model.safetensors'))['embeddings']
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
def emb(s):
    ids = tok.encode(s, add_special_tokens=False).ids
    return unit(E[ids].astype('f4').mean(0)) if ids else np.zeros(E.shape[1], 'f4')
def norm(w):   # the same rules as norm() in scenes_text.js
    w = re.sub('[\u064b-\u0652\u0640\u0670]', '', w.lower())
    return w.translate(str.maketrans('أإآٱىةؤئ', 'اااايهوي'))
STOP_AR = 'ال'
cat = json.load(open(os.path.join(ROOT, 'studio/scenes_catalog.json')))
W = {}
def put(w, v, force=False):
    if w and (force or w not in W): W[w] = v
eg = {}
for line in open(os.path.join(HERE, 'egyptian.tsv'), encoding='utf-8'):
    line = line.strip()
    if not line or line[0] == '#': continue
    ws, en = line.split('\t')
    for w in ws.split(): eg.setdefault(norm(w), en)
vocab = json.load(open(os.path.join(MODEL, 'tokenizer.json')))['model']['vocab']
eng = set(json.load(open(ENG)))
ar = sorted(((s, w[1:]) for w, s in vocab if re.fullmatch('▁[\u0621-\u064a]{2,14}', w)), reverse=True)
one = {w[1:] for w, s in vocab if re.fullmatch('▁[a-z]{2,15}', w)}
en = sorted(w for w in eng if re.fullmatch('[a-z]{2,15}', w))
for w, e in eg.items(): put(w, unit(emb(e) + .25 * emb(w)))
G = [g for k in ('models', 'places', 'times', 'weather', 'cams', 'moods', 'acts', 'colors') for g in cat[k]]
for g in G:                                  # every word the catalogue uses must be in the table
    for p in g['words']:
        for w in re.findall("[a-z\u0621-\u064a]+", norm(p)): put(w, emb(w))
PH = np.stack([emb(p) for g in G for p in g['words']] + [W[w] for w in sorted(W)]); PH = PH[np.abs(PH).sum(1) > 0]
def keep(pairs):
    pairs = list(pairs)
    for i in range(0, len(pairs), 8000):
        c = pairs[i:i + 8000]; X = np.stack([emb(w) for w, _ in c]); s = (X @ PH.T).max(1)
        for (w, lim), v, k in zip(c, X, s):
            if k >= lim: put(norm(w), v)
keep((w, NEAR1 if w in one else NEAR2) for w in en); n_en = len(W)
keep((w, NEAR1) for _, w in ar); print('english kept', n_en, 'arabic kept', len(W) - n_en)
words = sorted(W); M = np.stack([W[w] for w in words])
mu = M.mean(0) * .6; X = unit(M - mu)        # the shared direction says nothing about meaning
u, s, vt = np.linalg.svd(X[:: 1 + len(X) // 20000], full_matrices=False); P = vt[:DIM]
Y = unit(X @ P.T); q = np.clip(np.round(Y * 127 / np.abs(Y).max(axis=1, keepdims=True)), -127, 127).astype('i1')
txt = '\n'.join(words).encode()
with open(os.path.join(ROOT, 'studio/scenes_words.bin'), 'wb') as f:
    f.write(struct.pack('<4sIII', b'DSW1', len(words), DIM, len(txt))); f.write(txt); f.write(q.tobytes())
print(len(words), 'words', len(txt) + q.size >> 10, 'KB; kept', round(float((s[:DIM] ** 2).sum() / (s ** 2).sum()), 3), '| egyptian', len(eg))
