import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { countImplementationPhases, parentPhase } from "./phases";

describe("countImplementationPhases", () => {
  it("skips Phase 0 and counts only implementation phases", () => {
    const markdown = [
      "## Phases",
      "### Phase 0 — Design & architecture",
      "### Phase 1 — Core implementation",
      "### Phase 2 — Documentation",
    ].join("\n");
    assert.equal(countImplementationPhases(markdown), 2);
  });

  it("does not add a cell for dotted sub-phases", () => {
    const markdown = [
      "## Phases",
      "### Phase 0 — Design",
      "### Phase 1 — One",
      "### Phase 2 — Two",
      "### Phase 3 — Three",
      "### Phase 3.5 — Verification",
      "### Phase 4 — Documentation",
      "### Phase 5.1 — Summary table",
      "### Phase 5.2 — Polish",
      "### Phase 6 — Deployment notes",
    ].join("\n");
    assert.equal(countImplementationPhases(markdown), 6);
  });

  it("ignores Review Phase headings, changelog, and parenthetical mentions", () => {
    const markdown = [
      "### API overview (Phase 2 follow-up, no new design doc)",
      "## Phases",
      "### Phase 0 — Design",
      "### Phase 1 — Implement",
      "### Phase 2 — Documentation",
      "## Review Phases",
      "### Review Phase 1 — Style pass",
      "### 2025-01-15 — Changelog entry for Phase 1",
    ].join("\n");
    assert.equal(countImplementationPhases(markdown), 2);
  });

  it("uses the highest whole-number Phase N, not the heading count", () => {
    const markdown = [
      "## Phases",
      "### Phase 0 — Design",
      "### Phase 1 — One",
      "### Phase 2 — Two",
      "### Phase 4 — Four",
    ].join("\n");
    assert.equal(countImplementationPhases(markdown), 4);
  });

  it("returns 0 when only Phase 0 exists", () => {
    const markdown = ["## Phases", "### Phase 0 — Design"].join("\n");
    assert.equal(countImplementationPhases(markdown), 0);
  });
});

describe("parentPhase", () => {
  it("maps sub-phases to the whole-number parent", () => {
    assert.equal(parentPhase(5.1), 5);
    assert.equal(parentPhase(3.5), 3);
    assert.equal(parentPhase(2), 2);
  });

  it("treats Phase 0 as not an implementation phase", () => {
    assert.equal(parentPhase(0), null);
  });
});