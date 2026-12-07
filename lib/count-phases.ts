import { readFileSync } from "node:fs";
import { countImplementationPhases } from "./phases";

const path = process.argv[2];
if (!path) {
  console.error("usage: npx tsx lib/count-phases.ts <issue.md>");
  process.exit(2);
}

process.stdout.write(`${countImplementationPhases(readFileSync(path, "utf8"))}\n`);
