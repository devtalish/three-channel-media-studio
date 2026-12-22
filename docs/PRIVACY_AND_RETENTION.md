# Privacy, data minimization and retention

- Do not collect children's names, faces, voices, locations, contact details or other personal information.
- Do not use real children's likenesses or user-submitted child data as generative references.
- Store only operational metadata needed for production, rights and audit.
- Keep OAuth tokens encrypted and server-side; never expose them to the dashboard.
- Use private buckets and short-lived signed URLs; avoid public asset URLs.
- Define retention periods for research captures, render intermediates, logs and analytics snapshots before production.
- Honor deletion and correction requests where applicable; retain only legally necessary audit records.
- Redact tokens, authorization headers, personal data and private URLs from logs.
- Maintain an incident process for accidental disclosure and credential revocation.


## Media retention without a bucket
Intermediate media exists only on ephemeral render runners and is removed when the job ends. The final approved render is uploaded directly to YouTube as private. D1 stores only metadata, checksums, rights references, approvals and video IDs. Optional external archiving is owner-controlled and must have a finite quota and deletion policy.
