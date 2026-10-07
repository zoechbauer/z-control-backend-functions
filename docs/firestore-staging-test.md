# Testing Firestore functions with the z-control-staging environment

New changes of Firestore security rules and Cloud Functions should be thoroughly tested

- with Firebase Emulator Suite and
- in this staging environment (z-control-staging) before being promoted to production.

## Goals

- Verify Firestore security rules are enforced as expected.
- Validate all Cloud Functions (2nd gen) behavior in staging with the same IAM/Secrets access they will have in production.
- Run automated and manual tests that exercise common and edge-case flows.
- Provide a fast rollback path and clear success criteria for production deployment.

## Quick overview

1. Deploy functions to staging
2. Configure frontend(s) to use staging
3. Run unit tests
4. Perform focused manual tests against rules and functions
5. Monitor logs and metrics
6. Promote to production when tests pass

## Commands — deploy to staging

Install and Deploy functions to staging:

- **npm run deploy:staging**

Verify the deployment

- Check function status in the Firebase console or with gcloud:
  - **firebase functions:list --project=z-control-staging**
  - **gcloud functions describe testGitHubAnalytics --region=us-central1 --project=z-control-staging**

- Confirm that secret env vars are set as secret references (not plain environment variables) in the Cloud Run service used by 2nd gen functions. Use:
  - **gcloud run services describe testgithubanalytics --region=us-central1 --project=z-control-staging --platform managed --format="yaml"**

## Configure frontend(s) for staging

- In each frontend repository, update environment settings to point to staging APIs and Firestore.
  - Example: set USE_STAGING_FUNCTIONS=true in `.env.local` and regenerate environment files:
    - Edit `.env.local`: **USE_STAGING_FUNCTIONS=true**
    - npm run generate-env
    - Restart dev server: npm run dev

## Run unit tests

- npm test

## Manual verification checklist

- Authentication and Authorization
  - Attempt reads/writes with an unauthenticated user (should fail where rules require auth).
  - Attempt operations as a user with limited privileges (e.g., non-owner) to confirm rule enforcement.

- Function behavior
  - Trigger each HTTP function and verify response codes and payloads.
  - Exercise background invocations (pub/sub, scheduled, or Firestore triggers) and confirm expected side effects.

- Secrets and access
  - Confirm functions access required secrets in Secret Manager (do not print secrets to logs).

- Edge cases
  - Malformed inputs, rate limits, large payloads, and timeout behavior.

## Monitoring and logs

- Stream function logs during tests:
  - **gcloud functions logs read testGitHubAnalytics --region=us-central1 --project=z-control-staging --limit=100 --severity=ERROR**

- For 2nd gen (Cloud Run) logs:
  - **gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=TESTGITHUBANALYTICS" --project=z-control-staging --limit=50 --format="json"**

- Use Firebase / Cloud Logging console to observe errors, cold starts, and any rate-limiting.

## Success criteria (minimum)

- All unit tests pass (configured for staging).
- No uncaught errors in function logs related to the change under test.
- Firestore rules reject all disallowed operations in manual verification.
- Performance is within acceptable limits for the change (no unexpected cold-start spikes or timeouts).

## Rollback plan

- If production deployment fails or critical errors surface after promotion:
  1. Revert the production deploy commit or re-deploy the previous working commit:
  2. If necessary, disable the problematic function from the Cloud Run console or set traffic to the previous revision.
  3. Revoke any recently changed secrets/credentials if exposure is suspected.

## Troubleshooting tips

- "Secret environment variable overlaps non secret environment variable" error:
  - Ensure any secret referenced by name (e.g. GITHUB_TOKEN) is not also present as a plain env var on the Cloud Run service.
  - Remove the plain env var with the following command and deploy the service again:
    - **gcloud run services update testgithubanalytics --region us-central1 --project=z-control-staging --platform managed --remove-env-vars GITHUB_TOKEN**

- Permission errors when reading secrets:
  - Ensure the functions' service account has `roles/secretmanager.secretAccessor` for the secret.

## Deploy to production

When tests succeed and manual verification passes, deploy to production:

### Deployment command

- **npm run deploy**

### Frontend configuration for production

- In each frontend repository, update environment settings to point to production APIs and Firestore.
  - Example: set USE_STAGING_FUNCTIONS=false in `.env.local` and regenerate environment files:
    - Edit `.env.local`: **USE_STAGING_FUNCTIONS=false**
    - npm run generate-env
    - Restart dev server: npm run dev
