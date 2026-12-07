"use client";

import { SegmentedBar } from "@/components/SegmentedBar";
import { useTickets } from "@/hooks/use-tickets";
import { formatAgo } from "@/lib/desk-ui";
import { workflowIndex, workflowLength } from "@/lib/progress";
import styles from "./desk-layout.module.css";

export function DeskLayout({ skin }: { skin: string }) {
  const { tickets, now, status, onDone } = useTickets();

  return (
    <div className={`${styles.page} ${skin}`}>
      <header className={styles.header}>
        <h1 className={styles.heading}>Desk</h1>
        <p className={styles.status}>{status}</p>
      </header>
      {tickets.length === 0 ? (
        <p className={styles.empty}>No tickets.</p>
      ) : (
        <div className={styles.grid}>
          {tickets.map((ticket) => {
            const total = workflowLength(ticket);
            const current = workflowIndex(ticket) + 1;
            return (
              <article className={styles.card} key={ticket.issueNumber}>
                <div className={styles.top}>
                  <span className={styles.issue}>{ticket.issueNumber}</span>
                  <button
                    type="button"
                    className={styles.done}
                    onClick={() => void onDone(ticket.issueNumber)}
                  >
                    Close
                  </button>
                </div>
                <p className={styles.stage}>{ticket.stage}</p>
                {ticket.title ? (
                  <p className={styles.title}>{ticket.title}</p>
                ) : null}
                <SegmentedBar ticket={ticket} />
                <p className={styles.meta}>
                  {current} of {total} · {formatAgo(ticket.updatedAt, now)}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
