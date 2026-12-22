# Privacy, data minimization and retention

- Do not collect children's names, faces, voices, locations, contact details or other personal information.
- Do not use real children's likenesses or user-submitted child data as generative references.
- Store only operational metadata needed for production, rights and audit.
- Keep OAuth tokens encrypted and server-side; never expose them to the dashboard.
- Keep all intermediate media on the ephemeral runner only; no public asset URLs or persistent media bucket.
- The final render is uploaded directly to YouTube as private. D1 stores metadata, checksums, rights references, approvals and video IDs, not the MP4.
- Optional external archiving is owner-controlled, must have a finite quota and deletion policy, and must never be required for production.
- Define retention periods for research captures, logs and analytics snapshots before production.
- Honor deletion and correction requests where applicable; retain only legally necessary audit records.
- Redact tokens, authorization headers, personal data and private URLs from logs.
- Maintain an incident process for accidental disclosure and credential revocation.
