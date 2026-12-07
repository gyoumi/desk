const PHASES_HEADING = /^## Phases\s*$/m;
const NEXT_H2 = /^## (?!Phases\b).+/m;
const PHASE_HEADING = /^### Phase (\d+)(?:\.\d+)?\b/;

export function phasesSection(markdown: string): string {
  const start = markdown.search(PHASES_HEADING);
  if (start < 0) {
    return markdown;
  }
  const afterHeading = markdown.slice(start);
  const firstNewline = afterHeading.indexOf("\n");
  const body = firstNewline < 0 ? "" : afterHeading.slice(firstNewline + 1);
  const end = body.search(NEXT_H2);
  return end < 0 ? body : body.slice(0, end);
}

export function countImplementationPhases(markdown: string): number {
  let max = 0;
  for (const line of phasesSection(markdown).split("\n")) {
    const match = line.match(PHASE_HEADING);
    if (!match) {
      continue;
    }
    const n = Number(match[1]);
    if (n >= 1) {
      max = Math.max(max, n);
    }
  }
  return max;
}

export function parentPhase(value: number): number | null {
  if (!Number.isFinite(value) || value < 1) {
    return null;
  }
  return Math.floor(value);
}
