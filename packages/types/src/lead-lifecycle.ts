/**
 * Lead lifecycle states for the commercial feedback loop.
 * Order is canonical and must match FOUNDATION/SCORING docs exactly:
 * Detected → Qualified → Contacted → Meeting → Proposal → Won/Lost.
 */
export const LEAD_STATES = [
  'Detected',
  'Qualified',
  'Contacted',
  'Meeting',
  'Proposal',
  'Won',
  'Lost',
] as const;

export type LeadState = (typeof LEAD_STATES)[number];

/** Terminal states that close a lead and carry the most weight for learning. */
export const TERMINAL_LEAD_STATES = ['Won', 'Lost'] as const satisfies readonly LeadState[];

export type TerminalLeadState = (typeof TERMINAL_LEAD_STATES)[number];
