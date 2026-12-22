# Security policy

- Never commit API keys, OAuth client secrets, refresh tokens, signing keys, database credentials, personal data or private media.
- Use Worker secrets for API credentials; GitHub Actions secrets only for workflows that need them. Never print secrets in logs.
- Secret-bearing production workflows must run only from trusted default-branch code via schedule or manual dispatch. Never expose channel tokens to fork pull requests or untrusted branches.
- The repository is public. Keep all private assets, scripts containing sensitive information, channel tokens and personal data outside Git.
- Bootstrap API auth uses a high-entropy owner bearer token over HTTPS. Replace with a full identity provider/RBAC before multi-user operation.
- Verify channel identity for every OAuth connection; isolate tokens per channel; request minimum scopes.
- Encrypt OAuth refresh tokens if stored in D1; keep encryption key in Worker secrets. Until a dedicated vault exists, keep refresh tokens in GitHub Actions secrets.
- No media object bucket is used. Runner workspaces are ephemeral; final videos are uploaded privately to the correct YouTube channel.
- Approval events are append-only and identify reviewer and artifact version.
- Minimize personal data, redact logs, set retention, back up D1, test restore.
- Keep children's personal information out of the system.
- On suspected leak: revoke/rotate provider credential, redeploy, inspect audit logs and invalidate sessions.
