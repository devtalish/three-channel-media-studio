# Delivery roadmap — execution phases

This roadmap is the single execution checklist. A phase is complete only when its acceptance criteria pass; code presence or a successful syntax test alone is not enough. No phase may silently introduce paid services, paid fallbacks, R2, or public publishing.

## Operating targets and constraints
- Three separate channels: Islamic documentaries, children's rhymes/animation, and discovery/motivation documentaries.
- Target cadence: one video per channel per day (three/day), subject to measured quality, review, provider quotas and runner capacity.
- Cloud-first: GitHub-hosted runners and Cloudflare control plane; no local GPU or local AI inference requirement.
- Zero-spend default: no R2, paid API dependency, auto-top-up, paid fallback or billing activation. If a free service cannot reliably support the workload, stop and ask before changing the architecture.
- Human approval is mandatory for Islamic references, children's safety, factual claims, asset rights and final public release.
- Public publishing and daily schedules remain disabled until the pilot gates pass.

## Phase 0 — Foundation and CI baseline
**Status: code foundation present; latest CI passed.**

Present:
- Cloudflare Worker control plane, D1 schema, owner-authenticated API, CORS and paused/zero-spend defaults.
- GitHub Actions CI, deployment workflow, manual private test upload and editorial-package private-upload workflow.
- Channel policy/playbook documents, editorial validation, evidence-first research dossier validation and persistence.
- Google OAuth start/callback, encrypted token storage/refresh and YouTube channel identity lookup.
- CPU/FFmpeg text-led renderer, validation, checksums, cleanup and resumable private YouTube uploader.
- Private-upload reconciliation and initial YouTube Analytics adapter/D1 snapshots.
- Dashboard overview, channel connection controls, research workspace and analytics panel.

Latest verified CI run: [51138209300](https://github.com/devtalish/three-channel-media-studio/actions/runs/51138209300), successful at commit `2a6628b8648e7491babca8dfa65ca896c9264efa`.

Exit criteria:
- CI passes on the latest main commit after each batch.
- No unresolved critical/high security or data-integrity defects.
- D1 migration and Worker deployment are verified in the actual Cloudflare account.

## Phase 1 — Live control plane and channel connections
**Status: requires owner-side setup and live verification.**

Engineering tasks:
- Confirm deployed Worker version and health/status endpoints.
- Confirm production D1 migration and seed rows.
- Verify exact Pages origin/CORS and owner authentication.
- Review Worker secrets, OAuth callback and encryption configuration; never expose secrets in logs.

Owner gates:
- Confirm Pages URL and Worker URL.
- Run the manual Worker/D1 deployment after GitHub secrets are set.
- Set Worker secrets and Google OAuth configuration.
- Enable YouTube Data API v3 and YouTube Analytics API.
- Connect all three intended YouTube channels and verify each returned channel ID/title.

Exit criteria:
- Live health/status and database-backed routes pass.
- All three channel identities are verified.
- OAuth refresh and analytics scope work without exposing credentials.
- Global pause and zero-spend guards remain active.

## Phase 2 — Editorial intelligence and content engine
**Status: validation foundation present; generation and evidence verification remain.**

Build:
- Source acquisition adapters with source URL, publisher, publication date, capture time and content hash.
- Topic discovery, relevance scoring, deduplication and channel-specific topic queues.
- Script generation with structured scene/claim/source relationships and version history.
- Claim extraction and claim-to-source linking; reject unsupported claims.
- Islamic specialist workflow for Qur'an/hadith references, grading/source metadata and mandatory qualified review.
- Kids originality, age suitability, safeguarding, educational value and no-copying checks.
- Discovery documentary fact checks, uncertainty labels and balanced context.
- Structured storyboards and per-scene asset requirements.

Exit criteria:
- Every factual claim has inspectable evidence.
- Islamic references cannot pass without the required source metadata and human sign-off.
- Kids scripts pass originality and child-safety checks.
- Revision history and reviewer decisions are retained.
- No AI-generated script is treated as verified merely because a model produced it.

## Phase 3 — Zero-spend provider integrations
**Status: not production-complete.**

Build provider adapters behind strict interfaces for:
- Research/search and source capture.
- Text-to-speech/narration.
- Image/video generation or properly licensed stock media.
- Original music/sound effects and caption/transcription.
- Thumbnail assets and metadata assistance.

Before enabling any provider:
- Verify current free-tier quota, commercial-use rights, attribution, privacy, data retention, geographic access and rate limits.
- Enforce hard per-provider and per-channel quotas with preflight checks.
- Fail closed when quota is unavailable; never silently switch to paid services.
- Record provenance and rights evidence for every asset.

Exit criteria:
- Provider tests use mocked responses and at least one permitted real free-tier test where available.
- All assets have source/provenance and usage-rights records.
- A quota breach blocks generation before a billable request can occur.
- If the required quality/volume cannot be achieved for free, report the limitation rather than promise 3/day.

## Phase 4 — Broadcast-quality media pipeline
**Status: current renderer is a text-led foundation, not final video quality.**

Build:
- Scene-based video assembly with approved visual assets, motion graphics and channel-specific art direction.
- Kids original characters and animation; no generic slideshow output.
- Documentary visuals, maps/charts where supported, archival/source labels and readable on-screen references.
- Narration timing, pronunciation review, subtitles, transitions, sound design and music ducking.
- Thumbnail generation, title/description/tags and channel-specific metadata.
- Multi-resolution/codec/bitrate/audio loudness validation and final media QC.
- Temporary media lifecycle on ephemeral runners; upload directly to YouTube and clean up.

Exit criteria:
- A human reviewer considers the result publishable for each channel.
- No copyrighted or unlicensed asset enters the final render.
- Audio, captions, visuals and script stay synchronized.
- Output is validated before upload; no persistent media bucket is required.

## Phase 5 — Orchestration and reliability
**Status: manual workflows exist; autonomous orchestration remains.**

Build:
- Durable job state machine and queue with idempotency keys.
- Daily topic-to-script-to-approval-to-render-to-upload workflow.
- Retry/backoff, timeout, cancellation, dead-letter and uncertain-upload recovery.
- Per-channel scheduling and concurrency controls.
- Quota reservation/accounting before every external request.
- Job leases, duplicate prevention, checkpoints and safe resume after runner failure.
- Notifications for approvals, failures, quota stops and completed uploads.
- Global kill switch and per-channel pause.

Exit criteria:
- Re-running or retrying a job cannot create duplicate uploads or duplicate billable requests.
- Failed jobs recover from durable checkpoints.
- Quotas are enforced under concurrency.
- Schedule remains off until the private pilot passes.

## Phase 6 — Approval, analytics and operations
**Status: partial analytics/API and dashboard foundation exists.**

Build:
- Dashboard review queues for topic, sources, script, claims, assets, thumbnail and final video.
- Preview, approve, reject, request changes and reviewer identity/audit history.
- Publication lock: no public upload without explicit approval.
- Complete analytics reporting: views, watch time, retention, impressions, CTR and subscribers where APIs provide them.
- Date/channel/video comparisons and reporting windows; avoid misleading comparisons across unequal video ages.
- Comment moderation triage, spam/abuse handling and escalation; no autonomous sensitive replies.
- D1 backups, restore drills, monitoring, alerting, incident procedures and retention policy.

Exit criteria:
- Reviewer actions are auditable and enforced server-side.
- Analytics are live-tested against the actual connected channels.
- Restore and incident-response drills pass.
- No public publish can bypass the approval lock.

## Phase 7 — Controlled pilot and scale-up
**Status: not started.**

1. Produce one complete private video for each channel.
2. Review evidence, rights, safety, script, audio, visuals, captions, thumbnail and metadata.
3. Verify destination channel and Made for Kids setting for the kids channel.
4. Test analytics and upload reconciliation.
5. Run a limited pilot with human approval and measure cost, time, failure rate and quality.
6. Only then enable public publishing and increase cadence gradually.

Exit criteria:
- One end-to-end private run passes independently for each channel.
- No unresolved critical/high defects.
- Real provider capacity supports the proposed schedule without paid fallbacks.
- Three videos/day is enabled only if measured throughput and human review capacity support it.

## Immediate execution order
1. Finish Phase 1 deployment and live channel verification (owner gates are unavoidable).
2. In parallel, build Phase 2 editorial/content engine in large tested batches.
3. Research and qualify Phase 3 providers before implementing integrations.
4. Build Phase 4 media pipeline against approved provider interfaces.
5. Complete Phase 5 orchestration, then Phase 6 approvals/operations.
6. Run Phase 7 pilot before public scheduling.

**Definition of done:** all phase exit criteria pass in the deployed environment. A green CI run is necessary, but it is not proof of production readiness.
