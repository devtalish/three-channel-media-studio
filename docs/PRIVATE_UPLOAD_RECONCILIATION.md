# Private upload reconciliation

The render uploader accepts an optional `STUDIO_JOB_ID`. When supplied, a successful YouTube upload is followed by an authenticated call to `POST /api/publications/reconcile`.

The endpoint:
- accepts only `privacyStatus: "private"`;
- checks the job UUID and channel identity;
- enforces `madeForKids: true` only for the kids channel;
- accepts jobs only at `private_upload` or already reconciled `publication_review`;
- records the YouTube video ID in D1 and moves the job to `publication_review` / `needs_review`;
- is idempotent for the same job/video pair and rejects conflicting IDs;
- never changes privacy to public.

If the upload succeeds but reconciliation fails, the CLI prints `UPLOAD_SUCCEEDED_RECONCILIATION_FAILED` and the video ID. Do not blindly retry the upload: reconcile the existing video ID first to avoid duplicate uploads.

The existing manual synthetic test-upload workflow leaves `job_id` blank by default, so it remains a private smoke test and does not create a production job record. A production orchestrator must supply a real job ID after advancing that job through its required stages.
