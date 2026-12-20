"""Restore the complete public-safe checkpoint into restored-hub/."""
from pathlib import Path
import hashlib
import json
import zipfile
import tempfile

root = Path(__file__).resolve().parent
parts = sorted((root / "backup").glob("part-*.bin"))
if len(parts) != 13:
    raise SystemExit("Expected 13 backup parts")
with tempfile.TemporaryFile() as archive:
    digest = hashlib.sha256()
    for part in parts:
        data = part.read_bytes()
        digest.update(data)
        archive.write(data)
    if digest.hexdigest() != "4c8c0c7379559900cb86f762c164b34ef45535d9a82fd8a9d5a18b34b6fad947":
        raise SystemExit("Archive checksum mismatch")
    archive.seek(0)
    out = root / "restored-hub"
    if out.exists():
        raise SystemExit("Move or remove existing restored-hub before restoring")
    with zipfile.ZipFile(archive) as z:
        for entry in z.infolist():
            p = Path(entry.filename)
            if p.is_absolute() or ".." in p.parts:
                raise SystemExit("Unsafe archive path")
        z.extractall(out)
manifest = json.loads((out / "CHECKPOINT_MANIFEST.json").read_text())
for name, info in manifest.items():
    p = out / name
    if p.stat().st_size != info["size"] or hashlib.sha256(p.read_bytes()).hexdigest() != info["sha256"]:
        raise SystemExit("Verification failed: " + name)
# Apply editable source files from this branch after verifying the baseline.
for name in manifest:
    src = root / name
    if src.is_file() and (src.suffix in {".js", ".html", ".css", ".json", ".md", ".txt"} or src.name in {"_worker.js", "_headers"}):
        import shutil
        shutil.copy2(src, out / name)
print("Restored and verified", len(manifest), "baseline files in", out)
