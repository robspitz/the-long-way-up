import { createFileRoute } from "@tanstack/react-router";
import { Game } from "@/components/game/Game";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Long Way Up - a footballer career game" },
      {
        name: "description",
        content:
          "Create a footballer at 16, pick a real club and play season by season. Free, no sign-up, dry British humour included.",
      },
      { property: "og:title", content: "The Long Way Up" },
      {
        property: "og:description",
        content:
          "A free footballer career game by Rob Spitz Labs. No retirement age. Plenty of wet Tuesday nights.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <Game />;
}
