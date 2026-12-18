# OnboardAI
**Intelligent Client Onboarding & Audit Orchestration**  
E2M AI Adoption project 23 · independently deployable proof of concept

**Live URL pending.** No authorised Vercel deployment has been made. See deployment below.

![Dashboard captured from the running production build](docs/dashboard.png)

## Problem and product
Account managers may spend time assigning work, chasing access and reconciling duplicate findings. This hypothetical agency workflow motivates one intake, an approved plan, parallel specialists and one evidence-linked report. Specialists validate recommendations. Leads review scope, risk and effort.

Theobroma and boAt are fictional onboarding scenarios using public names. No affiliation, verified business observation or measured E2M saving is implied. All agents, tool calls, findings, access requests and chat are simulated. No credentials or backend are needed. Use fictional data only.

## Start the demo
Use Node 24 and npm. From the repository root run

```sh
cd frontend
npm ci
npm run dev
```

Open http://localhost:3000. For a production run, stop dev and run `npm run build && npm start`. Browser storage seeds automatically. Use one tab per origin. Reset in Settings to discard changes. An interrupted run restarts unfinished work on reload. Clearing site data erases history. Quota or privacy restrictions can leave changes in memory only. This is neither secure storage nor authentication.

## Mentor walkthrough
1. Check calculated metrics, change the chart period and inspect the illustrative baseline in Settings.
2. Choose New Audit → Theobroma. Step through the five sections. Save and reload a draft. Generate a plan.
3. Approve plan, edit Website instructions and save a new version. Inspect the previous approval. Approve and start v2.
4. Watch four specialists work together. Open the report. Six records become five. Inspect the homepage evidence, ranking and quick wins. Ask which findings merged. Export PDF and select Save as PDF.
5. Start boAt. In Demo controls on the plan choose Persistent social failure. Observe one retry, partial coverage and a usable report. From execution retry failed specialists to restore coverage. Inspect both report versions. Temporary failure recovers automatically. Social timeout waits for the abort timer twice. All fail produces no report.
6. In a fresh plan simulate missing advertising access. Request access locally and approve. Check the coverage warning. A new intake with Advertising selected and access Available enables the fifth adapter.

## Six layers and repository
| Layer | Current implementation and location |
|---|---|
| Frontend | frontend/app App Router, components including a locally adapted shadcn-style Button using Radix Slot and CVA, hooks, types, lib, services, public, tests. React, TypeScript, Inter, Tailwind, Lucide, Motion, Recharts, React Hook Form and Zod. |
| Backend | backend/app/main.py, api, services, models and prompts. Python FastAPI, Pydantic validation, protocol definitions and a Redis ping worker. |
| Database | Browser JSON now. SQLAlchemy, PostgreSQL and backend/migrations with Alembic for future persistence. seed contains JSON and idempotent Python loader. |
| Docker | Two Dockerfiles and docker-compose.yml define web, API, database, queue and worker. |
| Git/GitHub | Separate Git history and .github/workflows/ci.yml for checks on push and PR. |
| Deployment | Vercel frontend now supported. Railway backend services proposed. |

### Architecture
```mermaid
flowchart LR
 UI[Next.js] --> Demo[Typed demo services] --> Browser[(localStorage)]
 UI -. future HTTP .-> API[FastAPI] --> DB[(PostgreSQL)]
 API -. future jobs .-> Redis --> Workers
 Workers -. future .-> Tools[Authorised sources and LLM]
```

### Multi-agent workflow
```mermaid
flowchart TD
 Intake --> Plan --> Approval
 Approval -->|edit| Plan
 Approval -->|approved version| Coordinator
 Coordinator --> Website & SEO & Social & Competitor
 Coordinator -->|available| Advertising
 Coordinator -->|missing access| Limitation
 Website & SEO & Social & Competitor & Advertising --> Settle
 Settle -->|no evidence| Retry
 Settle --> Merge --> Score --> Report
 Limitation --> Report
 Report --> Review --> Export
```

### Database schema
```mermaid
erDiagram
 USERS ||--o{ CLIENTS : manages
 CLIENTS ||--o{ INTAKE_SUBMISSIONS : supplies
 INTAKE_SUBMISSIONS ||--o{ PLANS : versions
 PLANS ||--o{ APPROVALS : records
 PLANS ||--o{ AUDITS : authorizes
 AUDITS ||--o{ TASKS : schedules
 TASKS ||--o{ EVIDENCE : captures
 TASKS ||--o{ FINDING_SOURCES : produces
 FINDINGS ||--o{ FINDING_SOURCES : attributes
 AUDITS ||--o{ FINDINGS : contains
 FINDINGS ||--o{ FINDING_EVIDENCE : links
 EVIDENCE ||--o{ FINDING_EVIDENCE : supports
 AUDITS ||--o{ REPORTS : snapshots
 REPORTS ||--o{ MESSAGES : scopes
 AUDITS ||--o{ DECISIONS : tracks
```

String primary keys, foreign keys and timestamps live in backend/app/models. The demo embeds intake in audit.c, version approvals in plans, original findings under tasks, evidence inside findings, decision events on audits and messages on report snapshots. See DECISIONS.md for scoring and conflict rules.

## Optional backend
Use Python 3.12. From the repository root on Linux or macOS run

```sh
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
cd backend
alembic upgrade head
PYTHONPATH=. python ../seed/load.py
uvicorn app.main:app --reload
```

Check http://localhost:8000/health and /docs. Without DATABASE_URL Alembic and the seed loader use local SQLite. For PostgreSQL configure a SQLAlchemy psycopg URL. The loader upserts the demo account and two example businesses. The API validates an intake subset at POST /v1/intakes/validate. The optional frontend/services/http.ts adapter is disconnected. No audit API, database sync or LLM runs in the demo.

## Docker
Stop other servers on ports 3000 and 8000. From root run

```sh
docker compose config -q
docker compose up --build
```

Open the same local URLs. Compose migrates PostgreSQL then runs the seed loader. Redis and PostgreSQL stay on the internal network. PostgreSQL uses trust authentication for isolated local development only. Never expose this stack. The worker acknowledges smoke-test jobs only. In another terminal run

```sh
docker compose exec redis redis-cli LPUSH onboard:ping demo
docker compose exec redis redis-cli GET onboard:ack
docker compose down
```

The database volume persists. On networks with private TLS roots, supply a trusted PEM bundle as a BuildKit build secret named ca for each build service. Do not disable certificate checks.

## Environment variable names
No demo configuration required. Reserved names and server settings are listed in .env.example.

- NEXT_PUBLIC_DEMO_MODE, NEXT_PUBLIC_API_BASE_URL
- DATABASE_URL, REDIS_URL, LLM_PROVIDER, LLM_API_KEY, ENVIRONMENT, ALLOWED_ORIGINS
- POSTGRES_DB, POSTGRES_HOST_AUTH_METHOD, CHROME

## Tests
From frontend run `npm run typecheck && npm run lint && npm test && npm run build`.
Start the built app with `npm start`. From another frontend terminal run `node walkthrough.mjs` with Chromium installed. Set CHROME to its executable path if needed. The walkthrough uses a fresh context and updates docs/dashboard.png. On Linux it writes /tmp/audit.pdf.

From backend with the virtual environment active run `python -m pytest -q`, `alembic upgrade head` and `alembic check`. See VERIFICATION.md for tested scope.

## Deployment
**Vercel dashboard**. Once authorised, push this repository to a private Git host. In Vercel choose Add New → Project, import it, set Root Directory to frontend, choose Next.js and Node 24, leave output and installation defaults, and deploy without variables. Visit the assigned URL, refresh a nested plan path, run the demo and confirm report persistence on that origin. Record the verified URL here.

**Vercel CLI**. From root run `cd frontend`, `npx vercel login`, then `npx vercel`. Create a new project from the current directory with Next.js defaults. Verify the preview before running `npx vercel --prod`. Do not apply a second frontend prefix to the CLI project.

**Railway production roadmap**. Provision private PostgreSQL and Redis with authentication. Deploy backend from its Dockerfile, use alembic upgrade head as a release command and bind Uvicorn to the platform port. Deploy a separate worker using the same image after implementing durable jobs. Add server-authorised tenant access, secrets, evidence custody and monitoring before switching the frontend adapters. Set exact allowed origins and use HTTPS. Never load demo seeds into production.

## Collaboration and limits
Branch from main with a focused feature name. Include screenshots, contract or migration notes, risk and local checks in the PR. Require CI and peer review before merge. No remotes are required locally. The demo uses templated findings and limited query matching. Edits describe scope but cannot trigger new real inspections. See PRODUCT_PLAN.md for rollout and security gates.
