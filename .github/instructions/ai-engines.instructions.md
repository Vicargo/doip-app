---
description: "Use when building the Enrichment or Opportunity Detection engines — any code that calls an LLM to classify sectors, extract value propositions, detect growth signals, or map commercial opportunities."
applyTo: ["**/enrichment/**", "**/opportunity/**", "**/*enrichment*.ts", "**/*opportunity*.ts"]
---
# AI Engines — Enrichment & Opportunity Detection

These are the ONLY engines permitted to use LLMs (ADR-004). They handle cognitive interpretation, never factual technical measurement.

## Allowed AI Tasks
- **Enrichment:** value proposition, target clients, apparent size, growth signals (hiring, funding, expansion).
- **Classification:** assigning sector/industry across an open, multi-sector space.
- **Opportunity Detection:** connecting deterministic audit failures + enriched profile into concrete sellable opportunities (e.g., "Website Redesign", "E-commerce Migration").

## Rules
- **Never** use an LLM to produce a factual technical metric — that belongs in the Audit Engine.
- Always **persist the AI output as a timestamped snapshot**; never overwrite prior enrichment (Dataset > UI).
- Keep prompts **sector-agnostic** — no hardcoded industry assumptions.
- Return **strictly typed, schema-validated** structured output (e.g., Zod-validated JSON); reject/repair malformed LLM responses.
- Record the model + prompt version with each result for traceability and the feedback loop.
