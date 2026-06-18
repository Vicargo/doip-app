# Architectural Decision Records (ADRs)

This document tracks significant architectural and technical decisions made during the lifecycle of the Digital Opportunity Intelligence Platform.

## ADR-001: Separation of Logical Design and Tech Architecture

- **Date:** 2026-06-18
- **Context:** Initial planning combined the business rules (7 Engines) with the technological stack into a single "Architecture" concept, causing confusion.
- **Decision:** Split into `SYSTEM_DESIGN.md` (Logical 7-engine flow) and `ARCHITECTURE.md` (Actual technical implementation with specific tools).
- **Consequences:** Ensures AI models and new developers understand what the system *does* independently of *how* it does it.

## ADR-002: Core Technology Stack

- **Date:** 2026-06-18
- **Context:** The system needs end-to-end type safety, modern UI capabilities for data-dense dashboards, and robust background processing logic.
- **Decision:** Use a TypeScript-first monorepo.
  - **Frontend:** Next.js with React and shadcn/ui.
  - **Backend:** NestJS for modular data processing engines.
  - **Database & ORM:** Serverless PostgreSQL via NeonDB with Prisma.
  - **Monorepo tooling:** Turborepo with **yarn (classic 1.x) workspaces**. Note: pnpm was the initial preference but the corporate Nexus registry could not deliver the pnpm tarball intact (`EINTEGRITY`); yarn classic works against the same registry.
- **Consequences:** Restricts hiring to TS/JS developers but provides massive speed benefits for data contracts across the stack.

## ADR-003: Backend Deployment Infrastructure

- **Date:** 2026-06-18
- **Context:** The NestJS backend needs a reliable, scalable deployment platform with minimal DevOps overhead, while maintaining strong connectivity to our Postgres database.
- **Decision:** Deploy the NestJS backend on **Railway**.
- **Consequences:** Accelerates deployment cycles. Railway natively handles process management and environment variables beautifully for Node.js apps.

## ADR-004: Strict Divide between Deterministic Rules and AI

- **Date:** 2026-06-18
- **Context:** Generative AI is powerful but hallucinates or varies its outputs on identical inputs. We cannot have shifting metrics for factual states (like a website's speed score or the presence of a cookie banner).
- **Decision:**
  - **Audit Engine:** Must use 100% deterministic code (e.g., standard browser automation, Lighthouse APIs, Regex scraping). No AI allowed.
  - **Enrichment/Opportunity Engines:** Permitted to use LLMs (OpenAI, Anthropic) to extract meaning from text and map relationships.
- **Consequences:** Increased engineering workload to build solid deterministic scrapers, but guarantees complete trust in the base data from users.

## ADR-005: Queue-Based Background Job Orchestration

- **Date:** 2026-06-18
- **Context:** Core engine work (crawling, Lighthouse, LLM calls) is long-running and must not block the API request cycle. It also needs retries, rate-limiting, and independent scaling.
- **Decision:** Adopt a queue-based worker architecture using **BullMQ** (Redis-backed) with `@nestjs/bullmq`, and `@nestjs/schedule` for recurring jobs. Split the backend into an API service and independently-scaled worker service(s) on Railway, with one queue per heavy engine stage (`discovery`, `audit`, `enrichment`, `opportunity`, `scoring`).
- **Consequences:** Adds Redis as an infrastructure dependency, but enables idempotent retries, concurrency control (LLM/browser limits), and horizontal scaling of heavy work without impacting API latency.

## ADR-006: Authentication (DEFERRED to Phase 3)

- **Date:** 2026-06-18
- **Status:** Proposed / Deferred — not implemented in Phase 2 (skeleton).
- **Context:** The skeleton (monorepo + Prisma + NestJS) has no UI or protected endpoints yet, so auth is premature. It becomes relevant once the Next.js frontend and real endpoints exist.
- **Tentative Decision:** Use **Clerk** for authentication. Clerk manages the session in Next.js; the frontend passes the JWT to NestJS, which validates it with a `Guard`. No duplicated user management.
- **Data-model implication:** `DATA_MODEL.md` has no `User` entity. When auth lands, add a `userId` (Clerk ID) to `LeadStateEvent` so feedback-loop actions record *who* performed each lifecycle transition.
- **Action:** Revisit and finalize this ADR at the start of Phase 3.

