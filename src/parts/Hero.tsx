import { useState } from "react";
import { LINKS, RELEASE } from "../links";
import { AGENTS } from "../marks";
import type { Text } from "../text/type";
import { Desk } from "./Desk";
import { Get } from "./Get";
import { Badge, Logo } from "./ui";
import "./Hero.css";

export function Hero({ t }: { t: Text }) {
  const h = t.hero;
  const [done, setDone] = useState(false);
  return (
    <section className="hero" data-done={done || undefined}>
      <div className="wrap">
        <h1 className="display giant">{h.title.map((line) => <Line key={line} text={line} />)}</h1>
        <p className="lead">{h.lead}</p>
        <Get t={h} see="#how" />
        <ul className="facts">
          {h.facts.map((f) => <li key={f}>{f}</li>)}
          <li><a href={LINKS.release}>v{RELEASE.version}</a></li>
        </ul>
        <div className="works-with">
          <p>{h.works}</p>
          <ul>{AGENTS.map(([k, name]) => <li key={k}><Badge name={k} />{name}</li>)}</ul>
        </div>
        <Desk t={t.desk} onMood={setDone} />
        <p className="sample">{h.sample}</p>
      </div>
    </section>
  );
}

/** The sign belongs to the word after it. On a phone each line breaks right before the sign. */
function Line({ text }: { text: string }) {
  const [, start, sign, rest] = text.match(/^(.*?) \{(\w+)\} (.*)$/)!;
  return (
    <span>
      {start}{" "}
      <i className="held">{sign === "agents" ? <i className="fan">{AGENTS.slice(0, 3).map(([k]) => <Badge key={k} name={k} size="1em" />)}</i> : <i className="steps-tile"><Logo size="1em" /></i>}&nbsp;{rest}</i>
    </span>
  );
}
