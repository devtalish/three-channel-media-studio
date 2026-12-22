# Three-Channel Media Studio

Cloud-first production and publishing system for three independently branded YouTube channels:
- **Islamic documentaries** — source-led, carefully verified, no visible human faces.
- **Children's rhymes and animation** — original age-appropriate songs, characters, and visuals.
- **Motivational / discovery documentaries** — original, fact-checked stories about people, ideas, technology, careers, and growth.

The platform shares infrastructure and workflow orchestration while keeping channel identity, policies, assets, prompts, analytics, and publishing settings isolated.

> **Budget truth:** this project is designed to operate within free tiers and to stop safely at quota boundaries. No provider's free tier is unlimited or guaranteed permanent. Three completed videos every day, indefinitely, cannot be guaranteed at $0. The system must never silently upgrade, purchase credits, or switch to a paid provider.

## Current status

The repository contains the product and architecture specifications, channel policies, D1 schema, authenticated Worker API, dashboard, CI, operational runbooks, editorial/rights gates, and deployment guidance. A tested module batch adds sequential production-stage planning, strict stage-transition and quota guards, ephemeral-media lifecycle metadata, opt-in free-tier provider adapters, and a YouTube resumable-upload session helper with private-by-default metadata. These are foundations, not a running production pipeline: provider adapters are not connected to real services, OAuth/token storage and channel authorization are not implemented, rendering is not implemented, and analytics ingestion/scheduling are not implemented. Do not deploy or enable publishing until those integrations and security reviews are complete.

## Product principles

1. Cloud-first: no local GPU, local inference, or desktop rendering requirement.
2. Human approval before any public upload; private staging is the initial default.
3. Original scripts, music, characters, visuals, and thumbnails; record asset provenance and license.
4. Islamic claims require traceable sources and specialist review when disputed or sensitive.
5. Children's content receives stricter safety, originality, and Made for Kids checks.
6. All jobs are idempotent, observable, retry-bounded, and resumable.
7. Explicit quotas and cost ceilings; paid services disabled unless the owner deliberately enables them.
8. Channel-specific data and credentials are isolated.
9. Analytics inform experiments; no fake engagement, spam, or misleading metadata.
10. Every production artifact has a status, version, provenance, and audit trail.

## Read this first

- [Product and architecture plan](docs/PRODUCT_PLAN.md)
- [System architecture](docs/ARCHITECTURE.md)
- [Delivery phases and acceptance criteria](docs/ROADMAP.md)
- [Security and secrets](docs/SECURITY.md)
- [Zero-cost operating model and quota policy](docs/BUDGET_AND_QUOTAS.md)
- [Production workflow](docs/WORKFLOW.md)
- [Agent roles and permission contracts](docs/AGENT_SYSTEM.md)
- [Channel content playbooks and anti-repetition](docs/CHANNEL_CONTENT_PLAYBOOKS.md)
- [Cloudflare deployment checklist](docs/DEPLOYMENT_CLOUDFLARE.md)
- [API contract](docs/API_CONTRACT.md)
- [Editorial and technical QC](docs/EDITORIAL_QC.md)
- [Analytics specification](docs/ANALYTICS_SPEC.md)
- [Deployment topology](docs/DEPLOYMENT.md)
- [Privacy and retention](docs/PRIVACY_AND_RETENTION.md)
- [Channel policies](channels/README.md)
- [Operations runbook](docs/OPERATIONS.md)
- [Owner setup checklist](docs/OWNER_SETUP.md)

## Planned stack

- Cloudflare Workers: API and orchestration endpoints.
- Cloudflare D1: relational metadata and workflow state only.
- GitHub Actions: ephemeral CPU render and production workers while this repository remains public; no media artifacts are retained by Actions.
- FFmpeg: open-source CPU rendering in a fresh runner workspace.
- Media lifecycle: temporary assets and final MP4 are created in the runner; final MP4 uploads directly to YouTube as private through resumable upload. D1 stores metadata, hashes and YouTube video IDs only.
- Optional later archive: Google Drive, only if the owner explicitly requests it; it is not required for production.
- Provider adapters: AI, voice, image, music, and research providers are optional capabilities, each with explicit quota and cost metadata.
- YouTube Data API: OAuth-based upload and channel analytics, with human approval gates.

The repository is currently public. GitHub documents standard public-repository runners as free and unlimited, with 4 CPUs, 16 GB RAM and 14 GB SSD on ubuntu-latest. This is not a GPU, SLA or unlimited disk. If the repository becomes private, runner billing assumptions change and must be reviewed before any render job runs.

## Safety defaults

- Publishing disabled until OAuth is configured and an owner explicitly enables it.
- Public publishing disabled by default.
- Human approval required for scripts, final video, thumbnail, and publish action.
- Islamic and children's content always require human approval.
- No secrets in Git, GitHub Actions logs, client-side dashboard code, or public configuration.
- No provider call if its configured budget/quota guard rejects the job.
- If a service is unavailable or quota is exhausted, queue or pause work; do not spend money to recover.

## Development

See [docs/OWNER_SETUP.md](docs/OWNER_SETUP.md) for the manual account connections that only the repository owner can authorize. See [docs/OPERATIONS.md](docs/OPERATIONS.md) for health checks, failure handling, backups, and recovery.
