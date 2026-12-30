import { type HTMLMotionProps, motion } from "motion/react";
import { type LucideIcon, Minus, Square, X } from "lucide-react";
import type { ReactNode } from "react";
import icon from "../../public/icon.svg?raw";
import { spring } from "../lib/motion";
import { AGENTS, type Agent, MARKS, type Mark as Name, markOf } from "../marks";
import type { Two } from "../text/type";

type Props = Omit<HTMLMotionProps<"button">, "children"> & { tone?: "accent" | "ok" | "ink" | ""; big?: boolean; icon?: LucideIcon; children?: ReactNode };

/** The app's button. */
export function Button({ tone = "", big, icon: Icon, children, className = "", ...p }: Props) {
  return (
    <motion.button type="button" whileTap={{ scale: 0.97 }} transition={spring.press} className={`btn ${tone} ${big ? "big" : ""} ${className}`} {...p}>
      {Icon && <Icon size={16} strokeWidth={1.75} aria-hidden />}
      {children}
    </motion.button>
  );
}

/** A section's headline on the left and, when there is one, its first sentence on the right. */
export const Head = ({ t, lead, children }: { t: Two; lead?: string; children?: ReactNode }) => (
  <header className="head">
    <h2 className="display">{t[0]} <span>{t[1]}</span></h2>
    {lead && <p className="lead">{lead}</p>}
    {children}
  </header>
);

const TILE = icon.match(/ d="([^"]+)"/)![1];

/** Three rising steps. `rise` lets them climb into place once. */
export function Logo({ size, rise }: { size: number | string; rise?: boolean }) {
  return (
    <svg className="logo" data-rise={rise} width={size} height={size} viewBox="60 60 904 904" aria-hidden>
      <path className="tile" d={TILE} />
      <path d="M260 648V504a144 144 0 0 1 144-144v288a144 144 0 0 1-144 144z" />
      <rect x="440" y="296" width="144" height="432" rx="72" />
      <path d="M764 376v144a144 144 0 0 1-144 144V376a144 144 0 0 1 144-144z" />
    </svg>
  );
}

/** The sign of an agent, in the colour of the text around it. */
export const Mark = ({ name, size = 16 }: { name: Name; size?: number | string }) => (
  <svg className="mark" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden>
    {MARKS[name].map((d) => <path key={d} d={d} clipRule="evenodd" />)}
  </svg>
);

/** An agent's sign on a small tile in its own hue. Its name always stands next to it. */
export const Badge = ({ name, size = 24 }: { name: Agent; size?: number | string }) => (
  <i className="badge" data-agent={name} style={{ width: size, height: size }} aria-hidden><Mark name={name} size="60%" /></i>
);

/** Who did it, and when. */
export const Who = ({ who, when }: { who: string; when?: string }) => (
  <p className="who"><Badge name={markOf(who)} size={20} /><b>{AGENTS.find(([k]) => k === markOf(who))![1]}</b>{when && <span>{when}</span>}</p>
);

export type SignName = "waits" | "works" | "failed" | "undone" | "decision" | "planned";
/** What became of something. A shape for each answer, so nobody has to tell the colours apart. */
export const Sign = ({ is, size = 16 }: { is: SignName; size?: number }) => (
  <svg className="sign" data-is={is} width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {is === "waits" && <><circle cx="8" cy="8" r="6.1" /><circle cx="8" cy="8" r="2" fill="currentColor" stroke="none" /></>}
    {is === "works" && <><circle cx="8" cy="8" r="7" fill="currentColor" stroke="none" /><path d="M5.1 8.3l2 2 3.8-4.4" stroke="var(--sign-in, var(--bg))" /></>}
    {is === "failed" && <path d="M4 4l8 8M12 4l-8 8" />}
    {is === "undone" && <circle cx="8" cy="8" r="6.1" strokeDasharray="0.1 3.73" strokeWidth="2" />}
    {is === "decision" && <path d="M8 1.6L14.4 8 8 14.4 1.6 8z" />}
    {is === "planned" && <circle cx="8" cy="8" r="6.1" />}
  </svg>
);

/** Four panes: the sign people look for when they want the Windows version. */
export const Windows = ({ size = 16 }: { size?: number | string }) => (
  <svg className="mark" width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path d="M1 1h6.6v6.6H1zM8.4 1H15v6.6H8.4zM1 8.4h6.6V15H1zM8.4 8.4H15V15H8.4z" />
  </svg>
);

/** The top of a window, the way Windows 11 draws it. Only a picture: the buttons do nothing. */
export const Caption = ({ children }: { children?: ReactNode }) => (
  <div className="caption" aria-hidden>
    <span>{children}</span>
    <i><Minus size={14} strokeWidth={1.25} /></i>
    <i><Square size={11} strokeWidth={1.5} /></i>
    <i><X size={15} strokeWidth={1.25} /></i>
  </div>
);
