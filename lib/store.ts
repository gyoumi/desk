import { EventEmitter } from "node:events";
import { applyUpsert, compareTickets } from "./progress";
import type { Ticket, TicketUpsert } from "./types";

class TicketStore extends EventEmitter {
  private readonly tickets = new Map<number, Ticket>();

  list(): Ticket[] {
    return [...this.tickets.values()].sort(compareTickets);
  }

  upsert(body: TicketUpsert): Ticket {
    const next = applyUpsert(this.tickets.get(body.issueNumber), body);
    this.tickets.set(next.issueNumber, next);
    this.emit("change");
    return next;
  }

  remove(issueNumber: number): boolean {
    const gone = this.tickets.delete(issueNumber);
    if (gone) {
      this.emit("change");
    }
    return gone;
  }
}

export const store = new TicketStore();
