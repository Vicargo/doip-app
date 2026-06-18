---
description: "Use when editing the Prisma schema, writing migrations, or modeling the Company Repository and historical records. Enforces append-only, timestamped, historical data design."
applyTo: ["**/prisma/**", "**/*.prisma", "**/schema.prisma"]
---
# Prisma & Data Modeling — Append-Only History

The database is the strategic moat: a historical, accumulative dataset (Dataset > UI). Model it accordingly. The conceptual reference for the schema is `DATA_MODEL.md`.

## Core Rules
- **Append-only history.** Audit and enrichment results are time-series snapshots linked to a `Company`. Never overwrite — insert a new record with a `createdAt` timestamp.
- The `Company` entity is the single source of truth; everything links back to it.
- Model the **lead lifecycle** as tracked state transitions (with history), states exactly: `Detected → Qualified → Contacted → Meeting → Proposal → Won/Lost`.
- Store scores (Digital Maturity, Opportunity, Buying Probability, Priority) as historical snapshots too, so the feedback loop can learn from how scores evolved.

## Conventions
- The Prisma schema is **shared across the monorepo** — generated types are the single contract for both NestJS and Next.js. Never duplicate these types by hand.
- Keep models **sector-agnostic**: use flexible fields (e.g., a `sector` string/enum populated by AI), not hardcoded industry tables.
- Prefer additive, reversible migrations. Avoid dropping columns in the same release that removes their usage.
- Target NeonDB (serverless PostgreSQL); be mindful of connection pooling in serverless contexts.
