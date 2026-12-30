export const LANGS = ["en", "pl", "de", "es"] as const;
export type Lang = (typeof LANGS)[number];
export const NAMES: Record<Lang, string> = { en: "English", pl: "Polski", de: "Deutsch", es: "Español" };

export type Check = { who: string; when: string; title: string; what: string; steps: string[] };
/** A headline on two lines. */
export type Two = [string, string];

/** Everything the page says. A language that misses a line doesn't compile. */
export type Text = {
  title: string;
  description: string;
  ogImageAlt: string;
  skip: string;
  nav: { main: string; how: string; faq: string; source: string; language: string; menu: string; get: string };
  hero: {
    /** What agents do, set thin, and what the project does, set bold. */
    title: Two;
    works: string;
    lead: string;
    get: string;
    see: string;
    facts: [string, string, string];
    send: string;
    sent: string;
    phone: string;
    other: string;
    sample: string;
    stripes: string;
    metal: string;
    started: string;
    show: string;
    close: string;
  };
  desk: {
    label: string;
    app: { title: string; state: string; home: string; plan: string; history: string; memory: string; files: string; share: string; find: string; thought: string; travel: string; settings: string };
    check: string;
    decide: string;
    next: string;
    of: string;
    works: string;
    fails: string;
    wrong: string;
    wrongHint: string;
    reasons: [string, string, string, string];
    send: string;
    back: string;
    sent: string;
    saved: string;
    caught: string;
    caughtHint: string;
    again: string;
    checks: [Check, Check];
    decision: { who: string; when: string; title: string; why: string; options: [Option, Option]; choose: string; chosen: string };
    task: { title: string; done: string; prompt: string; copy: string; copied: string };
    since: string;
    now: string;
    planned: string;
    picture: string;
  };
  steps: { title: Two; items: [Step, Step, Step]; reading: string };
  console: {
    /** The headline is set around the agent's name: before it, and after it. */
    before: string;
    after: string;
    any: string;
    label: string;
    lead: string;
    memory: string;
    out: string;
    in: string;
    you: string;
    reads: string;
    blank: string;
    knows: [string, string, string];
    lost: [string, string, string];
    note: string;
  };
  ask: {
    title: Two;
    lead: string;
    items: Record<"away" | "undo" | "why" | "lines" | "tried", Step>;
    sample: string;
    open: string;
    close: string;
    toast: string;
    rule: string;
    crossed: string;
    failed: [string, string, string];
    already: string;
    idea: string;
    file: string;
    take: string;
    bring: string;
    taken: string;
  };
  past: { title: Two; lead: string; skip: string; axis: string; days: [Day, Day, Day, Day, Day]; undone: string; works: string; waits: string };
  folder: { title: Two; lead: string; files: [string, string][]; label: string; trust: [Step, Step, Step]; code: string; thought: string };
  install: {
    title: Two;
    lead: string;
    get: Step;
    warn: Step & { title2: string; text2: string; app: string; publisher: string; unknown: string; more: string; run: string; dont: string; ran: string; again: string; drawn: string };
    pick: Step & { file: string; block: string; left: string };
    check: { title: string; text: string; choose: string; busy: string; same: string; other: string; sum: string; copy: string; copied: string };
  };
  faq: { title: Two; items: Step[] };
  end: { title: Two; lead: string; notes: { name: string; empty: string; try: string; tab: string; tried: string; sent: string; chose: string; undone: string; real: string; lost: string } };
  foot: { release: string; licence: string; others: string; install: string; translate: string; free: string };
};
export type Step = { title: string; text: string };
export type Option = { name: string; good: string; bad: string };
export type Day = { n: number; month: string; weekday: string; title: string; text: string; who: string; picture: string };
