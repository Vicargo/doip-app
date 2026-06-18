---
description: "Use when building, modifying, or reviewing the Audit Engine — technical assessments such as Lighthouse/performance, SEO fundamentals, responsive/mobile detection, legal compliance, and tech-stack detection. Enforces the deterministic-only rule."
applyTo: ["**/audit/**", "**/audit-engine/**", "**/*audit*.ts"]
---
# Audit Engine — Deterministic Only

The Audit Engine produces the factual, objective base data the whole platform trusts. It MUST be fully deterministic (ADR-004).

## Hard Rules
- **NO LLMs / generative AI** anywhere in this engine. Identical inputs must always produce identical outputs.
- Use official APIs or browser automation: PageSpeed Insights / Lighthouse, Playwright/Puppeteer, HTTP header inspection, regex/DOM parsing.
- Every audit result is a **timestamped, append-only snapshot**. Never overwrite previous audits (Dataset > UI).

## The 4 Audit Categories
1. **SEO & Performance** — Lighthouse scores, indexing, meta/structured data.
2. **UX & Responsive Design** — Mobile compatibility, viewport, breakpoints.
3. **Legal Compliance** — Cookie banners, privacy policy presence.
4. **Technology Stack** — CMS, analytics, e-commerce platform detection.

## Output Contract
- Emit structured, typed results that the Scoring Engine consumes for the Digital Maturity Score.
- Record failures explicitly (a failed audit is an input for the Opportunity Detection Engine).
- Keep the engine sector-agnostic — no industry-specific shortcuts.
