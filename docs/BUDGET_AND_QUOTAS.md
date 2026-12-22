# Zero-spend and quota policy

## Defaults
Global mode: `zero_spend_only`. Production: paused until owner setup and tests complete. Paid providers, paid plans, paid render farms and automatic top-ups are disabled. No silent fallback or upgrade.

## Storage model
- No R2 or other paid object-storage dependency.
- D1 stores metadata, not media binaries.
- Intermediate media exists only on the ephemeral GitHub Actions runner during a job.
- Final MP4 is uploaded directly to YouTube as private using resumable upload; its YouTube video ID and checksum are stored in D1.
- No Actions artifact is uploaded, so the artifact storage quota is not used.
- Optional Google Drive archive is a later opt-in feature with an owner-set storage cap. It is never required for production.

## Compute model
The repository is public. GitHub currently documents standard GitHub-hosted runners as free and unlimited for public repositories. The ubuntu-latest runner has 4 CPUs, 16 GB RAM and 14 GB SSD. This is CPU compute, not a GPU; every job is bounded by disk, memory, runtime, platform policy and available runner capacity. Recheck current GitHub terms before enabling schedules.

## Guardrails
Each provider must declare free/paid status, quota source, estimated units per job, commercial rights, and whether use can incur charges. Block if billing status or quota is unknown. Configure daily/monthly limits from the owner's actual account dashboards, not guesses. Concurrency and retries are bounded. At quota exhaustion, preserve durable state, pause and notify owner.

Track AI tokens, image/audio generation, render CPU minutes, temporary disk use, YouTube API quota, and monetary estimate. In zero-spend mode, any non-zero or unknown charge blocks the operation unless the owner explicitly authorizes it.

90 videos/month is the target, not a guarantee. Measure actual render duration, scenes, assets, narration minutes, output size, upload time and human review time. If the pipeline cannot meet quality or compute constraints, reduce complexity or pause cadence; never incur surprise costs.

Warn at configurable 70/85/95%; pause at 100% or provider hard limit. If usage cannot be measured, fail closed.
