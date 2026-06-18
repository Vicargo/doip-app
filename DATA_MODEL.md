# Data Model — Company Repository

This document describes the logical data model of the Company Repository (Engine 2). It is the conceptual reference for the Prisma schema. The guiding principle is **Dataset > UI**: everything is stored as **append-only, timestamped history** — records are never overwritten.

## Entity-Relationship Diagram

```mermaid
erDiagram
    COMPANY ||--o{ AUDIT_SNAPSHOT : "has history of"
    COMPANY ||--o{ ENRICHMENT_SNAPSHOT : "has history of"
    COMPANY ||--o{ OPPORTUNITY : "has history of"
    COMPANY ||--o{ SCORE_SNAPSHOT : "has history of"
    COMPANY ||--o{ LEAD_STATE_EVENT : "has lifecycle"
    AUDIT_SNAPSHOT ||--o{ OPPORTUNITY : "derives"
    ENRICHMENT_SNAPSHOT ||--o{ OPPORTUNITY : "derives"
    AUDIT_SNAPSHOT ||--o{ SCORE_SNAPSHOT : "feeds"
    ENRICHMENT_SNAPSHOT ||--o{ SCORE_SNAPSHOT : "feeds"
    OPPORTUNITY ||--o{ SCORE_SNAPSHOT : "feeds"

    COMPANY {
        uuid id PK
        string domain UK
        string name
        string sector
        datetime createdAt
    }
    AUDIT_SNAPSHOT {
        uuid id PK
        uuid companyId FK
        json results
        datetime createdAt
    }
    ENRICHMENT_SNAPSHOT {
        uuid id PK
        uuid companyId FK
        string modelVersion
        json data
        datetime createdAt
    }
    OPPORTUNITY {
        uuid id PK
        uuid companyId FK
        int severity
        int serviceValue
        datetime createdAt
    }
    SCORE_SNAPSHOT {
        uuid id PK
        uuid companyId FK
        int dms
        int ops
        int bps
        int priority
        string scoreVersion
        datetime createdAt
    }
    LEAD_STATE_EVENT {
        uuid id PK
        uuid companyId FK
        enum state
        datetime createdAt
    }
```

## Entities

### Company (the single source of truth)

The central, mutable identity record. Holds only stable identity attributes; all volatile intelligence lives in linked snapshots.

- `id` (PK), `domain` (unique), `name`, `sector` (populated by the Enrichment Engine — kept sector-agnostic, no hardcoded industry table).
- The "current" view of a company is always a **read of its latest snapshots**, never a denormalized mutable column.

### AuditSnapshot (deterministic history)

One row per audit run, produced by the Audit Engine. Append-only.

- `results` (JSON): the 4 deterministic categories (SEO & Performance, UX & Responsive, Legal Compliance, Tech Stack).
- Re-auditing a company **inserts a new snapshot**; prior ones are preserved to track digital evolution over time.

### EnrichmentSnapshot (AI history)

One row per enrichment run, produced by the Enrichment Engine. Append-only.

- `data` (JSON): value proposition, target clients, apparent size, growth signals.
- `modelVersion`: the LLM + prompt version used, for traceability and reproducibility.

### Opportunity (derived needs)

Concrete, sellable needs produced by the Opportunity Detection Engine by combining an AuditSnapshot + EnrichmentSnapshot.

- `severity` (1–5) and `serviceValue` (1–5) feed the Opportunity Score (see `SCORING.md`).
- Linked to the source snapshots that produced it for full traceability.

### ScoreSnapshot (computed history)

One row each time scores are recomputed, produced by the Scoring Engine. Append-only.

- `dms`, `ops`, `bps`, `priority` (all 0–100) and `scoreVersion` (the weight configuration version).
- Tied to the exact Audit/Enrichment/Opportunity snapshots used, so any score is fully reproducible.

### LeadStateEvent (lifecycle history)

The feedback-loop backbone. **One row per transition**, never an overwritten status column.

- `state`: `Detected | Qualified | Contacted | Meeting | Proposal | Won | Lost`.
- The current lifecycle state = the most recent event. The full event trail is what the feedback loop learns from (which score profiles convert to `Won`/`Lost`).

## Modeling Rules

- **Append-only everywhere.** No `UPDATE` on snapshots or lifecycle — only `INSERT` with a fresh `createdAt`.
- **No denormalized "current" columns** that would need overwriting. Derive current state from latest snapshots (optionally via a read-optimized view/materialized view later).
- **Traceability links.** Opportunities and ScoreSnapshots reference the upstream snapshots they were derived from, enabling full reproducibility and feedback-loop analysis.
- **Sector-agnostic.** `sector` is a flexible field set by AI, never a hardcoded enum of industries.
- **Serverless-aware.** Targets NeonDB (PostgreSQL); mind connection pooling from serverless/worker contexts.
