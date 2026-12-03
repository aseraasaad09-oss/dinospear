# DINOSPEAR — build every old update as a playable online copy (V01)
#
# Reads the site's git history (one commit per update: "V08: ...", "V63: ...")
# and writes, inside the site folder:
#   versions/b/<sha>.<ext>      every file, stored ONCE (shared by all versions)
#   versions/<V>/files.json     which file each path of that version is
#   versions/<V>/sw.js          tiny service worker that plays that version
#   versions/<V>/index.html     loader page (only seen before the worker starts)
#   versions/list.json          the list the "📜 All versions" page shows
#
# Run again after every new update (it only adds what is new):
#   python make_versions.py "D:/Aser-Work/dinospear_git" "D:/colud game and wibsite/New/Website/Dinospear/Code"
import json, os, re, subprocess, sys, shutil

REPO = sys.argv[1] if len(sys.argv) > 1 else 'D:/Aser-Work/dinospear_git'
SITE = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', 'Code')
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(SITE, 'versions')
SKIP = {'sw.js'}                      # each old version gets the version worker instead of its own
SKIP_DIRS = ('versions/', 'tools/', '.git')


def git(*a, raw=False):
    r = subprocess.run(['git', '-C', REPO] + list(a), capture_output=True, check=True)
    return r.stdout if raw else r.stdout.decode('utf-8', 'replace')


def commits():
    """newest commit of every update V.., plus the very first upload before V08"""
    seen, out = set(), []
    for line in git('log', '--format=%H\t%ad\t%s', '--date=short').splitlines():
        h, d, s = line.split('\t', 2)
        m = re.match(r'(?:DINOSPEAR site )?(V\d+)[a-z]?\s*[:\-]?\s*(.*)', s)
        if not m or m.group(1) in seen:
            continue
        seen.add(m.group(1))
        out.append({'v': m.group(1), 'date': d, 'commit': h, 'title': m.group(2).strip()})
    # the state just before the first numbered update = the first version people saw
    first = out[-1]
    parent = git('rev-parse', first['commit'] + '^').strip()
    d = git('log', '-1', '--format=%ad', '--date=short', parent).strip()
    n = int(first['v'][1:]) - 1
    out.append({'v': 'V%02d' % n, 'date': d, 'commit': parent, 'title': 'first upload of the site'})
    return out


def ar_notes():
    """Arabic + English notes per version from the newest changes.json in the repo"""
    try:
        data = json.loads(git('show', 'HEAD:changes.json'))
    except Exception:
        return {}
    return {x.get('v'): x for x in data if isinstance(x, dict)}


def main():
    os.makedirs(os.path.join(OUT, 'b'), exist_ok=True)
    sw_src = open(os.path.join(HERE, 'version_sw.js'), encoding='utf-8').read()
    boot = open(os.path.join(HERE, 'version_boot.html'), encoding='utf-8').read()
    notes = ar_notes()
    have = set(os.listdir(os.path.join(OUT, 'b')))
    added = 0
    vers = commits()
    for c in vers:
        files = {}
        for line in git('ls-tree', '-r', c['commit']).splitlines():
            meta, path = line.split('\t', 1)
            _, kind, sha = meta.split()
            if kind != 'blob' or path in SKIP or path.startswith(SKIP_DIRS):
                continue
            ext = os.path.splitext(path)[1].lower() or '.bin'
            name = sha + ext
            files[path] = name
            if name not in have:
                with open(os.path.join(OUT, 'b', name), 'wb') as f:
                    f.write(git('cat-file', 'blob', sha, raw=True))
                have.add(name); added += 1
        d = os.path.join(OUT, c['v'])
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, 'files.json'), 'w', encoding='utf-8') as f:
            json.dump(files, f, separators=(',', ':'))
        with open(os.path.join(d, 'sw.js'), 'w', encoding='utf-8') as f:
            f.write(sw_src)
        with open(os.path.join(d, 'index.html'), 'w', encoding='utf-8') as f:
            f.write(boot)
        n = notes.get(c['v']) or {}
        c['ar'] = (n.get('ar') or [])[:3]
        c['en'] = (n.get('en') or [])[:3]
        c['files'] = len(files)
    for c in vers:
        c.pop('commit', None)
    with open(os.path.join(SITE, '404.html'), 'w', encoding='utf-8') as f:   # deep links into an old version
        f.write(boot)
    with open(os.path.join(OUT, 'list.json'), 'w', encoding='utf-8') as f:
        json.dump({'latest': vers[0]['v'], 'versions': vers}, f, ensure_ascii=False, indent=1)
    size = sum(os.path.getsize(os.path.join(OUT, 'b', x)) for x in have)
    print('%d versions (%s … %s), %d new files, shared store %.1f MB' % (len(vers), vers[-1]['v'], vers[0]['v'], added, size / 1048576))


if __name__ == '__main__':
    main()
