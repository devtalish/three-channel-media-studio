# Production workflow

1. Scheduler proposes at most one slot per channel/date; checks global/channel pause, quotas, provider health, runner capacity and review backlog.
2. Research records query, retrieval time, source title/publisher/URL/date, notes, reliability and supported claims. Respect terms and copyright; no access-control bypass.
3. Script is original and versioned. Every factual claim links to evidence or is marked opinion/uncertain/not checked.
4. Specialist review: Islamic source and disputed-interpretation check; kids safety, originality and audience classification.
5. Storyboard records scene purpose, duration, narration/lyric segment, visual description and audio cue.
6. Asset manifest records creator/provider, source, license, permitted use, attribution, proof and review status. Unknown rights block release.
7. GitHub Actions starts a fresh ephemeral runner. It creates/downloads temporary assets, audio, captions and thumbnails in the workspace; no persistent bucket is used.
8. Render immutable snapshot with FFmpeg; validate duration, resolution, codecs, audio peaks, black frames, file size and checksums.
9. Upload final MP4 directly to YouTube with resumable upload and `privacyStatus=private`; persist only video ID and metadata in D1. Do not omit privacyStatus (YouTube defaults can be public).
10. Human checks story, facts, audio, visual continuity, captions, thumbnail and metadata. Islamic and children's videos require specialist approval.
11. Separate publication approval is required before public/scheduled release.
12. Analytics snapshots include source and observation window. Compare like-for-like windows; don't infer causality from correlation.

Temporary runner files are destroyed when the job ends. If a job fails before YouTube upload, recreate temporary media from durable job metadata on retry. Optional Drive archiving is a separate opt-in step.
