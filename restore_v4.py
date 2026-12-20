"""Restore the complete version 4 checkpoint from its GitHub archive parts."""
from pathlib import Path
import hashlib
import tempfile
import zipfile

root = Path(__file__).resolve().parent
parts = sorted((root / "backup-v4").glob("part-*.bin"))
if len(parts) != 13:
    raise SystemExit("Expected 13 version 4 archive parts")
out = root / "restored-v4"
if out.exists():
    raise SystemExit("Move or remove restored-v4 before restoring")
with tempfile.TemporaryFile() as archive:
    digest = hashlib.sha256()
    for part in parts:
        data = part.read_bytes()
        digest.update(data)
        archive.write(data)
    if digest.hexdigest() != "5642fe8c9cc90f57c9906a0f8e8122a6a5e207ac3560e08ab728cdcb5f2c0bb3":
        raise SystemExit("Archive checksum mismatch")
    archive.seek(0)
    with zipfile.ZipFile(archive) as z:
        for entry in z.infolist():
            path = Path(entry.filename)
            if path.is_absolute() or ".." in path.parts:
                raise SystemExit("Unsafe archive path")
        if z.testzip() is not None:
            raise SystemExit("Archive CRC failed")
        z.extractall(out)
print("Version 4 restored to", out)
