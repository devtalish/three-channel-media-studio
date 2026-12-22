# Product plan

## Goal
Build one cloud-first media operating system for three separately branded YouTube channels, targeting one finished video per channel per day. The cadence is a target, not permission to bypass quality, safety, rights, or verification.

## Channels
- **Islamic documentaries:** source-led educational documentaries; no visible human faces; no depiction of Prophets; exact Qur'an/hadith references; disputed matters escalated to knowledgeable human review.
- **Kids rhymes:** original lyrics, melody, music, characters, and animation; age-appropriate; scenes must match lyrics; human review of Made for Kids designation.
- **Discovery & motivation:** original mini-documentaries about people, ideas, technology, careers, and growth; factual claims verified; no copied scripts, footage, or distinctive creator expression.

## Full capability map
1. Channel registry, independent profiles, timezone, cadence and visual identity.
2. Topic discovery, source capture, deduplication, trend/context research, editorial calendar.
3. Original scripts, version history, source citations, claim extraction and fact-checking.
4. Islamic specialist review and kids safety review.
5. Storyboards with scene purpose, timing, narration/lyric alignment, visual and sound directions.
6. Asset generation/import with creator, source, license, commercial-use rights, attribution and provenance.
7. Voice, music, sound design, captions, thumbnail and metadata adapters.
8. CPU rendering via FFmpeg on ephemeral GitHub-hosted runners; no persistent media bucket and no local PC rendering.
9. QC: duration, resolution, black frames, missing media, audio peaks/loudness, subtitle timing, scene/lyric alignment, rights and policy checks.
10. Approval inbox with immutable reviewer events and artifact versions.
11. YouTube OAuth per channel, resumable private uploads, metadata, scheduling and reconciliation.
12. Analytics: impressions, CTR, views, average view duration, retention where available, watch time, subscribers gained, traffic sources, returning viewers where available.
13. Experiments for titles/thumbnails and editorial hypotheses.
14. Comment triage, spam filtering and sensitive-topic escalation; no spam replies.
15. Audit logs, job traces, retries, dead-letter handling, quota ledger, provider health, alerts.
16. Export, D1 backups, metadata retention and recovery; optional owner-controlled Drive archive may be added later.
17. Responsive operator dashboard and emergency pause/kill switch.

## Lifecycle
Idea -> research -> selection -> script -> claim verification -> specialist review -> storyboard -> assets/audio -> ephemeral render -> automated QC -> human approval -> private YouTube upload -> publication approval -> scheduled/public -> analytics -> learning loop.
Every transition has actor, timestamp, reason, and artifact version. Jobs are idempotent and resumable.

## Required approvals
Human approval for script, final video, thumbnail/metadata, and publication. Islamic and kids content always require specialist review. Initial YouTube uploads are private. Public release requires a separate approval.

## Success metrics
Operations: completion/on-time rate, queue age, retries, render time, provider failures, temporary disk use, quota use, cost per finished minute.
Editorial: correction rate, rights incidents, safety incidents, viewer satisfaction.
Growth: impressions, CTR, first-30-second retention, average view duration, completion, returning viewers, subscribers per 1,000 views. No metric overrides trust and safety.

## Budget truth
Three videos/day equals about 90/month. Free tiers are finite and may change. No one can guarantee unlimited AI generation, voice, GPU, rendering, storage, or egress at $0 indefinitely. The current repository is public, so standard GitHub-hosted runners are documented as free and unlimited for public repositories, but each runner has finite CPU, RAM, disk and job runtime and no GPU. The system must fail closed at provider/API limits and never silently upgrade, buy credits, or switch to paid providers.
