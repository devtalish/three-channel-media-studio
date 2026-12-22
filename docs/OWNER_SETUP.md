# Owner setup — manual account actions

Do not send secrets in chat or commit them.

## GitHub
Enable Actions. Review workflow permissions and keep least privilege. No production media or credentials in Git.

## Cloudflare
1. Check current Workers, D1, R2, Pages, Queues/Workflows quotas, region support and free eligibility in your account.
2. Create D1 database; apply `database/schema.sql` after Wrangler config is completed.
3. Create a private R2 bucket; public access remains disabled.
4. Set Worker secret `OWNER_API_TOKEN` using a high-entropy random value via Wrangler secret command.
5. Configure billing alerts and ensure paid overages are disabled. Don't deploy until database ID and bindings are correct.
6. Deploy Worker and Pages only after reviewing config. A custom domain is optional and may cost money.

## YouTube / Google Cloud (later phase)
1. Create Google Cloud project; enable YouTube Data API v3 and YouTube Analytics API as required.
2. Configure OAuth consent screen, redirect URI and OAuth client.
3. Connect each channel separately; verify returned channel identity before token storage.
4. Begin with private uploads and minimum OAuth scopes. Public publishing remains human-approved.
5. Check current quota allocation and official API policies. Apply for quota increases through Google's process if needed.
6. Store client secret and refresh tokens only in protected runtime secrets/encrypted storage. Never commit or paste them into chat.
7. Review Made for Kids requirements and platform terms.

## AI, voice, image, music
Review current free-tier terms, rate limits, commercial-use/output rights and billing settings before connecting. Disable paid fallback and auto top-ups. Add credentials only as runtime secrets and set conservative quotas from provider dashboards.

## Rendering
Choose cloud compute only after verifying actual free capacity and terms. Cloudflare Workers cannot render long videos; GitHub Actions is not unlimited render/GPU compute. Start with a synthetic test clip and measured resource caps.

## Go-live checklist
Database and private storage; backups; quota accounting; approval gates; private YouTube test upload; reconciliation; alerting; kill switch; human reviewer availability. Do not enable daily schedules before all pass.


See [Cloudflare deployment checklist](DEPLOYMENT_CLOUDFLARE.md) for the manual deployment workflow and exact GitHub secret names.


## Media storage
No R2 bucket, payment method or Supabase Storage project is required. Media will be created on a temporary GitHub-hosted runner and uploaded directly to YouTube as private. Google Drive archiving, if later desired, is optional and requires separate approval.
