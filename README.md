# NEXUS — Unified Team Data & Intelligence Hub

> **Current Build Status:** **Phase 1 Complete (Foundation, Database Schema with RLS, OAuth/Sessions & Auth Shell)** — Phases 2–10 will be implemented progressively with tests passing at every gate.

NEXUS is a multi-tenant enterprise data integration and intelligence platform that unifies fragmented team information across **GitHub**, **Jira**, and **Slack** with immutable raw storage, unified processed records, evidence-backed ContextGraph relationships, Data Trust scoring, and zero-trust natural-language analytics.

## Architecture Overview
- **Architecture:** Modular monolith (`backend/app/<domain>/`) built for single-developer maintainability at 3,000 registered users (~150 peak concurrent).
- **Backend:** Python 3.11+, FastAPI, SQLAlchemy 2.0 (`psycopg` v3), Alembic, Celery + Redis.
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, TanStack Query (Recharts + React Flow added in Phases 5–6).
- **Database:** PostgreSQL 16 with **JSONB** immutable raw storage, **forced Row-Level Security (RLS)**, and `security_invoker` read-only analytical views.
- **Auth:** Google OAuth 2.0 / Microsoft Entra ID with PKCE S256, HMAC-signed state, opaque server-side sessions (SHA-256 hashed in DB), `HttpOnly` cookies, and CSRF header verification.

See `docs/adr/` for recorded Architecture Decision Records:
- [ADR 0001 — Modular Monolith Over Microservices](docs/adr/0001-modular-monolith.md)
- [ADR 0002 — Transaction-Local PostgreSQL RLS & Synchronous SQLAlchemy 2.0](docs/adr/0002-rls-and-sync-sqlalchemy.md)

## Database Design & Indexing Strategy
Schema (`backend/migrations/versions/0001_initial_schema.py`) defines 24 tables across 5 domains:
- **Identity:** `organisations`, `users`, `organisation_memberships`, `teams`, `team_memberships`, `user_sessions`
- **Integrations:** `provider_connections`, `sync_jobs`, `sync_job_events`
- **Data:** `raw_records` (append-only versioned JSONB), `processed_records`, `projects`, `tasks`, `activities`
- **ContextGraph:** `graph_entities`, `graph_relationships`, `provider_user_mappings`, `project_repo_mappings`
- **Monitoring & Security:** `data_quality_metrics`, `data_lineage`, `audit_logs` (immutable), `notification_events`, `ai_query_logs`, `security_test_runs`

Key indexing choices:
- Composite tenant-leading B-tree indexes (`(organisation_id, ...)`) match RLS filtering and pagination order.
- Unique idempotency constraint on `raw_records (provider_connection_id, record_type, external_record_id, payload_hash)`.
- Partial indexes for hot lookups (`raw_records WHERE is_latest = true`, `sync_jobs WHERE status IN ('PENDING','RUNNING')`, `notification_events WHERE acknowledged_at IS NULL`, `tasks WHERE issue_key IS NOT NULL`).
- GIN `jsonb_path_ops` index on `raw_records.payload` for fast containment queries without excessive index bloat.

### Role Separation
`infrastructure/db/init-roles.sql` provisions three least-privilege roles:
- `nexus_owner`: Runs Alembic migrations only.
- `nexus_app`: Runtime FastAPI/Celery role (`NOBYPASSRLS`, column-level `UPDATE (is_latest)` only on `raw_records`, zero `UPDATE`/`DELETE` on `audit_logs`).
- `nexus_ai_ro`: Read-only AI analytics role (`default_transaction_read_only = on`, `statement_timeout = '3000ms'`, `SELECT` strictly on `ai_v_*` views).

## Local Development Setup

### 1. Environment Variables
Copy `.env.example` to `.env` and fill in secrets (never commit `.env`):
```bash
cp .env.example .env
```
Key variables:
- `DATABASE_URL`, `MIGRATION_DATABASE_URL`, `AI_READONLY_DATABASE_URL`
- `REDIS_URL`, `CELERY_BROKER_URL`, `CELERY_RESULT_BACKEND`
- `SESSION_SECRET` (min 32 random chars in staging/prod)
- `CREDENTIAL_ENCRYPTION_KEY` (Fernet key for provider OAuth tokens)
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` (or `ENTRA_*`)
- `ENABLE_DEV_AUTH` (strictly forbidden outside `development`/`test`)

### 2. Start PostgreSQL 16 & Redis
```bash
docker compose -f infrastructure/docker-compose.yml up -d postgres redis
```

### 3. Backend Setup & Migrations
```bash
cd backend
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

### 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Running Tests
```bash
# Backend unit tests
cd backend && pytest -m unit

# Offline PostgreSQL DDL verification
cd backend && alembic upgrade head --sql

# Frontend tests & typecheck
cd frontend && npm run typecheck && npm test
```
