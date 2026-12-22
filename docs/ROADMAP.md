# Delivery phases and acceptance gates

## Implemented in the repository
- Product/channel specifications, editorial rules, D1 metadata schema and Cloudflare Worker control-plane foundation.
- Owner authentication, CORS, API routes for jobs/ideas/assets/rights/claims/approvals/quotas/audit, and sequential stage-transition checks.
- No-bucket media lifecycle: ephemeral runner workspace, D1 metadata only, direct private YouTube upload.
- FFmpeg CPU renderer for text-led channel-coloured 720p scenes, basic line wrapping, subtle motion, audio track, FFprobe checks, SHA-256 and cleanup.
- Editorial package validation for source evidence, Islamic source metadata, kids originality/safety and content fingerprints.
- Google OAuth start/callback, one-time state, YouTube channel identity lookup, AES-GCM token encryption and refresh.
- Bounded resumable YouTube uploader, manual private test-upload workflow and guarded editorial-package-to-private-upload workflow.
- Dashboard overview and per-channel YouTube connection controls.
- CI with Node tests, SQLite schema checks, workflow/TOML validation and actual FFmpeg integration render.

## Remaining phases
1. **Run current CI on latest head** — verify the final renderer motion/wrapping commit and fix any failures.
2. **Provision Cloudflare control plane** — owner creates D1 and Pages, sets exact CORS and secrets, deploys paused. No R2.
3. **Connect and verify YouTube channels** — owner configures Google OAuth Web client, connects all three channels and checks channel identities.
4. **Private upload acceptance** — owner runs one manual private test upload per channel; verify correct destination and Made for Kids declaration.
5. **Production content engine** — evidence-first research dossier validation and persistence are implemented. Still required: automated source capture, topic scoring/deduplication, script generation, claim extraction from scripts, citation verification against source contents, storyboard generation and version history.
6. **Provider adapters** — research providers and integrate only those whose current free-tier, commercial-use, privacy and rate-limit terms are verified. Add voice, image/video, music and caption generation. No free/unlimited assumptions.
7. **Visual production renderer** — editorial packages now pass channel validators and can be converted into renderer manifests. Still required: licensed/generated image sequences, motion graphics, original character animation for kids, narration timing, transitions, music ducking, subtitles and thumbnail generation. Current text-led renderer is not final quality.
8. **Production orchestration** — durable job runner, retries, idempotency, scheduling, provider usage ledger, concurrency, notifications, dead-letter handling and recovery.
9. **D1 publication reconciliation** — implemented optional job-linked private-upload reconciliation, idempotency checks and publication-review hold. Still required: automatic recovery for uncertain network outcomes and full orchestration integration.
10. **Approval dashboard** — script/claim/asset/final-video/thumbnail review, reviewer identity, preview, changes-requested workflow and publication lock.
11. **Analytics and experiments** — initial per-video YouTube Analytics adapter and D1 snapshots implemented for views, watch minutes, average view duration and subscriber gains/losses. Still required: live authorization test, broader metrics, full reporting/dashboard, matched-age comparisons and experiments.
12. **Operations and moderation** — backups/restore, alerting, comment triage, abuse/spam handling, incident response and audit retention.
13. **Controlled pilot** — one private video per channel, human review, then public release only after separate approval.
14. **Cadence scale-up** — measure real provider, render, review and upload capacity before enabling one daily video per channel.

## Non-negotiable launch gates
- No public publishing by default.
- No unreviewed Islamic or kids content.
- No unknown asset rights.
- No paid fallback, auto-top-ups or silent upgrades.
- No daily schedule until one full end-to-end private test succeeds for each channel.
- Three videos/day is a target, not a $0 guarantee.
