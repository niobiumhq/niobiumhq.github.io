import type { KeyboardEvent } from "react";

/** Arrow keys, Home and End for a row or a column of tabs. The chosen one gets the focus. */
export const tabKeys = (e: KeyboardEvent<HTMLElement>, at: number, of: number, go: (i: number) => void) => {
  const next = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: of - 1 }[e.key];
  if (next === undefined) return;
  e.preventDefault();
  const i = (next + of) % of;
  go(i);
  e.currentTarget.parentElement!.querySelectorAll<HTMLElement>("[role=tab]")[i].focus();
};
