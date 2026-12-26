"""Makes a copy of games/horror that needs nothing from the rest of DINOSPEAR, for «The Full Wonder» in Sahra.
   python3 tools/horror/sahra_copy.py OUT_FOLDER   (OUT_FOLDER becomes games/horror/ there)"""
import re, shutil, sys
from pathlib import Path
root = Path(__file__).resolve().parents[2]; src = root / 'games/horror'; out = Path(sys.argv[1]); shutil.copytree(src, out, dirs_exist_ok=True)
lib = root / 'games/sombie/lib'; (out / 'lib/addons/loaders').mkdir(parents=True, exist_ok=True); (out / 'lib/addons/utils').mkdir(parents=True, exist_ok=True)
for f in [*lib.glob('three*.js'), lib / 'addons/loaders/GLTFLoader.js', lib / 'addons/utils/BufferGeometryUtils.js']: shutil.copy(f, out / f.relative_to(root / 'games/sombie'))
shutil.copy(root / 'assets/css/ds_v3.css', out / 'v3.css')
for n in ('index.html', 'make.html'):
    h = (out / n).read_text(); h = h.replace('../sombie/lib/', './lib/').replace('../../assets/css/ds_v3.css', 'v3.css')
    h = re.sub(r'<script src="\.\./\.\./assets/js/[^"]+"[^>]*></script>\n?', '', h); h = re.sub(r'<link rel="icon"[^>]*>\n?', '', h).replace(' · DINOSPEAR', ''); (out / n).write_text(h)
(out / 'cloud.js').write_text("export const on = false;\nexport const list = async () => [], parts = async () => [], mine = async () => null, one = async () => { throw new Error('off'); }, played = async () => {}, publish = async () => ({ err: 'off' });\n")
print('ok', sum(f.stat().st_size for f in out.rglob('*') if f.is_file()) // 1024, 'KB')
