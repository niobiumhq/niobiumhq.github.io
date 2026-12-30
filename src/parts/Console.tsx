import { AnimatePresence, animate, motion, useMotionValue, useReducedMotionConfig } from "motion/react";
import { ArrowDownToLine, ArrowUpFromLine, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { spring } from "../lib/motion";
import { useVisit } from "../lib/visit";
import { AGENTS } from "../marks";
import type { Text } from "../text/type";
import { bands } from "../lib/film";
import { PROJECT } from "./Plate";
import { Badge, Button, Logo, Mark } from "./ui";
import "./Console.css";

/** How far the memory stands out of its slot, and how far a hand must pull to mean it. */
const LIFT = 40;
const MEANT = 20;

/** Change the agent and the work goes on. Take the memory out and it doesn't. */
export function Console({ t: c }: { t: Text["console"] }) {
  const calm = useReducedMotionConfig();
  const { write } = useVisit();
  const [agent, setAgent] = useState(0);
  const [memory, setMemory] = useState(true);
  // Every question gets a number, so asking the same thing twice is answered twice. 0 is the page before anyone asked.
  const [turn, setTurn] = useState(0);
  const press = (i: number) => {
    setAgent(i);
    setTurn((n) => n + 1);
  };
  const plug = (on: boolean) => {
    setMemory(on);
    setTurn((n) => n + 1);
    if (!on) write("memory", { sign: "failed", what: AGENTS[agent][1], about: "lost" });
  };
  const [id, name] = AGENTS[agent];
  const reply = (memory ? c.knows : c.lost)[agent % 3];
  return (
    <section className="part wrap">
      <header className="head">
        <h2 className="display">
          {c.before} <Name name={name} plain={c.any} /><span>{c.after}</span>
        </h2>
        <p className="lead">{c.lead}</p>
      </header>
      <div className="console" role="group" aria-label={c.label}>
        <div className="keys">
          {AGENTS.map(([k, n], i) => (
            <button key={k} type="button" className="key" data-agent={k} aria-pressed={agent === i} onClick={() => press(i)}><Mark name={k} size={32} /><b>{n}</b></button>
          ))}
        </div>
        <div className="bay">
          <div className="slot">
            <Cartridge label={c.memory} memory={memory} plug={plug} />
            <Button className="eject" icon={memory ? ArrowUpFromLine : ArrowDownToLine} onClick={() => plug(!memory)}>{memory ? c.out : c.in}</Button>
          </div>
          <div className="screen" data-lost={!memory || undefined}>
            <p className="who"><Badge name={id} size={20} /><b>{name}</b><span>{memory ? c.reads : c.blank}</span></p>
            <div className="talk" aria-hidden>
              <motion.p key={`you-${turn}`} className="you" initial={turn ? { y: 12, opacity: 0 } : false} animate={{ y: 0, opacity: 1 }} transition={spring.move}>{c.you}</motion.p>
              <motion.p key={`read-${turn}`} className="read" data-none={!memory || undefined} initial={turn ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ ...spring.quick, delay: 0.3 }}>
                {["STATE.md", "RULES.md", "changes/"].map((f) => <span key={f}><FileText size={16} strokeWidth={1.75} />{f}</span>)}
              </motion.p>
              <Typed key={turn} text={reply} still={!turn || !!calm} />
            </div>
            <p className="sr" role="status">{turn > 0 && `${name}: ${reply}`}</p>
          </div>
        </div>
      </div>
      <p className="hint under">{c.note}</p>
    </section>
  );
}

/** Pull it, tap it, or use the button next to it. */
function Cartridge({ label, memory, plug }: { label: string; memory: boolean; plug: (on: boolean) => void }) {
  const y = useMotionValue(0);
  const calm = useReducedMotionConfig();
  const [hand, setHand] = useState(false);
  // On a touch screen a pull means scrolling, so there it is only tapped.
  useEffect(() => setHand(matchMedia("(pointer: fine)").matches), []);
  const settle = (on: boolean) => animate(y, on ? 0 : -LIFT, calm ? { duration: 0 } : spring.move);
  useEffect(() => void settle(memory), [memory, calm]);
  return (
    <motion.div className="cart" data-out={!memory || undefined} aria-hidden tabIndex={-1} style={{ y }} drag={hand && "y"} dragConstraints={{ top: -LIFT, bottom: 0 }} dragElastic={0.08} dragMomentum={false} onTap={() => plug(!memory)}
      onDragEnd={(_, { offset }) => {
        if (memory ? offset.y < -MEANT : offset.y > MEANT) plug(!memory);
        else void settle(memory);
      }}>
      <Logo size={32} /><span><b>{label}</b><small>niobium/</small></span>
      <i className="film" style={{ background: bands(PROJECT) }} />
      <i className="pins" />
    </motion.div>
  );
}

/** The name in the headline is the agent that is chosen. */
function Name({ name, plain }: { name: string; plain: string }) {
  return (
    <b className="agents">
      <span className="sr">{plain}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={name} aria-hidden className="agent" initial={{ y: "40%", opacity: 0 }} animate={{ y: "0%", opacity: 1 }} exit={{ y: "-40%", opacity: 0 }} transition={spring.move}>{name}</motion.span>
      </AnimatePresence>
    </b>
  );
}

/** The whole reply has its place from the start, so nothing jumps while it is being written. */
function Typed({ text, still }: { text: string; still: boolean }) {
  const [n, setN] = useState(still ? text.length : 0);
  useEffect(() => {
    if (still) return;
    let frame = 0;
    const from = performance.now() + 600;
    const step = (now: number) => {
      setN(Math.max(0, Math.floor((now - from) / 14)));
      if (now - from < text.length * 14) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [text, still]);
  return <p className="says">{text.slice(0, n)}{n < text.length && <><i className="caret" /><span className="unsaid">{text.slice(n)}</span></>}</p>;
}
