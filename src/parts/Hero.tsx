import { LINKS, RELEASE } from "../links";
import { useVisit } from "../lib/visit";
import { AGENTS } from "../marks";
import type { Text } from "../text/type";
import { Desk } from "./Desk";
import { Get } from "./Get";
import { NEXT, Plate, PROJECT } from "./Plate";
import { Mark } from "./ui";
import "./Hero.css";

const ANSWERS = ["check-0", "check-1", "decision"];

export function Hero({ t }: { t: Text }) {
  const h = t.hero;
  const { notes } = useVisit();
  // Whatever was answered is one more layer on the metal, also when the answer was no.
  const said = ANSWERS.filter((k) => notes[k]).length;
  return (
    <section className="hero" data-done={said === ANSWERS.length || undefined}>
      <div className="wrap opening">
        <h1 className="display"><span className="thin">{h.title[0]}</span> <span>{h.title[1]}</span></h1>
        <p className="lead">{h.lead}</p>
        <div className="offer-it">
          <Get t={h} see="#how" />
          <ul className="facts">
            {h.facts.map((f) => <li key={f}>{f}</li>)}
            <li><a href={LINKS.release}>v{RELEASE.version}</a></li>
          </ul>
        </div>
      </div>
      <div className="bench">
        <Plate layers={[...PROJECT, ...NEXT.map((nm, i) => (i < said ? nm : 0))]} />
        <div className="wrap"><Desk t={t.desk} /></div>
      </div>
      <div className="wrap below">
        <p>{h.sample} {h.stripes}</p>
        <div className="works-with">
          <h2>{h.works}</h2>
          <ul>{AGENTS.map(([k, name]) => <li key={k}><Mark name={k} size={20} />{name}</li>)}</ul>
        </div>
      </div>
      <p className="wrap metal">{h.metal}</p>
    </section>
  );
}
