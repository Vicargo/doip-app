/**
 * Scoring contracts. Formulas and weights are defined in SCORING.md.
 * All scores are normalized to a 0–100 scale.
 */

/** A 0–100 score value. */
export type Score = number;

/** The four scoring dimensions produced by the Scoring Engine. */
export interface ScoreSet {
  /** Digital Maturity Score — deterministic, from the Audit Engine. */
  digitalMaturity: Score;
  /** Opportunity Score — from the Opportunity Detection Engine. */
  opportunity: Score;
  /** Buying Probability Score — from the Enrichment Engine. */
  buyingProbability: Score;
  /** Final weighted Priority Score shown to sales. */
  priority: Score;
}

/**
 * A versioned weight configuration. The feedback loop tunes these over time;
 * every change bumps `scoreVersion` so historical scores stay reproducible.
 */
export interface ScoreWeights {
  scoreVersion: string;
  /** Priority = opportunity * priorityOpportunityWeight + buyingProbability * priorityBuyingWeight. */
  priorityOpportunityWeight: number;
  priorityBuyingWeight: number;
}
