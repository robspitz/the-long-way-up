import type { CardDef } from "../types";
import { card } from "./build";

/** Stories that only come to a man who has been somewhere a long time. */
export const LATE_ARCS: CardDef[] = [
  card(
    "heir_number",
    "The Number",
    "There is a knock on the door of the boot room. It is the lad from the academy: nineteen, frightening in training, and unable to look you in the eye. He has been promised a squad number for next season and he would like, if it is not a liberty, and he will understand completely if it is, yours. He has had your name on his back since he was nine. He has brought the shirt to prove it. It no longer fits him.",
    [
      [
        "Give it to him. Now, in front of everybody.",
        "You take it off the peg and hand it over in the dressing room, and the place goes quiet and then very loud. You take a number in the thirties. The club shop sells out of both. {mgr} says nothing and looks at the floor for a while.",
        { fans: 8, trust: 6, morale: 6, legacy: 2, media: 5, flag: "heir_gave", memory: "Handed his shirt number to the academy lad who had worn his name at nine." },
      ],
      [
        "Tell him he can have it the day you stop. Not before.",
        "He nods as if he had been given it. From then on he is first out at training and last in, and he stands next to you in every drill. It is like being followed by a very fit conscience.",
        { form: 4, confidence: 5, legacy: 1, flag: "heir_wait", memory: "Promised his shirt number to the academy lad, for the day he stopped." },
      ],
      [
        "Make him earn it. A race, after training.",
        "You lose by four yards, over forty, in front of the entire squad. You hand the shirt over with as much dignity as a man bent double can manage. He offers to carry your bag. You let him.",
        { fans: 6, morale: 4, fitness: -3, media: 6, legacy: 1, flag: "heir_gave", memory: "Lost a race, and his shirt number, to a nineteen-year-old." },
      ],
    ],
  ),
];
