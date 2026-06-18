---
name: new-engine-module
description: "Use when scaffolding a new NestJS engine module for the platform (Discovery, Enrichment, Audit, Scoring, Opportunity, Reporting). Ensures the module respects engine isolation, the Rules-vs-AI boundary, and append-only history."
---
# New Engine Module Scaffold

Use this workflow to add one of the 7 logical engines as an isolated NestJS module.

## Steps
1. **Confirm the engine** and its nature:
   - Deterministic (NO AI): `Audit`, `Scoring`.
   - AI-permitted: `Enrichment`, `Opportunity`.
   - Orchestration/IO: `Discovery`, `Company Repository`, `Reporting & Feedback Loop`.
2. **Create the module folder** under the backend `src/<engine-name>/` with:
   - `<engine>.module.ts`, `<engine>.service.ts`, `<engine>.controller.ts` (only if it exposes API).
   - `dto/` for typed, validated inputs/outputs.
   - A `README.md` linking back to `SYSTEM_DESIGN.md` for the engine's role.
3. **Enforce boundaries:**
   - No cross-engine imports of internal logic — communicate via typed contracts/events only.
   - Deterministic engines must not import any LLM client.
   - AI engines must validate LLM output against a schema (e.g., Zod) before persisting.
4. **Persist results** as timestamped, append-only snapshots through Prisma (Dataset > UI).
5. **Register** the module in the root `AppModule` and add unit tests for the service.

## Checklist before done
- [ ] Engine is isolated; no logic leaked across boundaries.
- [ ] Rules-vs-AI boundary respected (ADR-004).
- [ ] Outputs are timestamped snapshots, never overwritten.
- [ ] Code is sector-agnostic and fully typed.
