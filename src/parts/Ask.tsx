import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { FileCode2, FileImage, Lightbulb, Maximize2, Redo2, Undo2, X } from "lucide-react";
import { type ReactNode, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { spring } from "../lib/motion";
import { useVisit } from "../lib/visit";
import { file } from "../links";
import { markOf } from "../marks";
import type { Lang, Text } from "../text/type";
import { Plate } from "./Plate";
import { Badge, Button, Head, Logo, Sign } from "./ui";
import "./Ask.css";

type Name = keyof Text["ask"]["items"];
type Scene = (p: { t: Text }) => ReactNode;

/** The questions people have, one open at a time. Its answer plays next to it, and opens the real screen. */
export function Ask({ t: all, lang }: { t: Text; lang: Lang }) {
  const t = all.ask;
  const calm = useReducedMotionConfig();
  const [asked, setAsked] = useState<Name>("away");
  const [shown, setShown] = useState<Name>("away");
  const id = useId();
  const big = useRef<HTMLDialogElement>(null);
  const from = useRef<HTMLElement | null>(null);
  const picture = (k: Name, tone: string) => file(`shots/${k}-${lang}-${tone}.webp`);

  /** The picture grows out of its scene and goes back into it. Browsers that can't do that just show it. */
  const morph = (a: HTMLElement | null, b: HTMLElement | null, change: () => void) => {
    if (!a || !b || calm || !document.startViewTransition) return change();
    a.style.viewTransitionName = "peek";
    document.documentElement.dataset.peek = b === from.current ? "close" : "open";
    const run = document.startViewTransition(() => {
      a.style.viewTransitionName = "";
      change();
      b.style.viewTransitionName = "peek";
    });
    void run.finished.finally(() => {
      b.style.viewTransitionName = "";
      delete document.documentElement.dataset.peek;
    });
  };
  const open = async (k: Name, scene: HTMLElement) => {
    from.current = scene;
    const image = new Image();
    image.src = picture(k, document.documentElement.dataset.theme!);
    // A slow connection doesn't hold the window back for long.
    await Promise.race([image.decode().catch(() => {}), new Promise((ok) => setTimeout(ok, 400))]);
    morph(scene, big.current, () => {
      flushSync(() => setShown(k));
      big.current!.showModal();
    });
  };
  const close = () => morph(big.current, from.current, () => big.current!.close());

  return (
    <section className="part ask wrap">
      <Head t={t.title} lead={t.lead} />
      <div className="asked">
        <Plate className="stage-metal" layers={[SCENES.find(([k]) => k === asked)![2]]} />
        {SCENES.map(([k, Scene]) => {
          const on = asked === k;
          return (
            <article key={k} className="question" data-tile={k} data-on={on || undefined}>
              <h3><button type="button" aria-expanded={on} aria-controls={`${id}-${k}`} onClick={() => setAsked(k)}>{t.items[k].title}</button></h3>
              <div className="fold" id={`${id}-${k}`}>
                <div>
                  <p className="soft">{t.items[k].text}</p>
                  <button type="button" className="text-link" aria-label={`${t.open}: ${t.items[k].title}`} onClick={(e) => open(k, e.currentTarget.closest("article")!.querySelector<HTMLElement>(".scene")!)}><Maximize2 size={16} strokeWidth={1.75} aria-hidden />{t.open}</button>
                </div>
              </div>
              <div className="scene"><div><Scene t={all} /></div></div>
            </article>
          );
        })}
      </div>
      <dialog ref={big} className="peek" aria-label={t.items[shown].title} onCancel={(e) => (e.preventDefault(), close())} onClick={(e) => e.target === e.currentTarget && close()}>
        <div>
          <header><h3>{t.items[shown].title}</h3><Button icon={X} onClick={close}>{t.close}</Button></header>
          <picture>
            <source media="(prefers-color-scheme: light)" srcSet={picture(shown, "light")} />
            <img src={picture(shown, "dark")} alt={t.items[shown].text} width={1800} height={1200} loading="lazy" />
          </picture>
          <p className="hint">{t.sample}</p>
        </div>
      </dialog>
    </section>
  );
}

/** The message the app really sends, and what is behind it. */
const Away: Scene = ({ t }) => (
  <div className="away" aria-hidden>
    <div className="toast-win">
      <p><Logo size={16} />Niobium</p>
      <b>Bean Garden</b>
      <span>{t.ask.toast}</span>
    </div>
    <ul>
      {t.desk.checks.toReversed().map((c) => <li key={c.title}><Badge name={markOf(c.who)} /><span><b>{c.title}</b><small>{c.when}</small></span><Sign is="waits" /></li>)}
      <li><Badge name={markOf(t.desk.decision.who)} /><span><b>{t.desk.decision.title}</b><small>{t.desk.decision.when}</small></span><Sign is="decision" /></li>
    </ul>
  </div>
);

/** One change steps out of the row. The ones above it don't move. */
const Undo: Scene = ({ t }) => {
  const [out, setOut] = useState(false);
  const { write } = useVisit();
  const { take, bring, taken } = t.ask;
  const press = () => {
    setOut(!out);
    write("undo", out ? null : { sign: "undone", what: t.past.days[2].title, about: "" });
  };
  return (
    <>
      <ol className="rows">
        {t.past.days.slice(0, 4).map((d, i) => (
          <motion.li key={d.n} data-out={(i === 2 && out) || undefined} initial={false} animate={{ x: i === 2 && out ? 20 : 0 }} transition={spring.move}>
            <Sign is={i === 2 && out ? "undone" : "works"} />
            <span><b>{d.title}</b><small>{d.n} {d.month}</small></span>
            {i === 2 && <Button icon={out ? Redo2 : Undo2} onClick={press}>{out ? bring : take}</Button>}
          </motion.li>
        ))}
      </ol>
      <p className="told" role="status">
        <AnimatePresence>{out && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={spring.quick}>{taken}</motion.span>}</AnimatePresence>
      </p>
    </>
  );
};

/** Two changes and the file they grew into. */
const Why: Scene = ({ t }) => (
  <div className="roots" aria-hidden>
    <p><FileCode2 size={16} strokeWidth={1.75} />style.css</p>
    <ul>
      <li><Badge name="antigravity" size={20} /><b>{t.desk.checks[0].title}</b></li>
      <li><Badge name="claude" size={20} /><b>{t.past.days[1].title}</b></li>
    </ul>
  </div>
);

/** A file crosses a red line, and it doesn't go unnoticed. */
const Lines: Scene = ({ t }) => (
  <div className="line" aria-hidden>
    <p>{t.ask.rule}</p>
    <span><FileImage size={16} strokeWidth={1.75} />plant.svg</span>
    <small><Sign is="failed" />{t.ask.crossed}</small>
  </div>
);

/** A new idea meets an old one. */
const Tried: Scene = ({ t }) => (
  <div className="tried" aria-hidden>
    <p><Lightbulb size={16} strokeWidth={1.75} />{t.ask.idea}</p>
    <span><Sign is="failed" /><span><b>{t.ask.already}</b><small>{t.ask.failed[0]}</small></span></span>
  </div>
);

/** Each question with its scene and the thickness of the film it stands on, so another question is another colour. */
const SCENES: [Name, Scene, number][] = [["away", Away, 52], ["undo", Undo, 158], ["why", Why, 44], ["lines", Lines, 138], ["tried", Tried, 62]];
