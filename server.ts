import { createServer } from "node:http";
import { parse } from "node:url";
import next from "next";
import { WebSocketServer, type WebSocket } from "ws";
import { handleApi } from "./lib/http";
import { store } from "./lib/store";
import type { BoardMessage } from "./lib/types";

const port = Number(process.env.PORT ?? 3847);
const hostname = process.env.HOST ?? "127.0.0.1";
const dev = process.env.NODE_ENV !== "production";

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

function send(socket: WebSocket, message: BoardMessage): void {
  if (socket.readyState === socket.OPEN) {
    socket.send(JSON.stringify(message));
  }
}

async function main(): Promise<void> {
  await app.prepare();

  const server = createServer((req, res) => {
    const parsed = parse(req.url ?? "/", true);
    const pathname = parsed.pathname ?? "/";
    void handleApi(req, res, pathname).then((handled) => {
      if (!handled) {
        void handle(req, res, parsed);
      }
    });
  });

  const wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (socket) => {
    send(socket, { type: "snapshot", tickets: store.list() });
  });

  store.on("change", () => {
    const message: BoardMessage = { type: "snapshot", tickets: store.list() };
    for (const client of wss.clients) {
      send(client, message);
    }
  });

  server.listen(port, hostname, () => {
    console.log(`desk http://${hostname}:${port}`);
  });
}

void main();
