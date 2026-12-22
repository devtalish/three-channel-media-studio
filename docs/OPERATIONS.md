# Operations runbook

## Emergency pause
Set Worker variable `GLOBAL_PAUSED=true` and redeploy. Disable scheduled workflows and revoke provider credentials if compromise is suspected. Production defaults to paused.

## Incident response
- Auth failure: verify secret binding and deployment environment; never print token.
- D1 unavailable/migration mismatch: pause job creation, back up before repair.
- Quota exhausted: pause that provider; preserve jobs; never switch to paid.
- Render failure: retain logs/manifest; retry transient failures only within max attempts.
- Upload uncertain: reconcile YouTube state using stored metadata before retrying; prevent duplicate publication.
- Rights/safety issue: block publication, quarantine asset, notify owner.
- Secret leak: revoke/rotate provider credential, redeploy, inspect audit history.

## Recovery
1. Stop new work.
2. Preserve logs and job state.
3. Determine affected channel and assets.
4. Restore from verified backup or replay idempotent operations.
5. Reconcile external state before retry.
6. Resume gradually with owner approval.

## Daily review
Queue age, paused/failed jobs, provider quotas, storage, failed QC, pending approvals, scheduled/published status, upload errors, and previous-day analytics.


## Ephemeral media recovery
Runner workspaces are temporary. If rendering or upload fails, do not look for a persistent MP4 in Cloudflare. Retry from the durable D1 job/manifest state and regenerate temporary assets. Reconcile YouTube before retrying an uncertain upload to prevent duplicates.
