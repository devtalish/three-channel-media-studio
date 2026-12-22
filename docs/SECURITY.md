# Security policy

- Never commit API keys, OAuth client secrets, refresh tokens, signing keys, database credentials, personal data or private media.
- Use Worker secrets for API credentials; GitHub Actions secrets only for trusted workflows. Never print secrets in logs.
- Secret-bearing production workflows run only from trusted main-branch code; never expose channel tokens to fork pull requests.
- The repository is public. Keep private assets, private scripts and personal data outside Git.
- Owner API uses a high-entropy bearer token over HTTPS. This is a single-owner bootstrap control, not multi-user RBAC.
- OAuth state is random, hashed before D1 storage, expires after 10 minutes and is consumed once.
- Access and refresh tokens are encrypted with AES-GCM using OAUTH_ENCRYPTION_KEY before D1 storage. Keep this key only as a Worker secret. Never return refresh tokens to the runner.
- Runner requests a short-lived access token through the authenticated Worker endpoint. Restrict STUDIO_OWNER_API_TOKEN to trusted GitHub Actions workflows.
- Verify the returned YouTube channel title and ID before private upload. Disconnect incorrect channel mappings.
- Use least-privilege OAuth scopes and exact HTTPS CORS origins.
- No media object bucket is used. Runner workspaces are ephemeral; final videos are uploaded privately.
- Approval events are append-only and identify reviewer and artifact version.
- Minimize personal data, redact logs, back up D1, test restore.
- Keep children's personal information out of the system.
- On suspected leak: revoke/rotate provider credential, redeploy, inspect audit logs and invalidate sessions.
