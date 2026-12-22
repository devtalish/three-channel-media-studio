# Architecture

```text
Operator browser -> Cloudflare Pages dashboard -> Cloudflare Worker API -> D1 metadata/workflow state
GitHub Actions (public standard runner) -> research/script/assets -> FFmpeg render in ephemeral workspace -> YouTube resumable upload (private)
Optional later: Google Drive OAuth archive chosen by owner; never required for production
```

## Core design: no permanent media bucket
- D1 stores ideas, jobs, stage transitions, artifact metadata, hashes, rights evidence references, approvals, quotas, publication IDs and analytics. It does not store video binaries.
- Every production run receives a fresh GitHub-hosted Ubuntu runner. Temporary assets, audio, captions, thumbnails and MP4 renders live only in that runner's workspace.
- The render job uploads the finished MP4 directly to YouTube through the resumable upload API with `privacyStatus=private`. It records the YouTube video ID and checksum in D1, then deletes its temporary workspace when the runner is destroyed.
- If a run fails before upload completes, it retries from the last durable stage metadata and regenerates temporary files. Temporary files do not survive between runners.
- No R2, Supabase Storage, Git LFS, Actions artifacts, or public file bucket is required.
- Google Drive may be added later as an optional owner-controlled archive. Its quota is finite; archive failure must never block private YouTube upload or trigger a paid upgrade.

## Responsibility boundaries
- Worker is the control plane: auth, state transitions, approval, quota checks, scheduling requests, health. Never render long videos or proxy large media in request handlers.
- GitHub Actions is the bounded execution plane. The repository is currently public, so standard GitHub-hosted runners are documented as free and unlimited for public repositories. Runner capacity is finite per job (4 CPUs, 16 GB RAM and 14 GB SSD for ubuntu-latest); no GPU is assumed. Use only trusted default-branch schedules/manual dispatch, minimal token permissions, and never run secret-bearing workflows on untrusted pull requests.
- D1 stores metadata and state only; use migrations for schema changes.
- FFmpeg handles deterministic CPU rendering. The first renderer should use original SVG/vector scenes, motion, captions, narration and music assembled from rights-cleared assets. Heavy generative inference is not assumed to be free.
- YouTube OAuth credentials are isolated per channel and stored only in GitHub Actions secrets until a dedicated encrypted token vault is implemented.
- Dashboard is an operator console; API/database own truth.

## Security boundaries
Browser is untrusted. Never ship API secrets in dashboard code. Public GitHub source contains no secrets, private media, personal data, or unlicensed assets. Secret-bearing workflows run only from trusted main-branch code. Verify channel identity during OAuth. Least-privilege scopes. Redact logs.

## Reliability
Unique channel/date/slot constraint prevents duplicate daily jobs. Idempotency keys protect retries and uploads. Retry transient errors only; invalid credentials, policy failures and quota exhaustion require owner action. Reconcile YouTube state before retrying uncertain uploads. Store UTC timestamps and explicit channel timezone.
