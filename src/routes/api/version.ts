import { createFileRoute } from "@tanstack/react-router";

/** Which build the server is on, so a page left over from an older one can refresh itself. */
export const Route = createFileRoute("/api/version")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: () =>
        new Response(JSON.stringify({ build: __BUILD_ID__ }), {
          headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
        }),
    },
  },
});
