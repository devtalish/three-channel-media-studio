# Architecture

```text
Operator browser -> Cloudflare Pages dashboard -> Cloudflare Worker API
                                           -> D1 metadata/workflow state
                                           -> private R2 media objects
                                           -> Queue/Workflow (if eligible and within verified limits)
                                           -> provider adapters (optional, quota-guarded)
                                           -> bounded external render worker (FFmpeg/Remotion)
                                           -> YouTube Data API + Analytics API
GitHub Actions -> CI, schema validation, bounded maintenance only
```

## Responsibility boundaries
- Worker is the control plane: auth, state transitions, approval, quota checks, scheduling requests, health. Never render long videos or proxy large media in request handlers.
- D1 stores metadata, job state, approvals, claims, rights, quotas, analytics snapshots and audit events.
- R2 stores scripts, source captures, assets, audio, renders, captions, thumbnails and immutable publication snapshots. Buckets private; short-lived signed URLs.
- Queue/workflow handles async steps with idempotency, bounded retries, backoff and dead-letter handling.
- Render worker is separate bounded compute. FFmpeg/Remotion run there; Cloudflare Workers are not video renderers. GitHub runners are not assumed to be unlimited or GPU-enabled.
- Dashboard is an operator console; API/database own truth.
- YouTube OAuth credentials are isolated per channel and stored only in protected runtime secrets/encrypted storage.

## Security boundaries
Browser is untrusted. Never ship API secrets in dashboard code. Public GitHub source contains no secrets, private media, personal data, or unlicensed assets. Verify channel identity during OAuth. Least-privilege scopes. Redact logs. Encrypt refresh tokens if persisted.

## Reliability
Unique channel/date/slot constraint prevents duplicate daily jobs. Idempotency keys protect retries and uploads. Retry transient errors only; invalid credentials, policy failures and quota exhaustion require owner action. Reconcile YouTube state before retrying uncertain uploads. Store UTC timestamps and explicit channel timezone.
