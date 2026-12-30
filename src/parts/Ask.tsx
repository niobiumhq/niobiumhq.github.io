import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { FileCode2, FileImage, Lightbulb, Maximize2, Redo2, Undo2, X } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { spring } from "../lib/motion";
import { useVisit } from "../lib/visit";
import { file } from "../links";
import { markOf } from "../marks";
import type { Lang, Text } from "../text/type";
import { Badge, Button, Head, Logo, Sign } from "./ui";
import "./Ask.css";

type Name = keyof Text["ask"]["items"];
type Scene = (p: { t: Text }) => ReactNode;

/** The questions people have. Each answer is a small working scene, and opens the real screen. */
export function Ask({ t: all, lang }: { t: Text; lang: Lang }) {
  const t = all.ask;
  const calm = useReducedMotionConfig();
  const [shown, setShown] = useState<Name>("away");
  const big = useRef<HTMLDialogElement>(null);
  const from = useRef<HTMLElement | null>(null);
  const picture = (k: Name, tone: string) => file(`shots/${k}-${lang}-${tone}.webp`);

  /** The picture grows out of its tile and goes back into it. Browsers that can't do that just show it. */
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
  const open = async (k: Name, tile: HTMLElement) => {
    from.current = tile;
    const image = new Image();
    image.src = picture(k, document.documentElement.dataset.theme!);
    // A slow connection doesn't hold the window back for long.
    await Promise.race([image.decode().catch(() => {}), new Promise((ok) => setTimeout(ok, 400))]);
    morph(tile, big.current, () => {
      flushSync(() => setShown(k));
      big.current!.showModal();
    });
  };
  const close = () => morph(big.current, from.current, () => big.current!.close());

  const tile = (k: Name, scene: Scene) => <Tile k={k} t={all} scene={scene} open={open} />;
  return (
    <section className="part ask wrap">
      <Head t={t.title} lead={t.lead} />
      <div className="bento">
        {tile("away", Away)}
        {tile("undo", Undo)}
        {tile("why", Why)}
        {tile("lines", Lines)}
        {tile("tried", Tried)}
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

/** The scene plays once: when a mouse comes over the tile, or when the picture is tapped. */
function Tile({ k, t, scene: Scene, open }: { k: Name; t: Text; scene: Scene; open: (k: Name, tile: HTMLElement) => void }) {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  const i = t.ask.items[k];
  return (
    <article className="card tile" data-tile={k} data-on={on || undefined} ref={ref} onPointerEnter={(e) => e.pointerType === "mouse" && setOn(true)}>
      <div className="scene" onClick={() => setOn(true)}><Scene t={t} /></div>
      <h3>{i.title}</h3>
      <p className="soft">{i.text}</p>
      <button type="button" className="text-link" aria-label={`${t.ask.open}: ${i.title}`} onClick={() => open(k, ref.current!)}><Maximize2 size={16} strokeWidth={1.75} aria-hidden />{t.ask.open}</button>
    </article>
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
