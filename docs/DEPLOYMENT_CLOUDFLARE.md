# Cloudflare deployment checklist

This repository includes a manual GitHub Actions deployment workflow. It does not deploy automatically on push.

## One-time Cloudflare actions
1. Create D1 database `three-channel-media-studio` and copy its UUID.
2. Replace `REPLACE_AFTER_CREATING_D1` in `apps/api/wrangler.toml`.
3. Create Pages project `three-channel-media-studio-dashboard`.
4. Create a narrowly scoped Cloudflare API token for Workers Scripts, D1 and Pages.
5. In GitHub repository Settings → Secrets and variables → Actions, add secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`; add variable `CF_PAGES_PROJECT_NAME`.
6. Set Worker secret `OWNER_API_TOKEN` separately and add the same value to GitHub as `STUDIO_OWNER_API_TOKEN`.
7. Deploy the Worker and Pages dashboard while `GLOBAL_PAUSED=true` and `ZERO_SPEND_ONLY=true`.
8. Set `DASHBOARD_ORIGIN` and `ALLOWED_ORIGINS` to the exact HTTPS Pages origin.

## Google OAuth configuration after deployment
- Worker variable `GOOGLE_CLIENT_ID`: OAuth client ID.
- Worker variable `GOOGLE_REDIRECT_URI`: exact Worker URL plus `/oauth/youtube/callback`.
- Worker variable `DASHBOARD_ORIGIN`: exact Pages origin.
- Worker secret `GOOGLE_CLIENT_SECRET`.
- Worker secret `OAUTH_ENCRYPTION_KEY`: long random encryption key, minimum 32 characters.
- GitHub repository secret `STUDIO_API_URL`: Worker base URL.
- GitHub repository secret `STUDIO_OWNER_API_TOKEN`: same value as Worker `OWNER_API_TOKEN`.

Google OAuth Web application settings: authorized JavaScript origin = exact Pages origin; authorized redirect URI = exact Worker callback URL. These are different fields: the origin has no path; the redirect URI includes `/oauth/youtube/callback`. Add YouTube Data API v3 to the Google Cloud project. Connect one channel at a time and verify its displayed identity.

## Deploy and verify
Open GitHub → Actions → Manual Cloudflare deployment → Run workflow. Select `yes` only after reviewing the workflow, D1 ID, CORS origin and account billing controls. Then verify Worker `/api/health`, dashboard connection, D1 and channel registry.

## Private YouTube test
After OAuth is configured and the GitHub runtime secrets are added, use Actions → Private YouTube test upload. Select a channel and explicitly confirm. The workflow creates a short synthetic render and uploads it as private. It does not publish publicly or enable production scheduling.

No R2 bucket or payment method is needed. Do not unpause production.
