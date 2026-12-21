# Delivery phases and acceptance gates

0. **Specification and risk baseline** — channel profiles, workflow, architecture, budget/security policies. Exit: owner agrees editorial and privacy settings.
1. **Secure foundation** — repository, D1 schema, authenticated Worker skeleton, dashboard shell, CI, deployment templates. Exit: tests/schema pass; unauthenticated owner routes reject; no secrets in source.
2. **Cloud wiring** — Cloudflare D1, private R2, Worker secrets, Pages; queues only if account limits allow. Exit: health/database checks, quota visibility, pause switch.
3. **Editorial engine** — idea intake, source capture, deduplication, script versions, claims and review states. Exit: unsupported factual claims cannot pass review.
4. **Asset/audio pipeline** — storyboard, asset manifest, voice/music/visual adapters, rights registry, captions. Exit: every asset has rights status; channel-specific restrictions enforced.
5. **Rendering and QC** — bounded render worker, FFmpeg/Remotion templates, artifact storage, machine QC. Exit: synthetic test render and failure tests pass.
6. **YouTube integration** — OAuth per channel, resumable private upload, metadata, Made for Kids setting, reconciliation. Exit: private test upload and duplicate prevention.
7. **Analytics** — Data/Analytics API ingestion, reports, experiments. Exit: source/time-window metadata and missing-data handling.
8. **Moderation and operations** — comment triage, alerts, backups, restore drills. Exit: sensitive issues escalate; kill switch tested.
9. **Controlled pilot** — one draft/private video per channel; then human-approved publishing. Exit: sustained quality, rights, safety and quota evidence.
10. **Cadence optimization** — approach 1/day/channel only after measured resource capacity. Exit: 30-day operating evidence and no unapproved spending.

Never promise viral growth, unlimited free compute, or guaranteed daily output at $0. No automatic paid fallback. No unreviewed religious or children's publishing.
