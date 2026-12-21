# Production workflow

1. Scheduler proposes at most one slot per channel/date; checks global/channel pause, quotas, provider health, capacity and review backlog.
2. Research records query, retrieval time, source title/publisher/URL/date, notes, reliability and supported claims. Respect terms and copyright; no access-control bypass.
3. Script is original and versioned. Every factual claim links to evidence or is marked opinion/uncertain/not checked.
4. Specialist review: Islamic source and disputed-interpretation check; kids safety, originality and audience classification.
5. Storyboard records scene purpose, duration, narration/lyric segment, visual description and audio cue.
6. Asset manifest records creator/provider, source, license, permitted use, attribution, proof and review status. Unknown rights block release.
7. Render immutable snapshot on bounded compute; validate output and persist manifest.
8. QC reports pass/warn/fail with evidence. Human checks story, facts, audio, visual continuity, captions, thumbnail and metadata.
9. Upload private using resumable upload; persist session securely; reconcile YouTube video ID.
10. Separate approval required before public/scheduled release.
11. Analytics snapshots include source and observation window. Compare like-for-like windows; don't infer causality from correlation.
