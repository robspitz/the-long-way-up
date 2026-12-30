import { test } from "vitest";
import { LEAGUES, CLUBS } from "@/game/clubs";
test("l", () => { console.log(LEAGUES.map((l) => `${l.id}:${l.country}:${l.base}:${l.wage}:${l.size}/${l.games}:up=${l.up}:dn=${l.down}:${l.downN}+${l.rpo}:${CLUBS.filter(c=>c.league===l.id).length}`).join("\n")); });
