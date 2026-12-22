# Owner setup — manual account actions

Do not send secrets in chat or commit them.

## 1. GitHub
1. Keep the repository public while using standard public-repository runners.
2. Enable GitHub Actions and allow repository workflows.
3. In Settings → Secrets and variables → Actions, add secrets:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
   - Later, `STUDIO_API_URL` — deployed Worker base URL, no trailing slash.
   - Later, `STUDIO_OWNER_API_TOKEN` — same high-entropy owner token configured as the Worker secret.
4. Never expose secrets to fork pull requests or untrusted branches.

## 2. Cloudflare D1 and Worker
1. Create a D1 database named `three-channel-media-studio`; choose APAC as the optional location hint if offered. Copy its database UUID and send me only that UUID so I can place it in `apps/api/wrangler.toml`.
2. In Workers & Pages, create a placeholder Worker named `three-channel-media-studio-api` using the Hello World option. This lets the deployment token use the narrower Worker Editor permission rather than account-wide Workers Admin.
3. Create a custom API token with **Workers Editor** scoped to that Worker and **D1 Edit** for the account/database. Do not grant Pages, R2, DNS, billing or Global API Key access.
4. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as GitHub repository secrets.
5. After I confirm the repository config is ready, run GitHub Actions → Manual Cloudflare deployment and choose `yes`. This deploys the Worker and applies the D1 schema while production remains paused.
6. Set Worker secret `OWNER_API_TOKEN` to a high-entropy random value. Store the same value later in GitHub as `STUDIO_OWNER_API_TOKEN`.
7. Copy the deployed Worker URL; we will use it for the OAuth callback and runner API base.

## 3. Cloudflare Pages dashboard
1. Go to Workers & Pages → Create application → Pages → Import an existing Git repository.
2. Connect GitHub and select `devtalish/three-channel-media-studio`.
3. Set production branch to `main`.
4. Set build command to `exit 0` (or leave it blank if the screen permits) and build output directory to `apps/dashboard`.
5. Name the Pages project `three-channel-media-studio-dashboard`, then save and deploy.
6. Copy the resulting HTTPS `pages.dev` URL. Set Worker variables `DASHBOARD_ORIGIN` and `ALLOWED_ORIGINS` to this exact origin.
7. Pages will automatically deploy dashboard updates from the GitHub main branch. The Worker deployment remains a separate manual action.

## 4. Google Cloud / YouTube OAuth (after Worker and Pages are deployed)
1. Create a Google Cloud project and enable **YouTube Data API v3** and **YouTube Analytics API**.
2. Configure the OAuth consent screen. Add your Google account as a test user if the app is in testing mode.
3. Create an OAuth Client ID of type **Web application**.
4. Under Authorized JavaScript origins, add the exact HTTPS Pages dashboard origin (hostname only, no path).
5. Under Authorized redirect URIs, add the exact Worker URL followed by `/oauth/youtube/callback`. This includes the path and must match `GOOGLE_REDIRECT_URI` exactly.
6. In Worker variables, set `GOOGLE_CLIENT_ID`, `GOOGLE_REDIRECT_URI`, and `DASHBOARD_ORIGIN`.
7. Set Worker secrets `GOOGLE_CLIENT_SECRET` and `OAUTH_ENCRYPTION_KEY`. The encryption key must be a long random value (at least 32 characters); never commit it or paste it into chat.
8. Connect each YouTube channel separately from the dashboard. Carefully verify the displayed channel title and ID; disconnect immediately if it is not the intended channel.
9. The OAuth flow requests upload, read-only channel identity and YouTube Analytics read-only scopes. Reconnect after adding the Analytics API if Google asks for renewed consent.
10. Start with private uploads. The test-upload workflow cannot publish publicly.

## 5. Manual reviewed editorial upload (only after OAuth works)\n1. Add a reviewed editorial package JSON to the repository. It must pass the selected channel's validator; Islamic claims need explicit source types/references, discovery factual claims need evidence, and kids packages need original-content declarations and age-appropriate scenes.\n2. Open Actions → **Manual editorial package to private YouTube upload**.\n3. Select the matching channel, enter the repository-relative JSON path (for example, `channels/discovery/my-reviewed-episode.json`) and set confirmation to `yes`.\n4. The workflow validates the package, renders a text-led MP4 on an ephemeral runner and uploads it as private. It does not publish publicly or create AI narration/imagery.\n5. Verify the video in the selected YouTube Studio account and review it before any public release.\n\n## 6. Private synthetic upload test (only after OAuth works)
1. Add `STUDIO_API_URL` and `STUDIO_OWNER_API_TOKEN` GitHub repository secrets.
2. Open Actions → Private YouTube test upload.
3. Choose one channel and set confirmation to `yes`.
4. It renders a short synthetic test video and uploads it as **private** to the selected channel.
5. Verify the video appears in the intended YouTube Studio account, then delete it if you do not want to retain it.

## 7. AI, voice, image and music services
Review current free-tier terms, rate limits, commercial-use/output rights and billing settings before connecting. Disable paid fallback and auto top-ups. No provider is assumed to offer unlimited free generation.

## 8. Go-live checklist
D1 and Worker secrets; backups; quota accounting; approval gates; private YouTube test upload; reconciliation; alerting; kill switch; human reviewer availability. Do not enable daily schedules before all pass.
