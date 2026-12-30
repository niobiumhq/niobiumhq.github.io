import type { Transition } from "motion/react";

/** One family of springs. Small things answer at once, large things settle softly. Colours take 120 ms in CSS. */
export const spring = {
  /** Under the finger. */
  press: { type: "spring", visualDuration: 0.1, bounce: 0 },
  /** Small parts: a thumb, a fold. */
  quick: { type: "spring", visualDuration: 0.22, bounce: 0 },
  /** Things that change place. */
  move: { type: "spring", visualDuration: 0.34, bounce: 0 },
  /** Ticks and counts. */
  pop: { type: "spring", visualDuration: 0.26, bounce: 0.12 },
  /** Days gliding past each other. */
  glide: { type: "spring", visualDuration: 0.5, bounce: 0 },
} satisfies Record<string, Transition>;

/** Content that takes the place of other content: it comes from the side the visitor went to. */
export const swap = {
  in: (way: number) => ({ x: way * 16, opacity: 0 }),
  here: { x: 0, opacity: 1 },
  out: (way: number) => ({ x: way * -16, opacity: 0 }),
};
