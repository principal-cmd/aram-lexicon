# Aram Tamil Palli Learning Hub · Gold theme test

Letterhead-inspired gold theme test. The archive contains the original baseline; the restore script applies this branch’s source changes. Source files are available at the repository root. The complete public-safe build, including images and audio, is stored in the 13 backup parts.

## Restore

From the repository root run

```bash
python3 restore_checkpoint.py
```

This creates `restored-hub/` and verifies the archive and individual files.

## Cloudflare configuration

The worker requires encrypted bindings `HUB_PASSWORD`, `SESSION_SECRET` (at least 32 characters), and `STUDENTS_JSON` (a JSON object mapping two-digit ID endings to first names). Keep these private. The original live deployment has not been changed.

## Deploy

After configuring the bindings and verifying the restored build, run

```bash
npx wrangler pages deploy restored-hub --project-name=aram-learning --branch=main
```

The public checkpoint excludes the student roster and credentials. Do not commit them to GitHub.
