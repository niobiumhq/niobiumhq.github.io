import { Languages } from "lucide-react";
import { type Note, useVisit } from "../lib/visit";
import { LINKS, RELEASE } from "../links";
import { type Lang, LANGS, NAMES, type Text } from "../text/type";
import { Get } from "./Get";
import { home, remember } from "./Nav";
import { Plate } from "./Plate";
import { Mark, Sign } from "./ui";
import "./End.css";

/** One band for each thing a visitor can do here. */
const LAYERS = [36, 48, 62, 112, 134, 160];

/** The last word, and a plate that is bare until the visitor has done something. */
export function End({ t }: { t: Text }) {
  const e = t.end;
  const notes = Object.entries(useVisit().notes);
  return (
    <section className="part end wrap">
      <div className="last">
        <h2 className="display">{e.title[0]} <span>{e.title[1]}</span></h2>
        <div><p className="lead">{e.lead}</p><Get t={t.hero} /></div>
      </div>
      <aside className="visit" aria-label={e.notes.name}>
        <Plate layers={LAYERS.map((nm, i) => (i < notes.length ? nm : 0))} />
        {notes.length ? (
          <ul>{notes.map(([k, n]) => <li key={k}><Sign is={n.sign} /><span><b>{n.what}</b><small>{says(e.notes, n, k)}</small></span></li>)}</ul>
        ) : (
          <div className="blank"><p>{e.notes.empty}</p><a className="text-link" href="#main">{e.notes.try}</a></div>
        )}
        <p className="hint"><code>{e.notes.name}</code>{e.notes.tab}</p>
      </aside>
    </section>
  );
}

const says = (t: Text["end"]["notes"], n: Note, key: string) =>
  key === "decision" ? `${t.chose}. ${n.about}` : key === "undo" ? t.undone : key === "memory" ? t.lost : key === "installer" ? t.real : n.sign === "works" ? t.tried : `${t.sent}: ${n.about}`;

export const Foot = ({ t, lang }: { t: Text; lang: Lang }) => (
  <footer className="foot wrap">
    <div>
      <a href={LINKS.source}><Mark name="github" size={16} />{t.nav.source}</a>
      <a href={LINKS.release}>{t.foot.release} v{RELEASE.version}</a>
      <a href={LINKS.install}>{t.foot.install}</a>
      <a href={LINKS.licence}>{t.foot.licence}</a>
      <a href={LINKS.others}>{t.foot.others}</a>
      <a href={LINKS.x}>X: @niobium_hq</a>
    </div>
    <nav aria-label={t.nav.language}>
      {LANGS.map((l) => <a key={l} href={home(l)} hrefLang={l} lang={l} aria-current={l === lang ? "page" : undefined} onClick={() => remember(l)}>{NAMES[l]}</a>)}
      <a href={LINKS.issues}><Languages size={16} strokeWidth={1.75} aria-hidden />{t.foot.translate}</a>
    </nav>
    <p>{t.foot.free}</p>
  </footer>
);
