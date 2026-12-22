# API contract (v0.4)

All /api routes except /api/health require Authorization: Bearer <OWNER_API_TOKEN>. OAuth callback uses a one-time, 10-minute, high-entropy state value stored hashed in D1. JSON responses are no-store.

- GET /api/health — deployment/configuration health.
- GET /api/channels — channel registry.
- GET /api/status — job counts, provider quota state, global pause state.
- GET /api/jobs?limit=50&channel=kids — recent jobs.
- POST /api/jobs — creates a daily slot only when GLOBAL_PAUSED=false. Requires channel, YYYY-MM-DD localDate and Idempotency-Key.
- GET/PATCH /api/jobs/:id — inspect job or advance exactly one stage; publication requires prior gates and rights clearance.
- GET/POST /api/ideas — list and record channel ideas.
- POST /api/ideas/:id/research — validate and persist an evidence-first research dossier against the idea's channel.
- POST /api/research/validate — validate a dossier without persisting it.
- POST /api/assets — records metadata and rights; storageMode is ephemeral or youtube_private. No object-store upload.
- POST /api/assets/:id/rights-review — approve/reject rights evidence.
- POST /api/approvals — record script, specialist, final-video, thumbnail/metadata and publication decisions.
- POST /api/claims — record factual claims and evidence.
- GET/POST /api/quotas — inspect/configure provider limits; paid state blocked in zero-spend mode.
- GET /api/audit — recent append-only audit events.
- POST /api/youtube/oauth/start — owner starts OAuth for one internal channel; returns Google authorization URL.
- GET /oauth/youtube/callback — public Google OAuth callback; validates and consumes one-time state, looks up the authorized YouTube channel, encrypts tokens and stores the channel mapping.
- GET /api/youtube/connections — reports connected channel identities without exposing tokens.
- GET /api/youtube/analytics?channel=kids&startDate=YYYY-MM-DD&endDate=YYYY-MM-DD — fetches per-video YouTube Analytics and stores snapshots for reconciled publications.
- POST /api/publications/reconcile — idempotently records a private YouTube upload against an eligible production job and holds it for publication review.
- POST /api/youtube/access-token — returns a short-lived access token to an authenticated trusted runner; refresh token remains encrypted in Worker/D1.
- POST /api/youtube/disconnect — deletes the selected channel's stored OAuth connection.

## OAuth runtime configuration
Worker variables: GOOGLE_CLIENT_ID, GOOGLE_REDIRECT_URI, DASHBOARD_ORIGIN. Worker secrets: GOOGLE_CLIENT_SECRET, OAUTH_ENCRYPTION_KEY, OWNER_API_TOKEN. The redirect URI must exactly match the Google OAuth client and point to the deployed Worker callback. The dashboard origin must be exact HTTPS Pages origin and must also appear in ALLOWED_ORIGINS.

## Media lifecycle
Intermediate media exists only in the ephemeral GitHub Actions runner workspace. The final MP4 is uploaded directly to YouTube using resumable chunks and explicit private visibility. D1 stores metadata, checksums and YouTube video IDs only. No R2/Supabase bucket or GitHub Actions artifact is required.

The renderer currently produces bounded text-led 720p scenes with audio-track support and QC; it is a tested foundation, not the finished cinematic/animated production pipeline. AI providers, automated source acquisition and script generation, voice generation, rich visual generation, complete analytics reporting, automated daily orchestration and public publishing are not yet complete.
