import { Injectable } from '@nestjs/common';

/**
 * Lead Scoring Engine (Engine 5) — DETERMINISTIC math (no LLMs).
 * Computes Digital Maturity, Opportunity, Buying Probability and Priority
 * scores per the formulas in SCORING.md. Persists timestamped score snapshots.
 */
@Injectable()
export class ScoringService {}
