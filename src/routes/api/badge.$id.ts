import { createFileRoute } from "@tanstack/react-router";
import { BADGES } from "@/game/badges";

/**
 * Serves a club badge from this site's own address, so the legacy card image can draw it.
 * Only badges already listed in the game are fetched; anything else is a 404.
 */
export const Route = createFileRoute("/api/badge/$id")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async ({ params }) => {
        const src = BADGES[params.id];
        if (!src) return new Response("Not found", { status: 404 });
        try {
          const r = await fetch(`${src}/small`);
          if (!r.ok) return new Response("Unavailable", { status: 502 });
          return new Response(r.body, {
            headers: {
              "Content-Type": r.headers.get("content-type") ?? "image/png",
              "Cache-Control": "public, max-age=604800",
            },
          });
        } catch {
          return new Response("Unavailable", { status: 502 });
        }
      },
    },
  },
});
