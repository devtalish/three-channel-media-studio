# Zero-spend and quota policy

## Defaults
Global mode: `zero_spend_only`. Production: paused until owner setup and tests complete. Paid providers, paid plans, paid render farms and automatic top-ups are disabled. No silent fallback or upgrade.

## Guardrails
Each provider must declare free/paid status, quota source, estimated units per job, commercial rights, and whether use can incur charges. Block if billing status or quota is unknown. Configure daily/monthly limits from the owner's actual account dashboards, not guesses. Reserve capacity for retries/reconciliation. Concurrency and retries are bounded. At quota exhaustion, preserve state, pause and notify owner.

Track AI tokens, image/audio generation, render CPU/GPU minutes, storage, egress, API requests, YouTube quota, and monetary estimate. In zero-spend mode, any non-zero or unknown charge blocks the operation unless the owner explicitly authorizes it.

90 videos/month is the target. Measure duration, scenes, generated assets, voice minutes, render minutes, file sizes, upload time and human review time. The tightest resource determines real capacity. If no sustainable free render capacity exists, reduce format complexity or pause cadence; never incur surprise costs.

Warn at configurable 70/85/95%; pause at 100% or provider hard limit. If usage cannot be measured, fail closed.
