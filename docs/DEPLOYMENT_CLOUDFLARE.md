# Cloudflare deployment checklist

The Worker and D1 deploy through a manual GitHub Actions workflow. The static dashboard deploys automatically through Cloudflare Pages Git integration. No R2 bucket or payment method is needed.

## Cloudflare D1 and Worker
1. Create D1 database `three-channel-media-studio` and copy its UUID into `apps/api/wrangler.toml`.
2. Create a placeholder Worker named `three-channel-media-studio-api` in the dashboard.
3. Create a custom API token with Workers Editor scoped to that Worker and D1 Edit for the account/database. Do not grant Pages, R2, DNS, billing or Global API Key access.
4. Add GitHub repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
5. Open GitHub → Actions → Manual Cloudflare deployment → Run workflow. Select `yes` only after reviewing the D1 ID and configuration.
6. Set Worker secret `OWNER_API_TOKEN`; keep production paused and zero-spend enabled.

## Cloudflare Pages dashboard
1. Workers & Pages → Create application → Pages → Import an existing Git repository.
2. Connect GitHub and select `devtalish/three-channel-media-studio`.
3. Production branch: `main`; build command: `exit 0`; build output directory: `apps/dashboard`.
4. Project name: `three-channel-media-studio-dashboard`.
5. Copy the Pages HTTPS origin. Set Worker variables `DASHBOARD_ORIGIN` and `ALLOWED_ORIGINS` to that exact origin. Pages automatically deploys dashboard changes from main.

## Google OAuth configuration after deployment
- Worker variable `GOOGLE_CLIENT_ID`: OAuth client ID.
- Worker variable `GOOGLE_REDIRECT_URI`: exact Worker URL plus `/oauth/youtube/callback`.
- Worker variable `DASHBOARD_ORIGIN`: exact Pages origin.
- Worker secret `GOOGLE_CLIENT_SECRET`.
- Worker secret `OAUTH_ENCRYPTION_KEY`: long random encryption key, minimum 32 characters.
- GitHub repository secret `STUDIO_API_URL`: Worker base URL.
- GitHub repository secret `STUDIO_OWNER_API_TOKEN`: same value as Worker `OWNER_API_TOKEN`.

Google OAuth Web application settings: authorized JavaScript origin = exact Pages origin; authorized redirect URI = exact Worker callback URL. Add YouTube Data API v3 to the Google Cloud project. Connect one channel at a time and verify its displayed identity.

## Private YouTube test
After OAuth is configured and GitHub runtime secrets are added, use Actions → Private YouTube test upload. Select a channel and explicitly confirm. The workflow creates a short synthetic render and uploads it as private. It does not publish publicly or enable production scheduling.

No R2 bucket or payment method is needed. Do not unpause production.
