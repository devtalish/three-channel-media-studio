# Architecture

```text
Operator browser -> Cloudflare Pages dashboard -> Cloudflare Worker API -> D1 metadata/workflow/OAuth state
Google OAuth -> Worker callback -> AES-GCM encrypted access/refresh tokens in D1
GitHub Actions runner -> channel manifest -> FFmpeg scenes -> FFprobe QC -> direct resumable private YouTube upload
```

## Media storage
No permanent media bucket. D1 stores jobs, ideas, claims, artifact metadata, rights evidence, approvals, OAuth state/credentials, YouTube IDs and analytics. It never stores video binaries. Temporary assets and MP4 files live only on the GitHub Actions runner. The final MP4 is uploaded directly to YouTube with private visibility. Runner workspace is removed after the job.

## Control plane
Cloudflare Worker handles authenticated owner API calls, D1 state, OAuth callback, token encryption/refresh, quotas and approval checks. It does not render or proxy large files. D1 is metadata-only.

## Execution plane
GitHub Actions runs bounded CPU jobs on trusted main-branch code. The render module uses FFmpeg to create 1280×720 H.264 scenes, concatenate them, add audio, run FFprobe QC and compute SHA-256. The current template is text-led and intentionally not described as cinematic AI video generation. Rich image/video/voice providers remain separate adapters requiring verified terms and quotas. No GPU is assumed.

## YouTube
OAuth is per internal channel. State is random, hashed and expires after 10 minutes. Access and refresh tokens are AES-GCM encrypted using a Worker secret. The runner requests a short-lived access token through the authenticated Worker endpoint; refresh tokens never leave the Worker. Resumable uploads send bounded chunks and use private visibility by default. Verify displayed channel identity before using it.

## Security
Public source repository: no private media, channel credentials, personal data or secrets. Secret-bearing workflows only on trusted main branch. Least-privilege scopes. CORS allowlist exact HTTPS dashboard origin. Human approval before public publication. Kids and Islamic content require specialist review.

## Reliability
Unique daily slot and idempotency constraints prevent duplicate jobs. Retries are bounded. Runner files are ephemeral; failed media must be regenerated from durable metadata. Reconcile YouTube before retrying uncertain uploads. Global pause and zero-spend flags default on.
