import type { IncomingMessage, ServerResponse } from "node:http";
import { store } from "./store";
import type { TicketStep, TicketUpsert } from "./types";

const STEPS = new Set<TicketStep>([
  "planning",
  "phase",
  "branch-review",
  "babysitting",
]);

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(payload);
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) {
    return {};
  }
  return JSON.parse(raw) as unknown;
}

function parseUpsert(input: unknown): TicketUpsert | string {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    return "Body must be a JSON object.";
  }
  const body = input as Record<string, unknown>;
  const issueNumber = Number(body.issueNumber);
  if (!Number.isInteger(issueNumber) || issueNumber < 1) {
    return "issueNumber must be a positive integer.";
  }
  if (typeof body.stage !== "string" || !body.stage.trim()) {
    return "stage must be a non-empty string.";
  }
  const upsert: TicketUpsert = {
    issueNumber,
    stage: body.stage,
  };
  if (body.title !== undefined) {
    if (typeof body.title !== "string") {
      return "title must be a string.";
    }
    upsert.title = body.title;
  }
  if (body.step !== undefined) {
    if (typeof body.step !== "string" || !STEPS.has(body.step as TicketStep)) {
      return "step must be planning, phase, branch-review, or babysitting.";
    }
    upsert.step = body.step as TicketStep;
  }
  if (body.currentPhase !== undefined) {
    if (body.currentPhase === null) {
      upsert.currentPhase = null;
    } else {
      const currentPhase = Number(body.currentPhase);
      if (!Number.isInteger(currentPhase) || currentPhase < 1) {
        return "currentPhase must be a positive integer or null.";
      }
      upsert.currentPhase = currentPhase;
    }
  }
  if (body.totalPhases !== undefined) {
    if (body.totalPhases === null) {
      upsert.totalPhases = null;
    } else {
      const totalPhases = Number(body.totalPhases);
      if (!Number.isInteger(totalPhases) || totalPhases < 1) {
        return "totalPhases must be a positive integer or null.";
      }
      upsert.totalPhases = totalPhases;
    }
  }
  return upsert;
}

export async function handleApi(
  req: IncomingMessage,
  res: ServerResponse,
  pathname: string,
): Promise<boolean> {
  if (req.method === "GET" && pathname === "/api/tickets") {
    sendJson(res, 200, { tickets: store.list() });
    return true;
  }

  if (req.method === "POST" && pathname === "/api/tickets") {
    let parsed: unknown;
    try {
      parsed = await readJson(req);
    } catch {
      sendJson(res, 400, { error: "Invalid JSON." });
      return true;
    }
    const upsert = parseUpsert(parsed);
    if (typeof upsert === "string") {
      sendJson(res, 400, { error: upsert });
      return true;
    }
    sendJson(res, 200, { ticket: store.upsert(upsert) });
    return true;
  }

  const deleted = pathname.match(/^\/api\/tickets\/(\d+)$/);
  if (req.method === "DELETE" && deleted) {
    const issueNumber = Number(deleted[1]);
    if (!store.remove(issueNumber)) {
      sendJson(res, 404, { error: "Ticket not on the board." });
      return true;
    }
    res.writeHead(204);
    res.end();
    return true;
  }

  return false;
}
