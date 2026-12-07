export type TicketStep =
  | "planning"
  | "phase"
  | "branch-review"
  | "babysitting";

export type Ticket = {
  issueNumber: number;
  title: string;
  stage: string;
  step: TicketStep;
  currentPhase: number | null;
  /** Whole-number implementation phases (Phase 1..N). Not Phase 0. Not sub-phases. */
  totalPhases: number | null;
  updatedAt: number;
};

export type TicketUpsert = {
  issueNumber: number;
  stage: string;
  step?: TicketStep;
  currentPhase?: number | null;
  totalPhases?: number | null;
  title?: string;
};

export type BoardMessage =
  | { type: "snapshot"; tickets: Ticket[] }
  | { type: "error"; message: string };
