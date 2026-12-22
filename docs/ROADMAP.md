# Delivery phases and acceptance gates

0. **Specification and risk baseline** — channel profiles, workflow, architecture, budget/security policies. Exit: owner agrees editorial and privacy settings.
1. **Secure foundation** — repository, D1 schema, authenticated Worker skeleton, dashboard shell, CI, deployment templates. Exit: tests/schema pass; unauthenticated owner routes reject; no secrets in source.
2. **Cloud control-plane wiring** — Cloudflare D1, Worker secrets and Pages. Exit: health/database checks, quota visibility, pause switch. No R2 or storage payment method.
3. **Ephemeral execution plane** — GitHub Actions workflow on trusted main-branch schedule/manual dispatch; bounded workspace, FFmpeg install, no artifacts, least permissions. Exit: runner creates synthetic test MP4, checks output and cleans workspace.
4. **Editorial engine** — idea intake, source capture, deduplication, script versions, claims and review states. Exit: unsupported factual claims cannot pass review.
5. **Asset/audio pipeline** — storyboard, asset manifests, voice/music/visual adapters, rights registry, captions. Exit: every asset has rights status; channel-specific restrictions enforced; intermediate files remain ephemeral.
6. **Rendering and QC** — CPU FFmpeg templates and media QC. Exit: synthetic test render and failure tests pass within runner disk/memory/time limits.
7. **YouTube integration** — OAuth per channel, resumable private upload, metadata, Made for Kids setting, reconciliation. Exit: private test upload and duplicate prevention.
8. **Optional archive** — consider Google Drive only if owner requests it; enforce account quota and make archive failures non-blocking.
9. **Analytics** — Data/Analytics API ingestion, reports, experiments. Exit: source/time-window metadata and missing-data handling.
10. **Moderation and operations** — comment triage, alerts, backups, restore drills. Exit: sensitive issues escalate; kill switch tested.
11. **Controlled pilot** — one draft/private video per channel; then human-approved publishing. Exit: sustained quality, rights, safety and quota evidence.
12. **Cadence optimization** — approach 1/day/channel only after measured resource capacity. Exit: 30-day operating evidence and no unapproved spending.

Never promise viral growth, unlimited free AI generation, or guaranteed daily output at $0. No automatic paid fallback. No unreviewed religious or children's publishing.
