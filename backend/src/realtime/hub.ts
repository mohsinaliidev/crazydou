import type { Server } from "node:http";
import { WebSocketServer } from "ws";

type EventPayload = {
  type: "workflow.running" | "workflow.completed" | "generation.progress" | "notification.created" | "execution.log";
  organizationId: string;
  data: unknown;
};

let server: WebSocketServer | undefined;

export function attachRealtime(serverInstance: Server) {
  server = new WebSocketServer({ server: serverInstance, path: "/ws" });
  server.on("connection", (socket) => {
    socket.send(JSON.stringify({ type: "connected", data: { ok: true } }));
  });
}

export function publishEvent(event: EventPayload) {
  if (!server) return;
  const message = JSON.stringify(event);
  server.clients.forEach((client) => {
    if (client.readyState === client.OPEN) client.send(message);
  });
}
