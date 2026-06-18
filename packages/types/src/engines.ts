/**
 * The seven logical engines (see SYSTEM_DESIGN.md).
 * Each maps to an isolated NestJS module in apps/api.
 */
export const ENGINES = [
  'discovery',
  'company-repository',
  'enrichment',
  'audit',
  'scoring',
  'opportunity',
  'reporting',
] as const;

export type Engine = (typeof ENGINES)[number];

/** Engines that are strictly deterministic — no LLMs allowed (ADR-004). */
export const DETERMINISTIC_ENGINES = ['audit', 'scoring'] as const satisfies readonly Engine[];

/** Engines permitted to use LLMs for cognitive tasks (ADR-004). */
export const AI_ENGINES = ['enrichment', 'opportunity'] as const satisfies readonly Engine[];
