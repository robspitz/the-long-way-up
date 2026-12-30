import { createFileRoute } from "@tanstack/react-router";
import { Game } from "@/components/game/Game";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "The Long Way Up - a footballer career game" },
      {
        name: "description",
        content:
          "Create a footballer at 16, pick a real club and play season by season. Free, no sign-up, dry British humour included.",
      },
      { property: "og:title", content: "The Long Way Up — a footballer career game" },
      {
        property: "og:description",
        content:
          "A free footballer career game by Rob Spitz Labs. No retirement age. Plenty of wet Tuesday nights.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://the-long-game-career.lovable.app/share-logo.png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content:
          "The Long Way Up: a green and gold shield with a winding road between two football grounds",
      },
      { name: "twitter:image", content: "https://the-long-game-career.lovable.app/share-logo.png" },
      { name: "twitter:image:alt", content: "The Long Way Up official crest" },
    ],
  }),
  component: Index,
});

function Index() {
  return <Game />;
}
