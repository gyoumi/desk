import type { Ticket, TicketStep, TicketUpsert } from "./types";

const STAGE_STEP: Array<{ test: RegExp; step: TicketStep }> = [
  { test: /\bplanning\b|\bphase\s*0\b/i, step: "planning" },
  { test: /\bbranch\s*review\b/i, step: "branch-review" },
  { test: /\bbabysit/i, step: "babysitting" },
];

export function inferStep(stage: string): TicketStep {
  for (const row of STAGE_STEP) {
    if (row.test.test(stage)) {
      return row.step;
    }
  }
  return "phase";
}

export function inferCurrentPhase(stage: string): number | null {
  const match = stage.match(/\bphase\s+(\d+)\b/i);
  if (!match) {
    return null;
  }
  return Number(match[1]);
}

export function workflowLength(ticket: Ticket): number {
  const phases = Math.max(ticket.totalPhases ?? ticket.currentPhase ?? 1, 1);
  return 1 + phases + 2;
}

export function workflowIndex(ticket: Ticket): number {
  const phases = Math.max(ticket.totalPhases ?? ticket.currentPhase ?? 1, 1);
  if (ticket.step === "planning") {
    return 0;
  }
  if (ticket.step === "phase") {
    const current = Math.min(Math.max(ticket.currentPhase ?? 1, 1), phases);
    return current;
  }
  if (ticket.step === "branch-review") {
    return 1 + phases;
  }
  return 1 + phases + 1;
}

export function progressRatio(ticket: Ticket): number {
  const total = workflowLength(ticket);
  return (workflowIndex(ticket) + 1) / total;
}

export function remainingSteps(ticket: Ticket): number {
  return workflowLength(ticket) - workflowIndex(ticket) - 1;
}

export function compareTickets(a: Ticket, b: Ticket): number {
  const byRemain = remainingSteps(a) - remainingSteps(b);
  if (byRemain !== 0) {
    return byRemain;
  }
  return a.issueNumber - b.issueNumber;
}

export function applyUpsert(existing: Ticket | undefined, body: TicketUpsert): Ticket {
  const stage = body.stage.trim();
  const step = body.step ?? inferStep(stage);
  const currentPhase =
    body.currentPhase === undefined
      ? step === "phase"
        ? inferCurrentPhase(stage) ?? existing?.currentPhase ?? null
        : existing?.currentPhase ?? null
      : body.currentPhase;
  const totalPhases =
    body.totalPhases === undefined
      ? existing?.totalPhases ?? null
      : body.totalPhases;

  return {
    issueNumber: body.issueNumber,
    title: (body.title ?? existing?.title ?? "").trim(),
    stage,
    step,
    currentPhase,
    totalPhases,
    updatedAt: Date.now(),
  };
}
