# 9 December: move the hidden test site (next/) onto the live site, then delete next/.
# Only files that next/ changed since next/BASE are applied; when the live copy also changed since BASE,
# the two are 3-way merged (git merge-file) so other work on the live site is kept. On a real conflict
# next/ wins and the file is listed in the log.
# Usage: python -I tools/next/promote.py <repo> [--force]   (without --force it does nothing before the launch time)
import datetime, os, re, shutil, subprocess, sys, tempfile

root = os.path.abspath(sys.argv[1])
nxt = os.path.join(root, 'next')
LAUNCH = datetime.datetime(2026, 12, 7, 22, 0, tzinfo=datetime.timezone.utc)   # 2026-12-08 00:00 Cairo: the update is put in place a full day early
# (phones download it), but the pages stay locked behind a countdown until 2026-12-09 00:00 Cairo (DEC9-LOCK in index.html)
if '--force' not in sys.argv and datetime.datetime.now(datetime.timezone.utc) < LAUNCH:
    sys.exit('not yet')
if not os.path.isdir(nxt):
    sys.exit('next/ already promoted')

GATE = re.compile(rb'<!--NEXT-GATE-->.*?<!--/NEXT-GATE-->', re.S)
SWITCH = re.compile(rb'<!--DEC9-SWITCH-->.*?<!--/DEC9-SWITCH-->\r?\n?', re.S)
base = open(os.path.join(nxt, 'BASE')).read().strip()

def at_base(rel):
    r = subprocess.run(['git', '-C', root, 'show', base + ':' + rel], capture_output=True)
    return r.stdout if r.returncode == 0 else None

applied, merged, conflicts = [], [], []
for dp, dirs, files in os.walk(nxt):
    dirs[:] = [d for d in dirs if d not in ('.git', '.github')]
    for f in files:
        src = os.path.join(dp, f)
        rel = os.path.relpath(src, nxt).replace(os.sep, '/')
        if rel in ('BASE', 'gate.js', 'robots.txt', '.nojekyll'):
            continue
        new = GATE.sub(b'', open(src, 'rb').read())
        old = at_base(rel)
        if new == old:
            continue
        dst = os.path.join(root, rel)
        cur = open(dst, 'rb').read() if os.path.exists(dst) else None
        out = new
        if cur is not None and old is not None and cur != old and cur != new:
            with tempfile.TemporaryDirectory() as t:
                paths = []
                for name, data in (('cur', cur), ('old', old), ('new', new)):
                    p = os.path.join(t, name); open(p, 'wb').write(data); paths.append(p)
                r = subprocess.run(['git', 'merge-file', '-p'] + paths, capture_output=True)
            if r.returncode == 0:
                out = r.stdout; merged.append(rel)
            else:
                conflicts.append(rel)
        os.makedirs(os.path.dirname(dst) or root, exist_ok=True)
        open(dst, 'wb').write(out)
        applied.append(rel)

for dp, _, files in os.walk(root):
    if '.git' in dp.split(os.sep) or dp.startswith(nxt):
        continue
    for f in files:
        if f.endswith('.html'):
            p = os.path.join(dp, f); b = open(p, 'rb').read(); s = SWITCH.sub(b'', b)
            if s != b:
                open(p, 'wb').write(s)

shutil.rmtree(nxt)
print('applied', len(applied), 'merged', len(merged), 'conflicts (next/ won)', len(conflicts))
for c in conflicts:
    print('  conflict:', c)
