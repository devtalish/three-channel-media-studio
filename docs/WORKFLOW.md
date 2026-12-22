# Production workflow

## Intended complete workflow
1. Scheduler proposes at most one slot per channel/date; checks global/channel pause, quotas, provider health, runner capacity and review backlog.
2. Research captures source title, publisher, URL, date, notes, reliability and supported claims. Respect terms and copyright.
3. Script is original and versioned. Every factual claim links to evidence or is marked opinion/uncertain/not checked.
4. Specialist review: Islamic source and disputed-interpretation check; kids safety, originality and audience classification.
5. Storyboard records scene purpose, duration, narration/lyric segment, visual description and sound directions.
6. Asset manifest records creator/provider, source, license, permitted use, attribution, proof and review status. Unknown rights block release.
7. GitHub Actions starts a fresh ephemeral runner. It creates/downloads temporary assets, audio, captions and thumbnails in the workspace.
8. FFmpeg renders an immutable snapshot; FFprobe validates codecs, dimensions, duration and audio. SHA-256 is recorded.
9. Upload final MP4 directly to YouTube with resumable chunks and explicit `privacyStatus=private`; D1 should store video ID and metadata.
10. Human checks story, facts, audio, visual continuity, captions, thumbnail and metadata. Islamic and children's videos require specialist approval.
11. Separate publication approval is required before public/scheduled release.
12. Analytics snapshots include source and observation window.

## Available manual production path\n\nA reviewed editorial package JSON can be stored in the repository and processed with **Actions → Manual editorial package to private YouTube upload**. The workflow checks that the selected channel matches the package, runs the channel editorial validator, renders one MP4 on an ephemeral runner, uploads it as private and removes temporary media. It requires explicit `yes` confirmation and the existing Worker/YouTube secrets. It does not generate research, narration, music or imagery; the current renderer is text-led. This is a controlled manual path, not the daily autonomous scheduler.\n\n## What currently works
- Editorial package validation and channel safety rules.
- FFmpeg text-led 720p renderer, audio track support, QC and temporary cleanup.
- Google OAuth connection, encrypted token storage and access-token refresh.
- Manual private test-upload workflow using chunked YouTube resumable upload.

## Not yet automated
Research discovery, AI script/voice/image/music generation, complete storyboard-to-rich-visual production, full asset-rights workflow, automatic scheduling, upload reconciliation into D1, approval preview UI, analytics ingestion and comment moderation remain future phases.

Temporary runner files are destroyed when the job ends. Failed work must be regenerated from durable metadata. Optional Drive archiving is not required.
