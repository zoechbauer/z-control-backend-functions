---
applyTo: "docs/**/*.md"
---

# Project documentation writing guidelines

## General guidelines

- Keep documentation factual, concise, and in present tense.
- Use active voice and write directly to the reader.
- Use relative Markdown links for repository files.
- Verify commands against `functions/package.json`, `firebase.json`, and `firebase-tools`.
- Clearly separate local emulator, staging, and production instructions.

## Project context

- This repository contains shared Firebase Cloud Functions and Firestore utilities.
- Backend functions live under `functions/src/`.
- Vitest tests use `functions/src/**/*.spec.ts`.
- Firebase Functions compile into `functions/lib/`.
- Frontend setup and frontend applications belong in separate repositories.
- Firebase emulators use Functions port 5001 and Firestore port 8080 unless `firebase.json` changes.

## Markdown conventions

- Organize content with clear headings and short lists.
- Use code blocks for commands and configuration.
- Link to related guides instead of duplicating setup instructions.
- Update `docs/README.md` when adding or moving a guide.
- Update the root `README.md` for repository-wide setup or architecture changes.
- Distinguish source files from generated files. Do not instruct developers to edit `functions/lib/` directly.

## Security

- Never include `.env`, `.env.local`, API keys, credentials, signing data, private URLs, or tokens.
- Do not show real Firebase project identifiers where a placeholder or staging/production distinction is sufficient.
- Review commands and examples for accidental secret exposure.

## AI guidance

- Repository-wide AI conventions belong in `.github/copilot-instructions.md`.
- Use `.github/instructions/*.instructions.md` for path-specific instructions.
- Keep instructions concise and operational.
- Preserve the separation between this backend repository and frontend repositories.
