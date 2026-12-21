# API contract (v0.2)

All /api routes except /api/health require Authorization: Bearer <OWNER_API_TOKEN>. JSON responses are no-store. API errors are stable short codes; internal exceptions are not returned.

- GET /api/health — public deployment/configuration health (does not reveal secrets).
- GET /api/channels — channel registry.
- GET /api/status — job counts, provider quota state, global pause state.
- GET /api/jobs?limit=50&channel=kids — recent jobs.
- POST /api/jobs — creates a daily slot only when GLOBAL_PAUSED=false. Requires channel, YYYY-MM-DD localDate and Idempotency-Key (at least 8 chars).
- GET /api/jobs/:id — job plus artifact, claim and approval history.
- PATCH /api/jobs/:id — owner workflow-state/stage update. Completion is rejected unless stage is published.
- GET/POST /api/ideas — list and record channel ideas.\n- POST /api/assets — records an asset manifest and rights metadata; this does not upload the file.\n- POST /api/assets/:id/rights-review — manually approve/reject rights; approval requires license, commercial-use declaration and private proof object key.\n- POST /api/approvals — records reviewer decision for script, specialist, final_video, thumbnail_metadata or publication gate. Publication approval requires preceding approvals and cleared rights for every registered artifact.
- POST /api/claims — records factual claim and evidence references.
- GET/POST /api/quotas — inspect/configure provider limits. Paid provider state is rejected in ZERO_SPEND_ONLY mode.
- GET /api/audit — recent append-only audit events.

The current API is an authenticated owner-operated foundation, not yet a multi-user production service. It does not yet upload videos, call AI providers, render media, or publish. Those require later adapters and account-side OAuth/configuration. Do not expose OWNER_API_TOKEN to untrusted users or deploy the dashboard with an insecure origin allowlist.
