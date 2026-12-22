# Owner setup — manual account actions

Do not send secrets in chat or commit them.

## 1. GitHub
1. Keep the repository public while using standard public-repository runners.
2. Enable GitHub Actions and allow the repository's workflows.
3. In Settings → Secrets and variables → Actions, later add secrets:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
   - `STUDIO_API_URL` — deployed Worker base URL, no trailing slash.
   - `STUDIO_OWNER_API_TOKEN` — same high-entropy owner token configured as the Worker secret.
4. Add repository variable `CF_PAGES_PROJECT_NAME` with the Pages project name.
5. Never expose secrets to fork pull requests or untrusted branches.

## 2. Cloudflare control plane
1. Create D1 database `three-channel-media-studio`; choose APAC as the optional location hint if offered, then copy its UUID. Send me only this database UUID so I can place it in `apps/api/wrangler.toml`.
2. Create Pages project `three-channel-media-studio-dashboard`.
3. Create a placeholder Worker named `three-channel-media-studio-api` using the dashboard's Hello World option. This lets the deployment token use the narrower Worker Editor permission instead of account-wide Workers Admin.
4. Create a custom API token with Workers Editor scoped to the existing Worker, D1 Edit, and Pages Write. Create a placeholder Worker named `three-channel-media-studio-api` in the dashboard first so the token does not need broad Workers Admin permission. Do not grant R2, DNS, billing or Global API Key access.
5. Deploy only after the database ID and exact Pages origin are set.
6. Set Worker secret `OWNER_API_TOKEN` to a high-entropy random value. Store the same value in GitHub as `STUDIO_OWNER_API_TOKEN`.
7. Set Worker variable `DASHBOARD_ORIGIN` to the exact HTTPS Pages URL and `ALLOWED_ORIGINS` to that same origin.
8. No R2 bucket, payment method or object-storage setup is required.

## 3. Google Cloud / YouTube OAuth (after Worker deployment)
1. Create a Google Cloud project and enable YouTube Data API v3.
2. Configure the OAuth consent screen. Add your Google account as a test user if the app is in testing mode.
3. Create an OAuth Client ID of type Web application.
4. Under Authorized JavaScript origins, add the exact HTTPS Pages dashboard origin.
5. Under Authorized redirect URIs, add the exact Worker URL followed by `/oauth/youtube/callback`. This must match `GOOGLE_REDIRECT_URI` exactly.
6. In Cloudflare Worker variables, set `GOOGLE_CLIENT_ID`, `GOOGLE_REDIRECT_URI`, and `DASHBOARD_ORIGIN`.
7. Set Worker secrets `GOOGLE_CLIENT_SECRET` and `OAUTH_ENCRYPTION_KEY`. The encryption key must be a long random value (at least 32 characters); never commit it or paste it into chat.
8. Connect each YouTube channel separately from the dashboard. Carefully verify the displayed YouTube channel title and ID; disconnect immediately if it is not the intended channel.
9. The first integration requests upload and read-only channel identity scopes. Analytics authorization can be added separately later.
10. Start with private uploads. The test-upload workflow cannot publish publicly.

## 4. Private upload test (only after OAuth works)
1. Add `STUDIO_API_URL` and `STUDIO_OWNER_API_TOKEN` GitHub repository secrets.
2. Open Actions → Private YouTube test upload.
3. Choose one channel and set confirmation to `yes`.
4. It renders a short synthetic test video and uploads it as **private** to the connected channel.
5. Verify the video appears in the intended YouTube Studio account, then delete it if you do not want to retain it.

## 5. AI, voice, image and music services
Review current free-tier terms, rate limits, commercial-use/output rights and billing settings before connecting. Disable paid fallback and auto top-ups. No provider is assumed to offer unlimited free generation.

## 6. Go-live checklist
D1 and Worker secrets; backups; quota accounting; approval gates; private YouTube test upload; reconciliation; alerting; kill switch; human reviewer availability. Do not enable daily schedules before all pass.
