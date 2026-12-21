PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS schema_migrations(version TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE TABLE IF NOT EXISTS channels(
 id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
 category TEXT NOT NULL CHECK(category IN ('islamic','kids','discovery')),
 timezone TEXT NOT NULL DEFAULT 'Asia/Karachi',
 enabled INTEGER NOT NULL DEFAULT 0 CHECK(enabled IN (0,1)),
 publishing_enabled INTEGER NOT NULL DEFAULT 0 CHECK(publishing_enabled IN (0,1)),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS ideas(
 id TEXT PRIMARY KEY, channel_id TEXT NOT NULL REFERENCES channels(id), title TEXT NOT NULL,
 thesis TEXT, status TEXT NOT NULL DEFAULT 'proposed' CHECK(status IN ('proposed','researched','selected','rejected','parked')),
 score REAL, research_json TEXT NOT NULL DEFAULT '[]', idempotency_key TEXT,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), UNIQUE(channel_id,idempotency_key)
);
CREATE TABLE IF NOT EXISTS production_jobs(
 id TEXT PRIMARY KEY, channel_id TEXT NOT NULL REFERENCES channels(id), idea_id TEXT REFERENCES ideas(id),
 local_date TEXT NOT NULL, slot TEXT NOT NULL DEFAULT 'daily',
 state TEXT NOT NULL DEFAULT 'queued', stage TEXT NOT NULL DEFAULT 'research',
 attempt INTEGER NOT NULL DEFAULT 0, max_attempts INTEGER NOT NULL DEFAULT 3,
 idempotency_key TEXT NOT NULL UNIQUE, payload_json TEXT NOT NULL DEFAULT '{}',
 error_code TEXT, error_message TEXT,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 UNIQUE(channel_id,local_date,slot)
);
CREATE INDEX IF NOT EXISTS idx_jobs_state_created ON production_jobs(state,created_at);
CREATE INDEX IF NOT EXISTS idx_jobs_channel_date ON production_jobs(channel_id,local_date);
CREATE TABLE IF NOT EXISTS artifacts(
 id TEXT PRIMARY KEY, job_id TEXT NOT NULL REFERENCES production_jobs(id), channel_id TEXT NOT NULL REFERENCES channels(id),
 kind TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, object_key TEXT, content_hash TEXT, mime_type TEXT, bytes INTEGER,
 metadata_json TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 UNIQUE(job_id,kind,version)
);
CREATE TABLE IF NOT EXISTS asset_rights(
 id TEXT PRIMARY KEY, artifact_id TEXT NOT NULL REFERENCES artifacts(id), creator TEXT, provider TEXT, source_url TEXT,
 license_name TEXT, license_url TEXT, commercial_use INTEGER NOT NULL DEFAULT 0 CHECK(commercial_use IN (0,1)),
 attribution_required INTEGER NOT NULL DEFAULT 0 CHECK(attribution_required IN (0,1)), proof_object_key TEXT,
 reviewed_by TEXT, reviewed_at TEXT, status TEXT NOT NULL DEFAULT 'unknown' CHECK(status IN ('unknown','approved','rejected','expired'))
);
CREATE TABLE IF NOT EXISTS claims(
 id TEXT PRIMARY KEY, job_id TEXT NOT NULL REFERENCES production_jobs(id), claim_text TEXT NOT NULL,
 claim_type TEXT NOT NULL DEFAULT 'fact',
 status TEXT NOT NULL DEFAULT 'not_checked' CHECK(status IN ('supported','contradicted','uncertain','opinion','not_checked')),
 evidence_json TEXT NOT NULL DEFAULT '[]', reviewer TEXT, reviewed_at TEXT
);
CREATE TABLE IF NOT EXISTS approvals(
 id TEXT PRIMARY KEY, job_id TEXT NOT NULL REFERENCES production_jobs(id), artifact_id TEXT REFERENCES artifacts(id),
 gate TEXT NOT NULL, decision TEXT NOT NULL CHECK(decision IN ('approved','rejected','changes_requested')),
 reviewer TEXT NOT NULL, notes TEXT, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS publications(
 id TEXT PRIMARY KEY, job_id TEXT NOT NULL UNIQUE REFERENCES production_jobs(id), channel_id TEXT NOT NULL REFERENCES channels(id),
 youtube_video_id TEXT UNIQUE, privacy_status TEXT NOT NULL DEFAULT 'private' CHECK(privacy_status IN ('private','unlisted','public')),
 made_for_kids INTEGER NOT NULL DEFAULT 0 CHECK(made_for_kids IN (0,1)), title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
 scheduled_at TEXT, published_at TEXT, status TEXT NOT NULL DEFAULT 'draft', snapshot_json TEXT NOT NULL DEFAULT '{}',
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS analytics_snapshots(
 id TEXT PRIMARY KEY, publication_id TEXT NOT NULL REFERENCES publications(id), observed_at TEXT NOT NULL,
 window_start TEXT, window_end TEXT, metrics_json TEXT NOT NULL, source TEXT NOT NULL DEFAULT 'youtube_analytics'
);
CREATE TABLE IF NOT EXISTS provider_quotas(
 provider TEXT PRIMARY KEY, state TEXT NOT NULL DEFAULT 'disabled' CHECK(state IN ('disabled','free_tier_enabled','paid_enabled_by_owner','quota_paused','unhealthy')),
 daily_limit REAL, monthly_limit REAL, daily_used REAL NOT NULL DEFAULT 0, monthly_used REAL NOT NULL DEFAULT 0,
 currency TEXT NOT NULL DEFAULT 'USD', monetary_limit REAL NOT NULL DEFAULT 0,
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS audit_events(
 id TEXT PRIMARY KEY, actor TEXT NOT NULL, action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT,
 details_json TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
INSERT OR IGNORE INTO channels(id,slug,name,category,timezone) VALUES
 ('ch_islamic','islamic','Islamic Documentaries','islamic','Asia/Karachi'),
 ('ch_kids','kids','Kids Rhymes','kids','Asia/Karachi'),
 ('ch_discovery','discovery','Discovery & Motivation','discovery','Asia/Karachi');
INSERT OR IGNORE INTO schema_migrations(version) VALUES ('0001_initial');
