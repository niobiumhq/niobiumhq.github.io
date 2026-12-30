import { AnimatePresence, animate, motion, useReducedMotionConfig } from "motion/react";
import { Check, Copy, Files, History, House, ListTodo, Minus, NotebookPen, Plus, RotateCcw, Search, Share2, Brain, Settings } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useCopy } from "../lib/copy";
import { spring, swap } from "../lib/motion";
import { tabKeys } from "../lib/tabs";
import { useVisit } from "../lib/visit";
import { file } from "../links";
import type { Text } from "../text/type";
import { Button, Caption, Logo, Sign, Who } from "./ui";
import "./Desk.css";

type Pile = "check" | "decide" | "next";
const PILES: Pile[] = ["check", "decide", "next"];
type Answer = "works" | "fails";
const PICTURES = ["night.webp", "weekly.webp"];

/** The project so far, as the app draws it. The diamond and the last two dots wait for the visitor. */
const LINE = ["decision", "works", "failed", "works", "undone", "works", "works", "choice", "waits", "waits", "now", "planned", "planned", "planned"] as const;
const SIZES = ["", "l", "", "s", "", "", "l", "", "s", "l"];
const [QUESTION, FIRST] = [7, 8];

/** The app's first screen, small and real: answers land on the line below it. */
export function Desk({ t, onMood }: { t: Text["desk"]; onMood: (done: boolean) => void }) {
  const [pile, setPile] = useState<Pile>("check");
  const [way, setWay] = useState(1);
  const [answers, setAnswers] = useState<Partial<Record<number, Answer>>>({});
  const [choice, setChoice] = useState<number | null>(null);
  const [failing, setFailing] = useState(false);
  const [ticked, setTicked] = useState(false);
  const [said, setSaid] = useState("");
  const { write } = useVisit();
  const calm = useReducedMotionConfig();
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const id = useId();

  const waiting = [0, 1].filter((i) => !answers[i]);
  const now = waiting[0];
  const done = !waiting.length && choice !== null;
  useEffect(() => onMood(done), [done, onMood]);

  const go = (next: Pile) => {
    setWay(PILES.indexOf(next) < PILES.indexOf(pile) ? -1 : 1);
    setPile(next);
    setFailing(false);
  };
  const fail = (on: boolean) => {
    setWay(on ? 1 : -1);
    setFailing(on);
  };
  const settle = (i: number, a: Answer, reason = "") => {
    setWay(1);
    setAnswers((all) => ({ ...all, [i]: a }));
    setFailing(false);
    setSaid(a === "works" ? t.saved : t.sent);
    write(`check-${i}`, { sign: a === "works" ? "works" : "failed", what: t.checks[i].title, about: reason });
  };
  const works = async () => {
    if (busy.current || now === undefined) return;
    busy.current = true;
    setTicked(true);
    if (!calm) {
      await new Promise((ok) => setTimeout(ok, 420));
      await spark(stage.current?.querySelector(".tick"), track.current?.children[FIRST + now]);
    }
    settle(now, "works");
    setTicked(false);
    busy.current = false;
  };
  const choose = (i: number) => {
    setChoice(i);
    setSaid(t.saved);
    write("decision", { sign: "decision", what: t.decision.options[i].name, about: t.decision.title });
  };
  const again = () => {
    setAnswers({});
    setChoice(null);
    go("check");
    setSaid("");
    for (const k of ["check-0", "check-1", "decision"]) write(k, null);
  };

  const cell = (kind: (typeof LINE)[number], i: number) => {
    if (i === QUESTION && choice !== null) return "decision";
    const a = i >= FIRST && answers[i - FIRST];
    return a ? (a === "works" ? "works" : "failed") : kind;
  };
  const count = { check: waiting.length, decide: choice === null ? 1 : 0, next: 0 };
  const view = pile === "check" ? (now === undefined ? "caught" : failing ? `wrong-${now}` : `check-${now}`) : pile;
  const a = t.app;

  return (
    <section className="demo" aria-label={t.label}>
      <div className="frame">
        <aside className="rail" aria-hidden>
          <p><Logo size={24} /><b>Bean Garden</b></p>
          <ul>
            {([[House, a.home], [ListTodo, a.plan], [History, a.history], [Brain, a.memory], [Files, a.files]] as const).map(([Icon, name], i) => <li key={name} data-on={!i || undefined}><Icon size={16} strokeWidth={1.75} />{name}</li>)}
          </ul>
          <ul>
            {([[Search, a.find], [NotebookPen, a.thought], [Share2, a.share], [Settings, a.settings]] as const).map(([Icon, name]) => <li key={name}><Icon size={16} strokeWidth={1.75} />{name}</li>)}
          </ul>
        </aside>
        <div className="desk">
          <Caption />
          <div className="top">
            <div><h2>{a.title}</h2><p className="soft">{a.state}</p></div>
            <div className="segment" role="tablist" aria-label={t.label}>
              {PILES.map((p, i) => (
                <button key={p} type="button" role="tab" id={`${id}-${p}`} aria-controls={`${id}-stage`} aria-selected={pile === p} tabIndex={pile === p ? 0 : -1} onClick={() => go(p)} onKeyDown={(e) => tabKeys(e, i, PILES.length, (n) => go(PILES[n]))}>
                  {pile === p && <motion.i layoutId={`${id}-lit`} transition={spring.quick} />}
                  <span>{t[p]}{count[p] > 0 && <b>{count[p]}</b>}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="stage" ref={stage} id={`${id}-stage`} role="tabpanel" aria-labelledby={`${id}-${pile}`}>
            <AnimatePresence mode="popLayout" initial={false} custom={way}>
              <motion.div key={view} className="stage-in" custom={way} variants={swap} initial="in" animate="here" exit="out" transition={spring.quick}>
                {view === "caught" ? (
                  <div className="caught">
                    <Sign is="works" size={40} />
                    <h3>{t.caught}</h3>
                    <p className="soft">{t.caughtHint}</p>
                    <Button icon={RotateCcw} onClick={again}>{t.again}</Button>
                  </div>
                ) : pile === "check" ? (
                  <>
                    <Shot src={PICTURES[now]} alt={t.picture} />
                    <div className="side">
                      {failing ? <Wrong t={t} back={() => fail(false)} send={(why) => settle(now, "fails", why)} /> : <Checking t={t} at={now} works={() => void works()} fails={() => fail(true)} />}
                    </div>
                  </>
                ) : pile === "decide" ? (
                  <Decision t={t} choice={choice} choose={choose} />
                ) : (
                  <Next t={t} />
                )}
              </motion.div>
            </AnimatePresence>
            <AnimatePresence>
              {ticked && (
                <motion.div className="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={spring.quick}>
                  <Tick />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="axis" aria-hidden>
            <div className="track" ref={track}>
              {LINE.map((kind, i) => <i key={i} data-ahead={i > 10 || undefined}><s className="dot" data-is={cell(kind, i)} data-size={SIZES[i]} data-new={(i >= FIRST && answers[i - FIRST]) || undefined} /></i>)}
            </div>
            <p className="ends"><span>{t.since}</span><span>{t.now}</span><span>{t.planned}</span></p>
          </div>
        </div>
      </div>
      <p className="sr" role="status">{said}</p>
    </section>
  );
}

function Shot({ src, alt }: { src: string; alt: string }) {
  const url = file(`garden/${src}`);
  const small = file(`garden/${src.replace(/\.webp$/, "-660.webp")}`);
  return (
    <div className="pane">
      <img className="haze" src={small} alt="" aria-hidden width={660} height={452} decoding="async" />
      <img className="shot" src={url} srcSet={`${small} 660w, ${url} 1140w`} sizes="(max-width: 720px) 88vw, 480px" alt={alt} width={1140} height={780} fetchPriority="high" decoding="sync" />
    </div>
  );
}

function Checking({ t, at, works, fails }: { t: Text["desk"]; at: number; works: () => void; fails: () => void }) {
  const c = t.checks[at];
  return (
    <>
      <Who who={c.who} when={`${c.when} · ${t.of.replace("{at}", String(at + 1)).replace("{of}", "2")}`} />
      <h3>{c.title}</h3>
      <p className="soft">{c.what}</p>
      <ol className="todo">{c.steps.map((s, i) => <li key={s}><span>{i + 1}</span>{s}</li>)}</ol>
      <div className="acts">
        <Button big onClick={fails}>{t.fails}</Button>
        <Button big tone="ok" icon={Check} onClick={works}>{t.works}</Button>
      </div>
    </>
  );
}

function Wrong({ t, back, send }: { t: Text["desk"]; back: () => void; send: (reason: string) => void }) {
  const [reason, setReason] = useState<string | null>(null);
  return (
    <>
      <h3>{t.wrong}</h3>
      <p className="soft">{t.wrongHint}</p>
      <div className="chips">{t.reasons.map((r) => <button key={r} type="button" aria-pressed={reason === r} onClick={() => setReason(r)}>{r}</button>)}</div>
      <div className="acts">
        <Button big onClick={back}>{t.back}</Button>
        <Button big tone="accent" disabled={!reason} onClick={() => send(reason!)}>{t.send}</Button>
      </div>
    </>
  );
}

function Decision({ t, choice, choose }: { t: Text["desk"]; choice: number | null; choose: (i: number) => void }) {
  const d = t.decision;
  return (
    <div className="side wide">
      <Who who={d.who} when={d.when} />
      <h3>{d.title}</h3>
      <p className="soft">{d.why}</p>
      <div className="versus">
        {d.options.map((o, i) => (
          <div key={o.name} className="option" data-on={choice === i || undefined}>
            <h4>{o.name}</h4>
            <p><Plus size={16} strokeWidth={1.75} aria-hidden />{o.good}</p>
            <p><Minus size={16} strokeWidth={1.75} aria-hidden />{o.bad}</p>
            <Button tone={choice === i ? "accent" : ""} icon={choice === i ? Check : undefined} aria-label={`${choice === i ? d.chosen : d.choose}: ${o.name}`} onClick={() => choose(i)}>{choice === i ? d.chosen : d.choose}</Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Next({ t }: { t: Text["desk"] }) {
  const [copied, copy] = useCopy();
  return (
    <>
      <div className="pane paper"><p>{t.task.prompt}</p></div>
      <div className="side">
        <h3>{t.task.title}</h3>
        <p className="soft">{t.task.done}</p>
        <div className="acts"><Button big tone="accent" icon={copied ? Check : Copy} onClick={() => copy(t.task.prompt)}>{copied ? t.task.copied : t.task.copy}</Button></div>
      </div>
    </>
  );
}

function Tick() {
  return (
    <motion.svg className="tick" width={72} height={72} viewBox="0 0 72 72" initial={{ scale: 0.88, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring.pop} aria-hidden>
      <circle cx="36" cy="36" r="34" fill="var(--ok)" />
      <motion.path d="M22 37.5l9.5 9.5L50.5 27" fill="none" stroke="var(--on-ok)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.24, delay: 0.08, ease: [0.3, 0, 0.2, 1] }} />
    </motion.svg>
  );
}

/** The answer falls onto the line and becomes part of the project. */
async function spark(from: Element | null | undefined, goal: Element | undefined) {
  if (!from || !goal) return;
  const [a, b] = [from.getBoundingClientRect(), goal.getBoundingClientRect()];
  const dot = document.createElement("i");
  dot.className = "spark";
  document.body.append(dot);
  // Placed on the page, not on the window, so scrolling meanwhile doesn't pull it off course.
  const x = [a.x + a.width / 2 + scrollX, b.x + b.width / 2 + scrollX];
  const y = [a.y + a.height / 2 + scrollY, b.y + b.height / 2 + scrollY];
  void animate(dot, { x }, { duration: 0.4, ease: [0.3, 0, 0.4, 1] });
  await animate(dot, { y, scale: [1, 0.5] }, { duration: 0.4, ease: [0.6, 0, 0.8, 0.6] });
  void animate(dot, { opacity: 0, scale: 3 }, { duration: 0.24 }).then(() => dot.remove());
}
