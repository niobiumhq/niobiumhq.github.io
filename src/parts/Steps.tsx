import { Check, FileText } from "lucide-react";
import type { ReactNode } from "react";
import type { Text } from "../text/type";
import { Badge, Head, Sign, Who } from "./ui";
import "./Steps.css";

/** The whole idea in three pictures. They stand still. */
export function Steps({ t }: { t: Text }) {
  const c = t.desk.checks[1];
  const scenes: ReactNode[] = [
    <><Who who={c.who} /><b>{c.title}</b><small className="path"><FileText size={16} strokeWidth={1.75} />changes/week-view.md</small></>,
    <><b>{c.title}</b><span className="answers"><i className="btn">{t.desk.fails}</i><i className="btn ok"><Check size={16} strokeWidth={1.75} />{t.desk.works}</i></span></>,
    <><p className="who"><Badge name="codex" size={20} /><b>Codex</b></p><b>{t.steps.reading}</b><small className="path"><Sign is="works" />{c.title}</small></>,
  ];
  return (
    <section className="part steps wrap" id="how">
      <Head t={t.steps.title} />
      <ol>
        {t.steps.items.map((s, i) => (
          <li key={s.title}>
            <div className="card act" aria-hidden>{scenes[i]}</div>
            <i className="dot" data-is={(["waits", "works", "now"] as const)[i]} aria-hidden />
            <h3>{s.title}</h3>
            <p className="soft">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
