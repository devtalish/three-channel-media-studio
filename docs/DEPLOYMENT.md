# Deployment topology and rollout

## Environments
Use separate development and production Worker names, D1 databases, R2 buckets, secrets and OAuth clients. Never point staging at production tokens or media. Production is globally paused until the full acceptance checklist passes.

## Cloudflare control plane
Worker handles small authenticated API requests and workflow state. D1 stores metadata. R2 stores private objects. Queue/Workflow bindings are optional until the account's actual free limits and availability are checked. Never stream long render output through Worker memory.

## Render plane
Use a separately deployed bounded worker running FFmpeg/Remotion. It must accept a job ID and immutable input manifest, enforce max duration/file size/concurrency/time, upload artifacts to private storage, return checksums and logs, and be idempotent. Do not deploy a renderer until compute is confirmed free and commercially permitted. If no sustainable free compute exists, render capacity is a hard blocker to 3/day at $0.

## Release sequence
1. CI green and schema migration tested.
2. Provision D1/R2 and secrets; verify bindings.
3. Deploy paused Worker and dashboard.
4. Verify owner auth, CORS, database, backup and quota controls.
5. Connect one test YouTube channel and verify its identity.
6. Upload one private test video; reconcile status.
7. Test analytics read and Made for Kids settings.
8. Complete safety, rights and human-review drills.
9. Run controlled pilot, then measure actual capacity before enabling schedules.
