"""Refresh the static offline list and ZIP. Optional; playing needs no build."""
from pathlib import Path
from hashlib import sha256
import json
import re
import zipfile

root = Path(__file__).resolve().parents[1]
files = ['index.html', 'balsai.html', 'style.css', 'manifest.webmanifest']
for folder in ('assets', 'js'):
    files.extend(sorted(p.relative_to(root).as_posix() for p in (root / folder).rglob('*')
                        if p.suffix in {'.js', '.ttf', '.png', '.mp3', '.txt'}))
def fingerprint(path):
    return sha256((root / path).read_bytes()).hexdigest()[:16]

# First visits load the page before the worker controls it.
for page in ('index.html', 'balsai.html'):
    html = (root / page).read_text()
    html = re.sub(r'((?:src|href)=")([\w./-]+\.(?:js|css|mp3|png))(?:\?v=[0-9a-f]+)?"',
                  lambda m: f'{m[1]}{m[2]}?v={fingerprint(m[2])}"', html)
    (root / page).write_text(html)

hashes = {path: fingerprint(path) for path in files}
worker = root / 'sw.js'
template = re.sub(r'offline-files\.js\?v=[\w.]+', 'offline-files.js', worker.read_text())
version = sha256((json.dumps(hashes, sort_keys=True) + template).encode()).hexdigest()[:16]
worker.write_text(re.sub(r'offline-files\.js\?v=[\w.]+', f'offline-files.js?v={version}', worker.read_text()))
bundle = dict(version=version, files=hashes)
(root / 'offline-files.js').write_text('self.bundle=' + json.dumps(bundle, indent=2) + ';\n')
(root / 'release.json').write_text(json.dumps(dict(version=version)) + '\n')
with zipfile.ZipFile(root / 'Traktoriuko-pasaulis-1.3.2.zip', 'w', zipfile.ZIP_DEFLATED) as archive:
    for path in files + ['sw.js', 'offline-files.js', 'release.json', 'README.md']:
        archive.write(root / path, 'Traktoriuko-pasaulis/' + path)
