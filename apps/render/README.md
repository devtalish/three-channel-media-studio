# Ephemeral render worker

This is the render plane for the no-bucket architecture. Production rendering runs inside a fresh GitHub-hosted Ubuntu runner. The local workspace is temporary and is destroyed when the job ends.

## Contract

- Receive a validated job ID and immutable metadata manifest; never accept arbitrary shell commands.
- Create/download only allowlisted, rights-cleared assets into a job-specific temporary directory.
- Validate input size, media type, duration, codec and source rights before rendering.
- Render with pinned FFmpeg versions and deterministic templates.
- Produce MP4, thumbnail, captions, QC JSON, checksums and structured logs.
- Upload the finished MP4 directly to the correct YouTube channel using resumable upload and explicit private visibility.
- Persist only metadata, checksums and YouTube video ID in D1.
- Do not upload videos or media files as GitHub Actions artifacts.
- Do not depend on R2, Supabase Storage, Git LFS, Google Drive or a public file bucket.
- Clean the workspace on success and failure. If a job fails, regenerate temporary assets from durable job metadata.
- Enforce maximum runtime, disk use, output size, retries and concurrency. No GPU or paid compute is assumed.
- Never download or execute untrusted scripts, plugins or binaries.
