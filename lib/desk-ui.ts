import type { Ticket } from "./types";
import { workflowLength } from "./progress";

export function formatAgo(from: number, now: number): string {
  const seconds = Math.max(0, Math.floor((now - from) / 1000));
  if (seconds < 10) {
    return "just now";
  }
  if (seconds < 60) {
    return `${seconds}s ago`;
  }
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes}m ago`;
  }
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

export function stepLabels(ticket: Ticket): string[] {
  const phases = Math.max(workflowLength(ticket) - 3, 1);
  const labels = ["Plan"];
  for (let i = 1; i <= phases; i += 1) {
    labels.push(String(i));
  }
  labels.push("Review", "Babysit");
  return labels;
}
