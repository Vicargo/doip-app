# Copilot Instructions — Digital Opportunity Intelligence Platform

These instructions apply to all work in this repository. Always honor them.

## 1. Read the Foundational Docs First
Before generating code, designs, or schemas, ground your reasoning in the project's source of truth (root of the repo):
- [PRODUCT.md](../PRODUCT.md) — What this product is and is NOT.
- [FOUNDATION.md](../FOUNDATION.md) — Non-negotiable principles.
- [SYSTEM_DESIGN.md](../SYSTEM_DESIGN.md) — The logical 7-engine architecture.
- [ARCHITECTURE.md](../ARCHITECTURE.md) — The technical stack and infrastructure.
- [SCORING.md](../SCORING.md) — The scoring framework and feedback loop.
- [DATA_MODEL.md](../DATA_MODEL.md) — The Company Repository data model (append-only history).
- [DECISIONS.md](../DECISIONS.md) — Architectural Decision Records (ADRs).

If a request conflicts with these documents, flag the conflict instead of silently overriding it.

## 2. The Product in One Line
A commercial intelligence platform that answers: *"What companies should I contact today because they have a real digital need and the capacity to hire?"* It is **not** a CRM, SEO tool, or generic scraper.

## 3. Tech Stack (mandatory)
- **Language:** TypeScript everywhere. No plain JavaScript.
- **Frontend:** Next.js (React) + shadcn/ui + Tailwind CSS.
- **Backend:** NestJS (modular, one module per logical engine), deployed on **Railway**.
- **Database:** NeonDB (serverless PostgreSQL) accessed via **Prisma**.
- **Repo style:** Monorepo (Turborepo + yarn classic workspaces) with shared Prisma schema and TypeScript types between front and back.

## 4. The Golden Rule — Rules vs AI
This is the most important architectural constraint (see ADR-004):
- **Audit Engine → 100% deterministic.** Technical assessments (Lighthouse/performance, SEO fundamentals, responsive detection, legal compliance, tech-stack detection) MUST use deterministic code (browser automation, official APIs, regex). **Never** use an LLM to estimate a factual technical state.
- **Enrichment & Opportunity Engines → AI allowed.** LLMs are used only for cognitive tasks: extracting value propositions, classifying sectors, detecting growth signals, and mapping opportunities.

## 5. Core Principles (from FOUNDATION.md)
- **Dataset > UI:** Persist full historical records. Never overwrite; append new audit/enrichment snapshots with timestamps.
- **Multi-sector:** Code must stay sector-agnostic. No hardcoded industry assumptions.
- **No vanity metrics:** Every feature must answer *"Does this identify better commercial opportunities?"*

## 6. Coding Conventions
- Keep each of the 7 engines isolated in its own NestJS module; do not leak engine logic across boundaries.
- Type everything end-to-end; share contracts via the monorepo, never duplicate types.
- Scoring logic lives in the Scoring module only and must reference the formulas in `SCORING.md`.
- Lead lifecycle states must match exactly: `Detected → Qualified → Contacted → Meeting → Proposal → Won/Lost`.

## 7. Specialized Helpers
For deeper, task-specific guidance, file-scoped instructions live in `.github/instructions/` and specialist agents live in `.github/agents/`.
