# Aram Lexicon · Interactive Songs v4

This checkpoint contains the professional yellow theme, caption progress fill, accessible playback controls, lyric seeking and authenticated audio range handling.

## Restore the complete build

From the repository root run

```bash
python3 restore_v4.py
```

This extracts the checksum-verified snapshot to `restored-v4/`. Editable source files are also at the repository root. Changes made after this checkpoint need to be applied to the restored snapshot before deployment.

## Cloudflare

The build requires private bindings `HUB_PASSWORD`, `SESSION_SECRET` and `STUDENTS_JSON`. Keep them out of GitHub. The existing test project is `aram-lexicon-gold-1797753557`; use the correct project and environment before deploying. No deployment is performed by restoring the archive.

The previous lavender checkpoint and its archive remain in the branch history.
