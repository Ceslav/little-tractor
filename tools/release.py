"""Refresh the static offline list and ZIP. Optional; playing needs no build."""
from pathlib import Path
from hashlib import sha256
import json
import zipfile

root = Path(__file__).resolve().parents[1]
files = ['index.html', 'balsai.html', 'style.css', 'manifest.webmanifest']
for folder in ('assets', 'js'):
    files.extend(sorted(p.relative_to(root).as_posix() for p in (root / folder).rglob('*')
                        if p.suffix in {'.js', '.ttf', '.png', '.mp3', '.txt'}))
digest = sha256()
for path in files + ['sw.js']:
    digest.update(path.encode())
    digest.update((root / path).read_bytes())
bundle = dict(version=digest.hexdigest()[:16], files=files)
(root / 'offline-files.js').write_text('self.bundle=' + json.dumps(bundle, indent=2) + ';\n')
with zipfile.ZipFile(root / 'Traktoriuko-pasaulis-1.2.zip', 'w', zipfile.ZIP_DEFLATED) as archive:
    for path in files + ['sw.js', 'offline-files.js', 'README.md']:
        archive.write(root / path, 'Traktoriuko-pasaulis/' + path)
