import { createFileRoute } from "@tanstack/react-router";

// Liveness probe for the container health check, the CI smoke test and uptime monitors.
// Returns no private data and reads nothing from the database.
export const Route = createFileRoute("/api/public/health")({
  server: {
    handlers: {
      GET: async () =>
        Response.json(
          { status: "ok", service: "peerpulse", time: new Date().toISOString() },
          { headers: { "Cache-Control": "no-store" } },
        ),
    },
  },
});
