import { stepLabels } from "@/lib/desk-ui";
import { workflowIndex } from "@/lib/progress";
import type { Ticket } from "@/lib/types";
import styles from "./segmented-bar.module.css";

export function SegmentedBar({ ticket }: { ticket: Ticket }) {
  const current = workflowIndex(ticket);
  const labels = stepLabels(ticket);

  return (
    <div className={styles.rail} aria-label="Workflow progress">
      {labels.map((label, index) => {
        let className = styles.cell;
        if (index < current) {
          className += ` ${styles.complete}`;
        } else if (index === current) {
          className += ` ${styles.current}`;
        }
        return (
          <span className={className} key={`${label}-${index}`}>
            {label}
          </span>
        );
      })}
    </div>
  );
}
