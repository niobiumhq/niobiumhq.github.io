import { AnimatePresence, type MotionValue, motion, useMotionValueEvent, useReducedMotionConfig, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import { type Ref, useRef, useState } from "react";
import { spring } from "../lib/motion";
import { useVisit } from "../lib/visit";
import { file } from "../links";
import type { Day, Text } from "../text/type";
import { Plate } from "./Plate";
import { Sign, type SignName, Who } from "./ui";
import "./Past.css";

/** The day the visitor may have checked in the app above, and the one that was taken back. */
const [CHECKED, UNDONE] = [26, 19];

/** A band for each day, oldest first. */
const LAYERS = [36, 50, 104, 130, 158];

/** Days stand behind each other. Scrolling down walks back: today passes you, the day before comes closer.
 *  On a phone, and for people who want less motion, it is a plain list. */
export function Past({ t }: { t: Text["past"] }) {
  const ref = useRef<HTMLElement>(null);
  const last = t.days.length - 1;
  const calm = useReducedMotionConfig();
  const { notes } = useVisit();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // Every day stands still for a while, so most of the way there is one clear picture.
  const stops = t.days.flatMap((_, i) => [(i + 0.12) / (last + 1), (i + 0.72) / (last + 1)]);
  const raw = useTransform(scrollYProgress, stops, t.days.flatMap((_, i) => [i, i]));
  const at = useSpring(raw, { stiffness: 260, damping: 40, mass: 0.6 });
  const [day, setDay] = useState(0);
  const [way, setWay] = useState(1);
  const metal = useRef<{ set: (layers: number[], still?: boolean) => void }>(null);
  useMotionValueEvent(at, "change", (v) => {
    // Walking back, the newer layers come off the metal again.
    metal.current?.set(LAYERS.map((nm, i) => nm * Math.min(1, Math.max(0, last - v - i + 1))), true);
    const next = Math.min(last, Math.max(0, Math.round(v)));
    if (next === day) return;
    setWay(next > day ? 1 : -1);
    setDay(next);
  });
  const sign = (d: Day): SignName => (d.n === UNDONE ? "undone" : d.n === CHECKED ? (notes["check-1"]?.sign ?? "waits") : "works");
  const said: Partial<Record<SignName, string>> = { undone: t.undone, works: t.works, waits: t.waits, failed: notes["check-1"]?.about };
  const walk = (i: number) => {
    const e = ref.current!;
    scrollTo({ top: e.offsetTop + (e.offsetHeight - innerHeight) * ((i + 0.42) / (last + 1)), behavior: calm ? "instant" : "smooth" });
  };
  const d = t.days[day];
  const what = (d: Day) => (
    <>
      <h3>{d.title}</h3>
      <p>{d.text}</p>
      <Who who={d.who} />
      <p className="fate"><Sign is={sign(d)} />{said[sign(d)]}</p>
    </>
  );
  return (
    <section className="past night" ref={ref}>
      <div className="past-view">
        <header className="wrap">
          <h2 className="display">{t.title[0]} <span>{t.title[1]}</span></h2>
          <a className="btn past-skip" href="#folder">{t.skip}<ArrowDown size={16} strokeWidth={1.75} aria-hidden /></a>
        </header>
        <p className="lead wrap past-lead">{t.lead}</p>
        <ol className="days wrap">
          {t.days.map((x) => (
            <li key={x.n}>
              <p className="date">{x.weekday}, <b>{x.n} {x.month}</b></p>
              <Picture d={x} />
              {what(x)}
            </li>
          ))}
        </ol>
        <div className="wrap past-main" aria-hidden>
          <div className="when">
            <p>{d.weekday}</p>
            <b>
              <AnimatePresence mode="popLayout" initial={false} custom={way}>
                <motion.span key={d.n} custom={way} variants={{ in: (w: number) => ({ y: w * 32, opacity: 0 }), here: { y: 0, opacity: 1 }, out: (w: number) => ({ y: w * -32, opacity: 0 }) }} initial="in" animate="here" exit="out" transition={spring.move}>{d.n}</motion.span>
              </AnimatePresence>
            </b>
            <p>{d.month}</p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={d.n} className="what" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
                {what(d)}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="stack">{t.days.map((x, i) => <Slab key={x.n} d={x} i={i} at={at} of={t.days.length} />)}</div>
        </div>
        <Way t={t} metal={metal} day={day} sign={sign} walk={walk} />
      </div>
    </section>
  );
}

const Picture = ({ d }: { d: Day }) => (
  <img
    src={file(`garden/${d.picture}`)}
    srcSet={`${file(`garden/${d.picture.replace(/\.webp$/, "-660.webp")}`)} 660w, ${file(`garden/${d.picture}`)} 1140w`}
    sizes="(max-width: 960px) 88vw, 620px"
    alt=""
    width={1140}
    height={780}
    loading="lazy"
    decoding="async"
  />
);

function Slab({ d, i, at, of }: { d: Day; i: number; at: MotionValue<number>; of: number }) {
  // Ahead of the visitor is positive, already passed is negative.
  const far = useTransform(at, (v) => i - v);
  const transform = useTransform(far, (f) => (f >= 0 ? `translateY(${-f * 9}%) scale(${1 - f * 0.08})` : `translateY(${-f * 32}%) scale(${1 - f * 0.12})`));
  const opacity = useTransform(far, (f) => (f < 0 ? Math.max(0, 1 + f * 1.8) : f > 3 ? Math.max(0, 4 - f) : 1));
  const dusk = useTransform(far, (f) => Math.min(0.85, Math.max(0, f) * 0.34));
  const visibility = useTransform(opacity, (o) => (o < 0.01 ? "hidden" : "visible"));
  return (
    <motion.div className="slab" style={{ transform, opacity, visibility, zIndex: of - i }}>
      <Picture d={d} />
      <motion.i style={{ opacity: dusk }} />
    </motion.div>
  );
}

/** The days as the metal remembers them, from the first to the last. Each one can be pressed. */
function Way({ t, metal, day, sign, walk }: { t: Text["past"]; metal: Ref<{ set: (layers: number[], still?: boolean) => void }>; day: number; sign: (d: Day) => SignName; walk: (i: number) => void }) {
  return (
    <div className="way" role="group" aria-label={t.axis}>
      <Plate layers={LAYERS} handle={metal} />
      {t.days.map((d, i) => [d, i] as const).reverse().map(([d, i]) => (
        <button key={d.n} type="button" aria-current={i === day ? "date" : undefined} aria-label={`${d.n} ${d.month}: ${d.title}`} onClick={() => walk(i)}>
          <span>{d.n}</span><Sign is={sign(d)} />
        </button>
      ))}
    </div>
  );
}
