"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { compareTickets } from "@/lib/progress";
import type { BoardMessage, Ticket } from "@/lib/types";

export function useTickets(): {
  tickets: Ticket[];
  connected: boolean;
  now: number;
  status: string;
  onDone: (issueNumber: number) => Promise<void>;
} {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [connected, setConnected] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let closed = false;
    let socket: WebSocket | null = null;
    let retry: number | undefined;
    let delay = 500;

    const connect = () => {
      if (closed) {
        return;
      }
      const protocol = window.location.protocol === "https:" ? "wss" : "ws";
      socket = new WebSocket(`${protocol}://${window.location.host}/ws`);
      socket.onopen = () => {
        delay = 500;
        setConnected(true);
      };
      socket.onmessage = (event) => {
        const message = JSON.parse(event.data as string) as BoardMessage;
        if (message.type === "snapshot") {
          setTickets(message.tickets);
        }
      };
      socket.onclose = () => {
        setConnected(false);
        if (!closed) {
          retry = window.setTimeout(connect, delay);
          delay = Math.min(delay * 2, 8000);
        }
      };
    };

    connect();
    return () => {
      closed = true;
      window.clearTimeout(retry);
      socket?.close();
    };
  }, []);

  const onDone = useCallback(async (issueNumber: number) => {
    await fetch(`/api/tickets/${issueNumber}`, { method: "DELETE" });
  }, []);

  const ordered = useMemo(() => [...tickets].sort(compareTickets), [tickets]);

  const status = useMemo(() => {
    if (!connected) {
      return "Reconnecting";
    }
    if (ordered.length === 0) {
      return "Empty";
    }
    return `${ordered.length} active`;
  }, [connected, ordered.length]);

  return { tickets: ordered, connected, now, status, onDone };
}
