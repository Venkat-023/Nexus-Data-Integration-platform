# NEXUS — Unified Team Data & Intelligence Hub

**Status:** Phases 1–10 Implemented (Full modular monolith backend, 14-page React/TS frontend, Docker/GCP deployment blueprint, GitHub Actions CI/CD, ADRs, security note, AI working log & evaluation report).

NEXUS unifies fragmented organisational intelligence from **GitHub**, **Jira Cloud**, and **Slack** into a secure, multi-tenant platform with separate immutable raw (`JSONB`) and processed storage, evidence-based **ContextGraph** relationship analysis, **Data Trust Engine** observability, and zero-trust natural-language analytics.

---

## Architecture Diagram
```text
Browser (React 18 + TS + Tailwind + Recharts + React Flow)
   │ HTTPS + HttpOnly Session Cookie + X-CSRF-Token
   ▼
FastAPI Modular Monolith (RBAC, OAuth2/PKCE, RFC 7807, Structured JSON Logs)
   ├── PostgreSQL 16 (24 tables, JSONB raw store, FORCE RLS, security_invoker views)
   │     Roles: nexus_owner (migrations) | nexus_app (NOBYPASSRLS) | nexus_ai_ro (RO 3s)
   └── Redis 7 ── Celery Workers & Beat (GitHub 15m, Jira 15m, Slack 30m)
                     ├── GitHubConnector  (REST v3, Link pagination, rate limits)
                     ├── JiraConnector    (Cloud REST v3, JQL incremental sync)
                     └── SlackConnector   (Public channels metadata + issue refs)
```

## Key Features Implemented
- **Multi-Tenant Identity & RBAC:** Organisations, multi-team memberships, `ADMIN` / `MANAGER` / `MEMBER` roles, Platform Admin scope, backend-enforced permissions (`backend/app/auth/permissions.py`), and transaction-local PostgreSQL RLS.
- **External Integrations & Connector Framework:** Abstract `BaseConnector` (`authenticate`, `fetch_data`, `validate_response`, `normalise`, `health_check`) with independent `GitHubConnector`, `JiraConnector`, and `SlackConnector`.
- **Automated Ingestion & Processing:** Idempotent append-only `raw_records` (`payload_hash` + `version` + column-level `UPDATE (is_latest)`), retries with exponential backoff, failed-job replay, unified `projects`/`tasks`/`activities`, and `data_lineage` tracking.
- **ContextGraph:** Evidence-only relational graph in PostgreSQL (`graph_entities`, `graph_relationships`) rendered interactively with React Flow.
- **Data Trust Engine:** `Trust Score = 0.30F + 0.25C + 0.25V + 0.20U` with drop explanations and alert notifications.
- **AI Intelligence Centre:** Zero-trust allow-listed parameterized templates over `WITH (security_invoker = true)` views, SQL guardrail validator, `nexus_ai_ro` role, and immutable `ai_query_logs`.
- **14 Frontend Pages:** Login, Dashboard, Teams, Users, Integrations, Data Explorer, ContextGraph, AI Intelligence, Analytics, Pipeline Monitor, Data Quality, Audit Logs, Settings, Admin & Security Centre.

## Scalability & Cloud Cost Estimate (3,000 Registered Users)
- **Assumptions:** 25 orgs (~120 users/org), ~900 DAU, ~150 peak concurrent users, ~250–300 sync jobs/hour, ~6–10 GB/year PostgreSQL storage.
- **GCP Evaluator Window (14 days live):** ~\$35–\$70/month (~\$17–\$35 for 14 days) using Cloud Run + Cloud SQL `db-f1-micro` + Secret Manager + Cloud Logging + Budget Alerts.
- **Steady-State 3,000-User Estimate:** ~\$256–\$418/month (`db-custom-2-7680` HA Postgres + Redis + always-on worker + Cloud Run autoscaling).

## Local Development & Verification
```bash
# 1. Start PostgreSQL 16 & Redis
docker compose -f infrastructure/docker-compose.yml up -d postgres redis

# 2. Backend setup, migrations & dev seed data (Org A & Org B)
cd backend
cp ../.env.example ../.env
alembic upgrade head
python -m scripts.seed_dev
uvicorn app.main:app --reload --port 8000

# 3. Frontend setup
cd frontend
npm install
npm run dev
```

## Documentation Index
- [Architecture Decision Log — Modular Monolith](docs/adr/0001-modular-monolith.md)
- [Architecture Decision Log — RLS & Sync SQLAlchemy](docs/adr/0002-rls-and-sync-sqlalchemy.md)
- [Safety & Security Note](docs/security-note.md)
- [AI Working Log & Reflection](docs/ai-working-log.md)
- [Evaluation Test Report (12 Cases)](docs/evaluation-report.md)
- [GCP Deployment Blueprint](infrastructure/gcp/deploy.sh)
- [GitHub Actions CI/CD](.github/workflows/ci-cd.yml)
