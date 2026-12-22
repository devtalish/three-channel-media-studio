# Owner setup — manual account actions

Do not send secrets in chat or commit them.

## GitHub
1. Keep the repository public if using the documented free standard runner model. GitHub's public-repository runner terms and hardware limits can change; recheck before enabling automation.
2. Enable Actions and review workflow permissions.
3. Keep private assets, credentials, scripts with sensitive information and personal data outside Git.
4. Production workflows must run only from trusted main-branch code. Never expose secrets to untrusted pull requests.

## Cloudflare
1. Create a D1 database; apply `database/schema.sql` after Wrangler config is completed.
2. Create a Pages project for the dashboard.
3. Create a narrowly scoped Cloudflare API token for Worker, D1 and Pages deployment.
4. Set Worker secret `OWNER_API_TOKEN` using a high-entropy random value.
5. Configure exact HTTPS CORS origin and keep `GLOBAL_PAUSED=true`, `ZERO_SPEND_ONLY=true`.
6. Deploy only after reviewing the database ID, secrets and configuration.
7. No R2 bucket, payment method or Cloudflare object-storage setup is required.

## YouTube / Google Cloud (later phase)
1. Create Google Cloud project; enable YouTube Data API v3 and YouTube Analytics API as required.
2. Configure OAuth consent screen, redirect URI and OAuth client after the application callback is implemented.
3. Connect each channel separately; verify returned channel identity before token storage.
4. Begin with private uploads and minimum OAuth scopes. Public publishing remains human-approved.
5. Check current quota allocation and official API policies.
6. Store client secret and refresh tokens only in protected runtime secrets/encrypted storage. Never commit or paste them into chat.
7. Review Made for Kids requirements and platform terms.

## AI, voice, image, music
Review current free-tier terms, rate limits, commercial-use/output rights and billing settings before connecting. Disable paid fallback and auto top-ups. Add credentials only as runtime secrets and set conservative quotas from provider dashboards.

## Rendering and storage
Media is generated on a temporary GitHub-hosted runner workspace and uploaded directly to YouTube as private. No R2, Supabase Storage, Git LFS or Actions artifact is needed. The repository is public; the standard ubuntu-latest runner has finite disk/RAM/CPU and no GPU. A synthetic render smoke test is provided under GitHub Actions. Google Drive archiving is optional future work and is not needed to run the pipeline.

## Go-live checklist
D1 and Worker secrets; backups; quota accounting; approval gates; private YouTube test upload; reconciliation; alerting; kill switch; human reviewer availability. Do not enable daily schedules before all pass.

See [Cloudflare deployment checklist](DEPLOYMENT_CLOUDFLARE.md) for the manual deployment workflow and exact GitHub secret names.
