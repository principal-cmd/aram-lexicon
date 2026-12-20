# Aram Tamil Palli Learning Hub · Lexicon

Checkpoint of the Standard Speeds build. The application uses Cloudflare Pages advanced mode (_worker.js).

## Configuration
Set the encrypted Cloudflare bindings HUB_PASSWORD, SESSION_SECRET (at least 32 characters), and STUDENTS_JSON (a JSON object mapping two-digit ID endings to first names). Keep the roster and secrets private. The worker returns 503 until configured.

## Deployment
Deploy the complete restored folder with Wrangler:
```bash
npx wrangler pages deploy . --project-name=aram-learning --branch=main
```
The public checkpoint excludes the student roster and credentials. The original deployment is unchanged.

## Assets
CHECKPOINT_MANIFEST.json records the SHA-256 and size of every file in the original public-safe build. Verify these before deployment. Any missing assets must be restored from the private Standard Speeds build archive.
