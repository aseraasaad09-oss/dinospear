#!/usr/bin/env python3
"""Writes .meta files next to unity/City3D and packs it as unity/City3D.unitypackage (imports to Assets/City3D)."""
import hashlib, io, os, tarfile, time, sys
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, '..', 'City3D'); OUT = os.path.join(HERE, '..', 'City3D.unitypackage')
TAIL = "  externalObjects: {}\n  userData: \n  assetBundleName: \n  assetBundleVariant: \n"
def guid(p): return hashlib.md5(('AserCity3D/' + p).encode()).hexdigest()
def meta(p, folder):
    g = guid(p); head = "fileFormatVersion: 2\nguid: %s\n" % g
    if folder: return head + "folderAsset: yes\nDefaultImporter:\n" + TAIL
    ext = os.path.splitext(p)[1]
    if ext == '.cs': return head + "MonoImporter:\n  externalObjects: {}\n  serializedVersion: 2\n  defaultReferences: []\n  executionOrder: 0\n  icon: {instanceID: 0}\n  userData: \n  assetBundleName: \n  assetBundleVariant: \n"
    if ext == '.asmdef': return head + "AssemblyDefinitionImporter:\n" + TAIL
    if ext in ('.ttf', '.otf'): return head + "TrueTypeFontImporter:\n  externalObjects: {}\n  serializedVersion: 4\n  fontSize: 32\n  forceTextureCase: -2\n  characterSpacing: 0\n  characterPadding: 1\n  includeFontData: 1\n  fontNames:\n  - Tajawal\n  fallbackFontReferences: []\n  customCharacters: \n  fontRenderingMode: 0\n  ascentCalculationMode: 1\n  useLegacyBoundsCalculation: 0\n  shouldRoundAdvanceValue: 1\n  userData: \n  assetBundleName: \n  assetBundleVariant: \n"
    return head + "TextScriptImporter:\n" + TAIL
items = [('Assets/City3D', None)]
for root, dirs, files in os.walk(SRC):
    dirs.sort()
    rel = os.path.relpath(root, SRC); base = 'Assets/City3D' + ('' if rel == '.' else '/' + rel.replace(os.sep, '/'))
    for d in dirs: items.append((base + '/' + d, None))
    for f in sorted(files):
        if f.endswith('.meta'): continue
        items.append((base + '/' + f, os.path.join(root, f)))
# .meta files beside the sources, so copying the folder keeps the same GUIDs
for path, src in items:
    disk = os.path.join(SRC, os.path.relpath(path, 'Assets/City3D')) if path != 'Assets/City3D' else os.path.abspath(SRC)
    with open(disk.rstrip('/') + '.meta' if path != 'Assets/City3D' else os.path.join(SRC, '..', 'City3D.meta'), 'w', newline='\n') as m: m.write(meta(path, src is None))
buf = io.BytesIO(); now = int(time.time())
with tarfile.open(fileobj=buf, mode='w:gz', format=tarfile.GNU_FORMAT) as tar:
    def add(name, data):
        ti = tarfile.TarInfo(name); ti.size = len(data); ti.mtime = now; ti.mode = 0o644; tar.addfile(ti, io.BytesIO(data))
    for path, src in items:
        g = guid(path)
        add(g + '/pathname', path.encode())
        add(g + '/asset.meta', meta(path, src is None).encode())
        if src: add(g + '/asset', open(src, 'rb').read())
open(OUT, 'wb').write(buf.getvalue())
print('wrote', OUT, len(buf.getvalue()), 'bytes,', len(items), 'items')
