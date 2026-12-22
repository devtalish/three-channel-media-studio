# Cloudflare deployment checklist

This repository includes a manual GitHub Actions deployment workflow. It does not deploy automatically on push.

## One-time Cloudflare actions
1. Create a D1 database named `three-channel-media-studio` in the account and copy its database UUID.
2. Replace `REPLACE_AFTER_CREATING_D1` in `apps/api/wrangler.toml` with that UUID. Review the config before committing.
3. Create a Pages project named `three-channel-media-studio-dashboard` (or choose another name and use it consistently).
4. Create a Cloudflare API token scoped only to the required Workers Scripts, D1 and Pages deployment permissions for this account. Do not use the global API key.
5. In GitHub repository Settings → Secrets and variables → Actions, add:
   - Secret `CLOUDFLARE_API_TOKEN`
   - Secret `CLOUDFLARE_ACCOUNT_ID`
   - Variable `CF_PAGES_PROJECT_NAME`
6. Set Worker secret `OWNER_API_TOKEN` separately with `npx wrangler secret put OWNER_API_TOKEN --config apps/api/wrangler.toml` from a trusted terminal, or through the Cloudflare dashboard. Use a high-entropy value and never commit it.
7. Update `ALLOWED_ORIGINS` in Worker vars to the exact HTTPS Pages origin; do not use wildcard CORS.
8. Keep `GLOBAL_PAUSED=true` and `ZERO_SPEND_ONLY=true`.

## Deploy
Open GitHub → Actions → Manual Cloudflare deployment → Run workflow. Select `yes` only after reviewing the workflow, D1 ID, CORS origin and account billing controls. The workflow applies the idempotent schema, deploys the Worker and uploads the dashboard. It does not connect YouTube or enable production.

## After deployment
- Set/check Worker secret `OWNER_API_TOKEN`.
- Open the Worker `/api/health` endpoint and confirm `productionPaused=true`, `zeroSpendOnly=true`, `databaseConfigured=true`, and storage mode `ephemeral_runner_to_youtube_private`.
- Open the Pages URL, connect with Worker URL and owner token, and confirm the channel registry.
- Verify logs and billing/usage dashboards.
- No R2 bucket or payment method is needed. Do not unpause production. YouTube OAuth, render workflow, storage lifecycle and end-to-end checks remain separate phases.
