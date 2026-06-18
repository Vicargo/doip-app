# Scoring Engine Framework

This document outlines the logical mathematics and multidimensional scoring system used by the platform to evaluate companies and prioritize commercial outreach.

## The 4 Dimensions of Scoring

The overall priority of a lead is calculated through an aggregated function of three foundational scores, resolving into a final Priority Score.

### 1. Digital Maturity Score (DMS)

- **What it is:** A measure of the company's current digital sophistication.
- **Inputs:** Mostly deterministic. Fed by the `Audit Engine`.
- **Variables Evaluated:**
  - Lighthouse performance, accessibility, SEO, best practices.
  - Mobile responsiveness.
  - Presence/Absence of modern technologies (e.g., standard CMS vs. custom).
  - Legal compliance (Cookie banners, basic policies).
- **Scale:** 0 to 100 (Where 100 means digitally flawless).

### 2. Opportunity Score (OpS)

- **What it is:** The potential value of the problems or needs identified for this company. A lower Digital Maturity Score often (but not always) correlates with a higher Opportunity Score.
- **Inputs:** Determined by the `Opportunity Detection Engine` via AI interpretation.
- **Variables Evaluated:**
  - Specific failing technical audits that match agency services (e.g., failed Core Web Vitals = Performance Optimization Opportunity).
  - Lack of e-commerce capabilities for a retail company.
  - Outdated CMS versions needing migration.
- **Scale:** 0 to 100 (Where 100 means massive, urgent need for digital services).

### 3. Buying Probability Score (BPS)

- **What it is:** The likelihood that a company has both the *intent* and the *budget* to solve their digital problems right now.
- **Inputs:** Extracted by the `Enrichment Engine`.
- **Variables Evaluated:**
  - Economic capacity (apparent company size, revenue signals).
  - Growth signals (active hiring, recent series funding, opening new offices).
  - Industry momentum.
- **Scale:** 0 to 100 (Where 100 indicates high capacity and momentum to invest).

### 4. Priority Score (Final Commercial Metric)

- **What it is:** The ultimate ranking metric presented in the UI to the sales representatives.
- **Formula Concept:** A weighted algorithm combining Opportunity Score and Buying Probability Score.
  - *Example:* `Priority = (OpportunityScore * 0.6) + (BuyingProbabilityScore * 0.4)`
- **Goal:** Present the companies that need help the most AND are capable of paying for it at the very top of the list.

---

## Concrete Formulas & Weights (v1)

> These are the canonical v1 formulas. The Scoring Engine module MUST implement exactly these and reference this section in code comments. All sub-scores are normalized to a `0–100` scale before weighting. Weights are stored as configuration (not hardcoded) so the feedback loop can tune them.

### Digital Maturity Score (DMS)

Deterministic, computed only from Audit Engine outputs.

```text
DMS = (Performance   * 0.30)
    + (SEO           * 0.25)
    + (Responsive    * 0.20)
    + (TechStack     * 0.15)
    + (LegalCompliance * 0.10)
```

| Component | Source | Normalization |
| --- | --- | --- |
| Performance | Lighthouse performance (0–100) | used as-is |
| SEO | Lighthouse SEO + indexing checks (0–100) | used as-is |
| Responsive | Mobile/viewport pass ratio | `(passed / total) * 100` |
| TechStack | Modernity score of detected stack | mapped via lookup table (0–100) |
| LegalCompliance | Cookie banner + privacy policy presence | `(checksPassed / checksTotal) * 100` |

### Opportunity Score (OpS)

Driven by the Opportunity Detection Engine. Each detected opportunity carries a `severity` (1–5) and a `serviceValue` (1–5, how sellable it is). The raw sum is capped at 100.

```text
OpS = min(100, Σ (severity_i * serviceValue_i * 2))   // for each detected opportunity i
```

- A perfectly healthy site yields `OpS = 0` (no opportunities).
- DMS and OpS are correlated but NOT inverse: a low DMS with no sellable fix is still a low OpS.

### Buying Probability Score (BPS)

From Enrichment Engine signals.

```text
BPS = (EconomicCapacity * 0.50)
    + (GrowthSignals     * 0.35)
    + (IndustryMomentum  * 0.15)
```

| Component | Example signals | Normalization |
| --- | --- | --- |
| EconomicCapacity | apparent size, revenue band, employee count | bucketed to 0–100 |
| GrowthSignals | active hiring, recent funding, new locations | weighted signal count, capped at 100 |
| IndustryMomentum | sector growth trend | mapped 0–100 |

### Priority Score (final)

```text
Priority = (OpS * 0.60) + (BPS * 0.40)
```

- Rationale: a real, sellable need (`OpS`) is weighted highest, but only matters if the company can actually buy (`BPS`).
- The two weights (`0.60 / 0.40`) are the primary tuning knobs for the feedback loop.

### Score Persistence

Every score is written as a **timestamped, append-only snapshot** tied to the `Company` and to the specific Audit/Enrichment snapshots that produced it. Scores are never overwritten — recomputation creates a new row, preserving the full historical trail (Dataset > UI).

---

## The Learning Mechanism (Feedback Loop)

The scoring formulas are not static. The platform learns over time via the feedback provided by commercial outreach.

### Lead Lifecycle States

Whenever a sales representative interacts with a lead, they must update its state. These states feed back into the scoring algorithm to adjust weighting parameters over time:

1. **Detected:** Automatically imported and scored (Platform Action).
2. **Qualified:** Sales agent verifies the opportunity is valid (Human Action).
3. **Contacted:** Initial outreach made.
4. **Meeting:** Successful conversion to a discovery call.
5. **Proposal:** Business proposal officially sent.
6. **Won/Lost:** Final resolution. *This is the most critical data point for the algorithm.*

If leads with specific profiles (e.g., "High Opportunity but low Buying Probability") are repeatedly marked as "Lost", the engine downgrades the priority weighting for similar profiles in the future.

### How Feedback Adjusts the Model

- Each terminal outcome (`Won` / `Lost`) is stored against the **exact score snapshot** that was active at contact time.
- Periodically, the engine evaluates conversion rates per profile bucket (DMS / OpS / BPS bands + sector).
- Weights (`Priority` split, BPS sub-weights) are nudged toward the configuration that best separates `Won` from `Lost` historically.
- Every weight change is **versioned** (`scoreVersion`) so historical scores remain reproducible and comparable.
