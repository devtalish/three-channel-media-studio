# Render worker contract

This directory defines the planned isolated render plane. No renderer is enabled by default.

A future render worker must:
- Receive a job ID and immutable manifest reference, not arbitrary shell commands.
- Resolve only allowlisted private object keys.
- Validate input size, media type, duration and codecs.
- Render with bounded CPU, memory, wall-clock and concurrency limits.
- Use FFmpeg/Remotion templates with deterministic versions.
- Produce MP4, thumbnail, captions, QC JSON, checksums and logs.
- Upload outputs to private R2 using scoped credentials.
- Return a structured success/failure result and be idempotent.
- Never download or execute untrusted scripts, plugins or binaries.
- Never exceed owner-approved free compute quotas.
