import type { Choice, Fx, Game } from "../../types";

interface Inj {
  name: string;
  weeks: string;
  missed: number;
  serious: boolean;
}
export interface InjuryVersion {
  v: string;
  title: string;
  body: string;
  choices: Choice[];
}
const ch = (label: string, p: number | null, win: [string, Fx], lose?: [string, Fx]): Choice => ({
  label,
  tag: null,
  p: lose ? p : null,
  win: { text: win[0], fx: win[1] },
  lose: lose && p !== null ? { text: lose[0], fx: lose[1] } : null,
});
const cap = (x: number) => Math.min(0.85, x);

/** Other ways an injury can go: the same scan, a different decision. `p` is the chance a risk comes off. */
export function injuryVersions(
  g: Game,
  inj: Inj,
  p: number,
  who: { mgr: string; mentor: string; agent: string },
): InjuryVersion[] {
  const out: InjuryVersion[] = [];
  if (!inj.serious)
    out.push({
      v: "jab",
      title: "The Needle",
      body: `The scan says ${inj.name}: ${inj.weeks}. The club doctor says there is another way of looking at it, which is with a needle. An injection before each game, strapping, and a conversation about it in the summer. ${who.mgr} has not asked you to. He has stood in the doorway of the treatment room for ten minutes not asking you to.`,
      choices: [
        ch(
          "Have the injection. Play.",
          p,
          [
            `You feel nothing, which is the idea, and play three games on a leg that is not strictly yours. Then it is rested properly, and it mends. ${who.mgr} tells the paper you are 'made of something'. He does not say what.`,
            { missed: inj.missed * 0.35, trust: 8, fitness: -6, prone: 1, fans: 4 },
          ],
          [
            "You feel nothing, which is the problem: you cannot feel it going. It goes in the second game, properly this time. The doctor looks at the new scan for a long while and does not mention needles again.",
            { missed: cap(inj.missed * 1.5), fitness: -14, prone: 2, morale: -8, confidence: -5 },
          ],
        ),
        ch("Say no. It's your leg, and you need it for another ten years.", null, [
          `You say no in front of the doctor, the physio and the doorway. ${inj.weeks.replace(/^./, (c) => c.toUpperCase())} of bikes and bands. ${who.mgr} is short with you for about a fortnight and then forgets, as they do, the first time you play well.`,
          { missed: inj.missed, trust: -4, fitness: -2, confidence: 3 },
        ]),
        ch("Ask the physio what he'd do if it were his.", null, [
          "He shuts the door first. Then he says he would take two weeks less than the book says and not a day less than that, and shows you exactly which exercises buy the two weeks. They are horrible. They work.",
          { missed: inj.missed * 0.85, fitness: -3, grow: "phys" },
        ]),
      ],
    });
  out.push({
    v: "opinions",
    title: "Two Opinions",
    body: `You have ${inj.name} and two opinions about it. The club doctor wants to operate: longer out, but done once and done properly. The specialist ${who.agent} found, in an office with a fountain in it, says surgery is 'a last resort' and that rest and the right rehabilitation will do it in ${inj.weeks}. They have been very polite about each other. Each has drawn you a diagram. The diagrams are of different things.`,
    choices: [
      ch("Have the operation. Once, and properly.", null, [
        "You wake up with a scar, a leaflet and a date. It is longer than you wanted and duller than you feared. When you come back, the thing that was wrong is the one part of you that never gives any trouble again.",
        { missed: cap(inj.missed * 1.25), fitness: -5, prone: -1, morale: -3, confidence: 3 },
      ]),
      ch(
        "No knife. Rest it and do the work.",
        p,
        [
          `Pools, bands and a woman with very strong thumbs. You are back inside ${inj.weeks}, as promised, and it holds. The club doctor says he is delighted, in the voice of a man filing something away.`,
          { missed: inj.missed * 0.8, fitness: -2, confidence: 4 },
        ],
        [
          "It feels fine until the first time you ask it a real question, in your second game back. The club doctor does not say anything. He has kept the diagram, and he operates with it pinned to the wall.",
          { missed: cap(inj.missed * 1.4), fitness: -12, prone: 2, morale: -7 },
        ],
      ),
      ch(`Ring ${who.mentor}. He has seen more treatment rooms than either of them.`, null, [
        `He asks which one of the two has to look you in the eye every morning for the next three years. That is the club doctor. You go with him, on a plan somewhere between the two, and ${who.mentor} rings every Friday to ask how it is.`,
        { missed: inj.missed, fitness: -3, morale: 4, confidence: 4 },
      ]),
    ],
  });
  if (g.age >= 26)
    out.push({
      v: "the_weeks",
      title: "What To Do With It",
      body: `The scan says ${inj.name}: ${inj.weeks}. You know what that means by now, as far as the leg goes. The question nobody helps you with is the rest of it: ${inj.weeks} of mornings with nowhere to be. The last time you had that much time to yourself, you were at school and did not appreciate it.`,
      choices: [
        ch("Start the coaching badges. You have been putting it off for years.", null, [
          "You sit in a classroom on a plastic chair with a former team-mate and a man who runs a pub side. You learn what a session plan is. You come back fit, and watching football differently, which is not altogether a comfort.",
          { missed: inj.missed, fitness: -3, grow: "ment", legacy: 1, morale: 3 },
        ]),
        ch("Say yes to the local radio. Summarise from the gantry.", null, [
          "You are paired with a commentator who has done every game since 1988 and has a flask for each half. You turn out to be good at it: you say what is happening slightly before it happens. The supporters would quite like you to stay up there.",
          { missed: inj.missed, fitness: -4, media: 8, fans: 6, moneyW: 2 },
        ]),
        ch(
          "Rehab twice a day. Be back before they expect you.",
          p,
          [
            `You are in at seven and again at four, and the physio starts hiding from you. You are back a fortnight early and fitter than when it happened. ${who.mgr} calls it 'an example', and the younger ones call it something else.`,
            { missed: inj.missed * 0.7, fitness: 4, trust: 6 },
          ],
          [
            "You are in at seven and again at four, and in the third week you do something to the other leg making up for the first. The physio had stopped hiding from you in order to say this would happen.",
            { missed: cap(inj.missed * 1.3), fitness: -10, prone: 1, morale: -6 },
          ],
        ),
      ],
    });
  out.push({
    v: "company",
    title: "The Other Bed",
    body: `The scan says ${inj.name}: ${inj.weeks}. On the next treatment table is a youth-team player with the same injury, his first. He has been silent all morning and is reading the scan report again. The physio has asked you to keep him company while she takes a phone call. He asks whether it means his career is finished.`,
    choices: [
      ch("Tell him what the weeks actually look like. Every boring bit.", null, [
        "You explain the pool, the bands, the exercises named after furniture. He asks proper questions and stops reading the report. The two of you rehab together for a month, and you are more careful about doing it right because he is watching.",
        { missed: inj.missed, fitness: -2, morale: 5, trust: 3 },
      ]),
      ch("Tell him it will be all right. Let the physio explain the rest.", null, [
        "You say it once, plainly, and stay on the table beside him until the physio comes back. He is still scared, but no longer alone. You get on with your own recovery, which is enough of a job.",
        { missed: inj.missed, fitness: -3, morale: 4, legacy: 1 },
      ]),
      ch("Make a race of it. First one back buys lunch.", p, [
        "He starts doing every exercise as if there is a medal for it, and you find yourself keeping up. You are both back a little ahead of the plan. He wins by a day and orders the most expensive thing in the canteen, which is a sandwich.",
        { missed: inj.missed * 0.85, fitness: 2, morale: 5 },
      ], [
        "He starts doing every exercise as if there is a medal for it. You tell him to slow down, then do an extra set yourself. The physio cancels the race after the second scan. You both take longer than planned.",
        { missed: cap(inj.missed * 1.15), fitness: -5, morale: -3 },
      ]),
    ],
  });
  return out;
}
