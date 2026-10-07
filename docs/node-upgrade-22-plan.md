# Node.js Upgrade — Functions Runtime to 22

TL;DR

- Change `engines.node` in `functions/package.json` from `20` → `22` and verify locally (Volta provides Node 22). Run build, unit tests, and emulators; then deploy to staging and monitor before production rollout.

Step-by-step Plan

1. Prepare
   - Confirm Volta (or local) Node 22 availability: `volta list`.
   - Open a short window for devs to avoid overlapping deploys.
2. Update runtime declaration
   - Edit `functions/package.json`:

   ```json
   "engines": { "node": "22" }
   ```

3. Local verification
   - From `functions/` run:

   ```bash
   npm ci
   npm run build
   npm run test
   npm run serve
   ```

   - Exercise functions locally via emulator or test harness; fix any runtime errors.

4. Staging deploy
   - Deploy to staging: `firebase deploy --only functions --project staging`
   - Run tests, observe logs in `firebase functions:log`.

5. Production deploy
   - After successful staging verification, schedule production deploy during maintenance window.

Verification checklist

- `npm run build` completes without errors.
- All unit tests pass: `npm run test`.
- Emulators run and basic function triggers/responders behave as expected.
- Staging deploy succeeds and smoke tests pass.

Rollback plan

- If issues detected after deploy, run `firebase functions:rollback` to previous version or re-deploy after reverting `engines.node` and any other changes.

Developer notes

- Volta: pin Node 22 locally: `volta install node@22` (or `volta pin node@22` in workspace)
