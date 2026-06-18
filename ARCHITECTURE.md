# Technical Architecture & Stack

This document defines the selected technology stack and how it supports the logical engines defined in `SYSTEM_DESIGN.md`.

## Core Tech Stack

Our ecosystem is built entirely on the TypeScript/JavaScript ecosystem, allowing full-stack type safety.

- **Language:** TypeScript
- **Frontend Framework:** Next.js (React)
- **UI Components:** shadcn/ui + Tailwind CSS
- **Backend Framework:** NestJS (Node.js)
- **Database:** NeonDB (Serverless PostgreSQL)
- **ORM:** Prisma

---

## Component Mapping to Logical Engines

### 1. The Database Layer (The Company Repository)

**Tech:** NeonDB + Prisma

- **Why:** Relational databases are critical for maintaining structured historical data. NeonDB offers serverless scalability and branching. Prisma provides a type-safe schema to interact with the database.
- **Role:** Stores companies, historical audit results, enrichment records, and lifecycle states.

### 2. The Backend / Processing Layer (The Data Engines)

**Tech:** NestJS (Node.js) deployed on **Railway**
NestJS's modular architecture is perfect for strictly isolating each logical engine into its own module.

- **Discovery Engine Module:** Background workers and cron jobs for data intake.
- **Enrichment & Opportunity Engine Modules:** Integration gateways to LLMs (OpenAI, Anthropic, etc.) to perform AI-based contextual extraction.
- **Audit Engine Module:** Deterministic processing logic. Can orchestrate external services (e.g., PageSpeed Insights API, Puppeteer workers) to run technical scraping and audits.
- **Scoring Engine Module:** Business logic services that run mathematical recalculations whenever new data is injected via Prisma.

### 3. The Frontend / Presentation Layer (The Human Interface)

**Tech:** Next.js + React + shadcn/ui

- **Why:** Next.js provides excellent performance and routing, while shadcn/ui provides rapid, clean, and customizable data-dense interfaces (tables, dashboards, metrics).
- **Role:**
  - **Sales Dashboard:** Where agents see the prioritized leads sorted by their *Priority Score*.
  - **Reporting & Feedback Loop Mechanism:** UI components where commercial users update lead lifecycles (e.g., from `Qualified` to `Contacted`), which sends data back to the NestJS backend to improve the scoring algorithms.

## Infrastructure & Deployment

- **Backend (NestJS):** Deployed on **Railway** for easy scaling, CI/CD integration, and managed environments.
- **Database (NeonDB):** Serverless PostgreSQL, natively accessible via connection strings.
- **Frontend (Next.js):** Can be deployed on Vercel or Railway.

## Recommended Repository Structure

A **Monorepo** approach (using tools like Turborepo or Nx) is highly recommended. It allows sharing the Prisma schema and TypeScript interfaces between the Next.js frontend and the NestJS backend, ensuring a single source of truth for the data contracts.

---

## Background Job Orchestration

Most of the platform's work is **asynchronous and long-running** (crawling sites, running Lighthouse, calling LLMs). This work must never run inside the request/response cycle of the API. We use a **queue-based worker architecture**.

### Tooling

- **Queue:** **BullMQ** (Redis-backed) — integrates natively with NestJS via `@nestjs/bullmq`.
- **Broker:** Redis (Railway add-on / managed instance).
- **Scheduling:** `@nestjs/schedule` (cron) to enqueue recurring jobs (e.g., periodic re-audits).

### Producer / Worker Split

The NestJS backend runs in two roles (separate Railway services sharing the same codebase):

1. **API service** — handles HTTP from Next.js, enqueues jobs. Stays fast and stateless.
2. **Worker service(s)** — consume queues and execute the heavy engine work. Scaled independently.

### Queues (one per heavy engine stage)

| Queue | Producer | Worker job | Notes |
| --- | --- | --- | --- |
| `discovery` | Cron / manual import | Fetch & normalize candidate companies | Top of funnel intake |
| `audit` | After discovery / re-audit cron | Run deterministic audits (Lighthouse, Playwright) | CPU/IO heavy, concurrency-limited |
| `enrichment` | After a company is registered | Call LLM, validate, persist snapshot | Rate-limited to respect LLM quotas |
| `opportunity` | After audit + enrichment complete | Map audit failures + profile → opportunities | Depends on both prior stages |
| `scoring` | After any new audit/enrichment/opportunity snapshot | Recompute scores, write snapshot | Fast, deterministic |

### Pipeline Flow

```text
discovery ──▶ audit ──┐
                      ├──▶ opportunity ──▶ scoring
enrichment ───────────┘
```

A company moving through the pipeline emits a new job for the next stage once its data is persisted. `scoring` is the final fan-in stage triggered whenever any upstream snapshot changes.

### Operational Rules

- **Idempotency:** Every job must be safe to retry. Use deterministic job IDs (e.g., `audit:<companyId>:<runDate>`) to avoid duplicate work.
- **Retries & backoff:** Configure exponential backoff; route exhausted jobs to a dead-letter queue for inspection.
- **Concurrency limits:** Cap `audit` (browser/Lighthouse) and `enrichment` (LLM rate limits) per-worker concurrency.
- **Append-only:** Workers only ever insert timestamped snapshots; they never mutate prior records (Dataset > UI).
- **Observability:** Track job duration, failure rate, and queue depth. These are operational metrics, not product vanity metrics.
