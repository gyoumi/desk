# Desk

Desk is a small, self-hosted progress board for multi-phase issue and pull-request workflows.
Scripts, CI jobs, or local automations POST updates as work moves through planning, numbered
implementation phases, branch review, and post-merge follow-up. The UI shows two cards per
row: a large issue or PR number, the current stage label, a segmented progress bar (Plan,
numbered phases, Review, Babysit), and a Close control.

Desk keeps state in memory only—no database and no archive. Restarting the server clears the
board. It complements your existing project tracker; column moves on GitHub, Jira, or similar
tools stay a separate workflow.

## Run it

With Docker:

```bash
docker compose up
```

The `board` service bind-mounts this tree and runs the dev server with tsx. It publishes
`127.0.0.1:3847` on the host. The `Dockerfile` builds a standalone image if you need one;
compose is the usual path for development.

With Node on the host:

```bash
npm install
npm run dev
```

Open http://127.0.0.1:3847. The server binds `127.0.0.1:3847` by default; set `HOST` and
`PORT` to change that.

## API

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/tickets` | Returns `{ "tickets": Ticket[] }` |
| POST | `/api/tickets` | Upserts a ticket by `issueNumber` |
| DELETE | `/api/tickets/{issueNumber}` | Removes the ticket from Desk (the UI Close control calls this) |

POST body:

```json
{
  "issueNumber": 42,
  "stage": "phase 2",
  "step": "phase",
  "currentPhase": 2,
  "totalPhases": 6,
  "title": "optional ticket title"
}
```

Field rules:

- `issueNumber` and `stage` are required. Everything else is optional.
- `step` is one of `planning`, `phase`, `branch-review`, `babysitting`. If omitted, the
  server infers it from `stage`.
- `currentPhase` and `totalPhases` are optional. The server infers `currentPhase` from
  `phase N` in `stage` when it can, and keeps the prior `totalPhases` on later upserts.
- `totalPhases` is the highest whole-number implementation phase in the ticket file: the
  largest N from `### Phase N` or `### Phase N.M` headings under `## Phases`. Phase 0
  does not count; it is the Plan segment on the bar. Dotted sub-phases such as 5.1 and
  5.2 do not add segments; they count only through their parent integer. `### Review
  Phase …` and changelog headings do not count. If the ticket has only Phase 0, omit
  `totalPhases`; when sent it must be >= 1.

Example:

```bash
curl -X POST http://127.0.0.1:3847/api/tickets \
  -H 'Content-Type: application/json' \
  -d '{"issueNumber": 42, "stage": "phase 2", "step": "phase", "currentPhase": 2, "totalPhases": 6}'
```

## Counting phases

The counter lives in `lib/phases.ts` (`countImplementationPhases`). Run it against your
issue or design markdown instead of counting headings by hand.

With Docker:

```bash
docker compose exec -T board npx tsx lib/count-phases.ts /dev/stdin < path/to/issue.md
```

With Node on the host, from this folder:

```bash
npm run count-phases -- path/to/issue.md
```

Both print one integer: the `totalPhases` value to POST. `npm test` runs the phase-count
tests in `lib/phases.test.ts`.

## Live updates

The WebSocket at `/ws` pushes `{ "type": "snapshot", "tickets": [...] }` on connect and on
every change. The UI uses this; you only need it if you build another client.