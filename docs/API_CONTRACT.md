# API contract (v0.3)

All /api routes except /api/health require Authorization: Bearer <OWNER_API_TOKEN>. JSON responses are no-store. API errors are stable short codes; internal exceptions are not returned.

- GET /api/health — public deployment/configuration health (does not reveal secrets); reports the ephemeral-runner-to-private-YouTube media mode.
- GET /api/channels — channel registry.
- GET /api/status — job counts, provider quota state, global pause state.
- GET /api/jobs?limit=50&channel=kids — recent jobs.
- POST /api/jobs — creates a daily slot only when GLOBAL_PAUSED=false. Requires channel, YYYY-MM-DD localDate and Idempotency-Key (at least 8 chars).
- GET /api/jobs/:id — job plus artifact, claim and approval history.
- PATCH /api/jobs/:id — owner workflow-state/stage update. Completion is rejected unless stage is published.
- GET/POST /api/ideas — list and record channel ideas.
- POST /api/assets — records an asset manifest and rights metadata. Accepts storageMode=ephemeral (default) or youtube_private with an 11-character YouTube video ID in storageRef. It never accepts an object-store key and never uploads media.
- POST /api/assets/:id/rights-review — manually approve/reject rights; approval requires license, commercial-use declaration and a proofReference URL/reference.
- POST /api/approvals — records reviewer decision for script, specialist, final_video, thumbnail_metadata or publication gate. Publication approval requires preceding approvals and cleared rights for every registered artifact.
- POST /api/claims — records factual claim and evidence references.
- GET/POST /api/quotas — inspect/configure provider limits. Paid provider state is rejected in ZERO_SPEND_ONLY mode.
- GET /api/audit — recent append-only audit events.

## Media lifecycle
Intermediate media exists only in the ephemeral GitHub Actions runner workspace. The final MP4 is uploaded directly to YouTube using resumable upload and explicit private visibility. D1 stores metadata, checksums and YouTube video IDs only. No R2/Supabase bucket, GitHub Actions artifact or persistent media store is required. Optional Drive archiving is not implemented and is not required.

The current API is an authenticated owner-operated foundation, not yet a multi-user production service. It does not yet orchestrate the full production pipeline, call real AI providers, render final channel videos, complete OAuth, or publish. Do not expose OWNER_API_TOKEN to untrusted users or deploy the dashboard with an insecure origin allowlist.
