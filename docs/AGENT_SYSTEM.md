# Agent system design

Agents are bounded workflow roles, not autonomous bots with unrestricted credentials. Each role receives a typed input manifest, returns a typed output plus evidence/provenance, and has no permission to publish or spend. The orchestrator owns state transitions and quotas.

## Roles and responsibilities
1. **Media Director** — selects an approved brief, assigns the workflow, enforces channel policy and capacity.
2. **Researcher** — gathers source records and research notes; never treats search snippets as final evidence.
3. **Inspiration Analyst** — studies broad audience/format patterns and proposes original angles; no copying scripts, footage or signature expression.
4. **Scriptwriter** — drafts original narration/lyrics from approved briefs and source bundles.
5. **Fact Checker** — extracts factual claims, attaches evidence and marks supported/contradicted/uncertain/opinion.
6. **Islamic Verifier** — checks Qur'an/hadith references, attribution, grading and disputed interpretations; qualified human remains final authority.
7. **Kids Safety Reviewer** — checks age suitability, originality, safety and audience designation.
8. **Visual Director** — creates scene-by-scene visual plans with continuity, camera/motion and narration alignment.
9. **Asset Producer** — selects/generates only permitted assets and creates provenance/license manifests.
10. **Voice Director** — selects voice, pacing, pronunciation and delivery; voice rights and provider terms must be recorded.
11. **Music/Sound Producer** — creates or sources original/licensed music and sound; records composition and recording rights.
12. **Animation Director** — plans motion, character continuity and lyric/action synchronization.
13. **Editor/Render Worker** — assembles immutable timelines and exports bounded outputs; no model or API credentials needed in render process.
14. **Thumbnail Designer** — creates accurate, legible, original thumbnails that do not misrepresent the content.
15. **SEO/Metadata Specialist** — writes accurate title, description, chapters, tags and captions; no keyword stuffing.
16. **Quality Controller** — runs automated technical/editorial checks and returns evidence-backed pass/warn/fail.
17. **Publishing Manager** — prepares private upload metadata and schedules only after explicit human approval.
18. **Community Manager** — classifies comments and drafts replies; no spam, harassment, sensitive advice or unreviewed religious answers.
19. **Analytics Analyst** — reads YouTube metrics, compares matched windows and proposes experiments without claiming causality from correlation.

## Standard agent contract
Every execution must record:
- job ID, channel ID, role, prompt/policy version and model/provider version;
- input artifact IDs and content hashes;
- output artifact ID and schema version;
- source/evidence references and uncertainty;
- provider, quota units, estimated cost and actual usage where available;
- start/end timestamps, attempt, status and structured error;
- human reviewer and approval event where required.

## Permission model
- Research, script and design agents can create drafts only.
- Fact-check and specialist roles can annotate/recommend, not self-approve sensitive content.
- Asset producer cannot mark its own rights as approved.
- Render worker can read approved manifests and write outputs only.
- Publishing manager can upload private staging only after required gates; public release requires a separate owner approval.
- No agent can change billing, buy credits, upgrade plans, or bypass quota blocks.
- No agent can disable the global pause.

## Failure and retry
Use idempotency keys per job/stage/input hash. Retry transient network/provider failures with bounded exponential backoff and jitter. Do not retry policy violations, unsupported claims, rights failures, invalid credentials or exhausted quotas automatically. Preserve intermediate artifacts and evidence for safe resumption.
