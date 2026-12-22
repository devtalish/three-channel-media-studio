# Three-Channel Media Studio

A cloud-first production system for three independent YouTube channels: Islamic documentaries, children's rhymes, and discovery/motivation documentaries.

## Budget and storage
No R2, Supabase Storage, Git LFS, public media bucket or GitHub Actions artifact storage is required. D1 stores metadata only. GitHub Actions creates temporary media on an ephemeral CPU runner; FFmpeg renders the MP4; the final file uploads directly to YouTube as private. The repository is public to use the documented public-runner model. No GPU is assumed. Free AI/voice/image quotas are finite and may change; no automatic paid fallback is permitted.

## Implemented foundations
- Cloudflare Worker API with owner authentication, CORS, job/idea/asset/rights/claim/approval/quota/audit routes and sequential stage enforcement.
- D1 schema for three channel profiles, workflow state, rights, claims, approvals, publications, analytics snapshots, quota ledger and encrypted OAuth connection records.
- Dashboard with operations overview, idea/research workspace, per-video analytics panel, channel registry, quotas, audit events and per-channel YouTube connect/disconnect controls.
- Google OAuth start/callback, one-time state validation, YouTube channel identity lookup, AES-GCM token encryption and access-token refresh in Worker.
- FFmpeg render module: validated channel palettes, 1280×720 H.264 scenes, captions, audio-track support, FFprobe QC, SHA-256 and temporary workspace cleanup.
- Bounded YouTube resumable chunk uploader, manual private test-upload workflow, guarded editorial-package-to-private-upload workflow and optional idempotent D1 reconciliation of private uploads.
- Channel editorial validators for source evidence, Islamic source metadata, kids safety/originality and content fingerprints.
- Evidence-first research dossier validation and persistence for discovery facts, Islamic reference metadata and kids originality plans (validation only; not automated fact-checking).
- Editorial-package-to-renderer CLI bridge that runs channel safety validators before FFmpeg rendering.
- Per-video YouTube Analytics adapter and D1 snapshots for views, watch minutes, average view duration and subscriber gains/losses.
- CI and manual render smoke workflows.

## Not yet production-complete
The renderer currently uses text-led procedural scenes, not rich cinematic footage or character animation. No live AI/research/TTS/music/image providers are connected. AI-assisted research and script generation, richer storyboard/asset pipelines, full analytics reporting and dashboard visualization, comment moderation, automated daily orchestration, production-grade identity/RBAC and public publishing controls remain to be implemented and tested. Daily three-video output is a target, not a guarantee at $0.

## Start here
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Owner setup](docs/OWNER_SETUP.md)
- [API contract](docs/API_CONTRACT.md)
- [Budget policy](docs/BUDGET_AND_QUOTAS.md)
- [Security](docs/SECURITY.md)
- [Render worker](apps/render/README.md)
