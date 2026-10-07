# Staging Deploy Guide (Firebase Functions)

Purpose

- Provide minimal, repeatable steps to create a staging Firebase project, add a `staging` alias, deploy only Functions to staging, run smoke tests, and promote to production.

1. Create a staging project (GCP / Firebase)

- In the GCP Console: create a new project (e.g. `my-staging-project-id`), enable billing, and enable the Cloud Functions and Firebase APIs.
- Or with gcloud (example):

```bash
gcloud projects create my-staging-project-id --name="My Staging Project"
gcloud beta billing projects link my-staging-project-id --billing-account=YOUR_BILLING_ACCOUNT_ID
gcloud services enable cloudfunctions.googleapis.com firebase.googleapis.com
```

2. Add the staging project to your local repo aliases

- From your repo root run:

```bash
firebase login
firebase use --add
# follow the prompt and give the alias name: staging
```

- Example `.firebaserc` (repo root):

```json
{
  "projects": {
    "default": "my-production-project-id",
    "staging": "my-staging-project-id"
  }
}
```

3. Build and deploy only functions to staging

- Build locally (from `functions/`):

```bash
cd functions
npm ci
npm run build
```

- Deploy only functions to the `staging` alias:

```bash
firebase deploy --only functions --project staging
```

4. Smoke tests and logs

- View logs for the staging project:

```bash
firebase functions:log --project staging
```

- Run your existing integration/smoke tests against staging (example):

```bash
# If you have a script for smoke tests from repo root
npm run test:smoke -- --project=staging
# or call endpoints directly
curl https://REGION-my-staging-project-id.cloudfunctions.net/myFunction
```

5. Promote to production (after staging verification)

- Use the exact same build artifact you tested in staging. If you build locally, re-build and deploy to production. Example:

```bash
# ensure you're on the same commit/build
cd functions
npm run build
firebase deploy --only functions --project default
```

6. Rollback / emergency

- Firebase does not provide a single-button rollback to a prior artifact; to roll back, re-deploy the previous working commit/artifact:

```bash
git checkout <previous-good-commit>
cd functions
npm ci
npm run build
firebase deploy --only functions --project default
```

Notes & Best Practices

- Keep staging project configuration close to production (APIs, enabled services, service accounts, region) to catch infra/permission issues.
- Use environment/secret management consistent with production (do not copy production secrets wholesale — prefer dedicated staging secrets or feature flags).
- Automate: add a CI job that builds and deploys to staging on a branch or tag, and only deploys to production on an approved release tag.

Troubleshooting

- If `firebase deploy` complains about runtime mismatch, confirm `functions/package.json` `engines.node` and runtime support in the GCP project.
- If functions fail only in staging/production, check IAM/service-account permissions and region-specific APIs.
