# Build the hidden Dec-9 test site: copy the live site into next/ and lock every page behind next/gate.js.
# Run once:  python -I tools/next/make_next.py D:/Aser-Work/dinospear_git
# The base commit is written to next/BASE so the Dec 9 promotion can 3-way merge next/ back into the root.
import os, re, shutil, subprocess, sys

root = os.path.abspath(sys.argv[1])
dst = os.path.join(root, 'next')
SKIP_TOP = {'.git', '.github', 'next', 'versions', 'src_live', 'tools'}
MARK = '<!--NEXT-GATE--><script src="{p}gate.js"></script><meta name="robots" content="noindex,nofollow"><!--/NEXT-GATE-->'

if os.path.exists(dst):
    sys.exit('next/ already exists - not overwriting')
os.makedirs(dst)
for name in os.listdir(root):
    if name in SKIP_TOP:
        continue
    s, d = os.path.join(root, name), os.path.join(dst, name)
    (shutil.copytree if os.path.isdir(s) else shutil.copy2)(s, d)

n = 0
for dp, _, files in os.walk(dst):
    for f in files:
        if not f.endswith('.html'):
            continue
        path = os.path.join(dp, f)
        depth = os.path.relpath(path, dst).count(os.sep)
        tag = MARK.format(p='../' * depth)
        with open(path, encoding='utf-8', newline='') as fh:
            html = fh.read()
        new, k = re.subn(r'(<head[^>]*>)', lambda m: m.group(1) + tag, html, count=1, flags=re.I)
        if not k:
            new = tag + html
        with open(path, 'w', encoding='utf-8', newline='') as fh:
            fh.write(new)
        n += 1

base = subprocess.run(['git', '-C', root, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()
with open(os.path.join(dst, 'BASE'), 'w') as fh:
    fh.write(base + '\n')
print('copied, gated', n, 'pages, base', base)
