# Security policy

- Never commit API keys, OAuth client secrets, refresh tokens, signing keys, database credentials, personal data or private media.
- Use Worker secrets for runtime credentials; GitHub Actions secrets only for workflows that need them. Never print secrets in logs.
- Bootstrap API auth uses a high-entropy owner bearer token over HTTPS. Replace with a full identity provider/RBAC before multi-user operation.
- Verify channel identity for every OAuth connection; isolate tokens per channel; request minimum scopes.
- Encrypt OAuth refresh tokens if stored; keep encryption key in Worker secrets.
- R2 buckets private; signed URLs short-lived; validate content type and size.
- Approval events are append-only and identify reviewer and artifact version.
- Minimize personal data, redact logs, set retention, back up D1 and manifests, test restore.
- Keep children's personal information out of the system.
- On suspected leak: revoke/rotate provider credential, redeploy, inspect audit logs and invalidate sessions.
