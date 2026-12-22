# Deployment topology and rollout

## Environments
Use separate development and production Worker names, D1 databases, secrets and OAuth clients. Never point staging at production tokens. Production is globally paused until the full acceptance checklist passes.

## Cloudflare control plane
Worker handles small authenticated API requests and workflow state. D1 stores metadata and state only. No object-storage bucket is provisioned or required. Queue/Workflow bindings are optional and should be added only if current account limits and availability are verified.

## Render and media lifecycle
Use GitHub-hosted Ubuntu runners as ephemeral CPU render workers while the repository remains public. Render with FFmpeg, write temporary assets and MP4 to the runner workspace, upload the final MP4 directly to YouTube with private visibility and resumable transfer, write the YouTube video ID/checksum to D1, then let the runner workspace be destroyed. Do not upload MP4s as Actions artifacts. No GPU is assumed. Optional Drive archive can be considered later but is never a production dependency.

## Release sequence
1. CI green and schema migration tested.
2. Provision D1, Worker secrets and Pages; no R2 or payment method.
3. Deploy paused Worker and dashboard.
4. Verify owner auth, CORS, database, backup and quota controls.
5. Connect one test YouTube channel and verify its identity.
6. Render a synthetic sample on a GitHub runner and measure CPU, disk, output size and elapsed time.
7. Upload one private test video; reconcile status.
8. Test analytics read and Made for Kids settings.
9. Complete safety, rights and human-review drills.
10. Run controlled pilot, then measure actual capacity before enabling schedules.
