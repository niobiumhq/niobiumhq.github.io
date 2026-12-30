import { useInView } from "motion/react";
import { Languages } from "lucide-react";
import { useRef } from "react";
import { type Note, useVisit } from "../lib/visit";
import { LINKS, RELEASE } from "../links";
import { type Lang, LANGS, NAMES, type Text } from "../text/type";
import { Get } from "./Get";
import { home, remember } from "./Nav";
import { Logo, Mark, Sign } from "./ui";
import "./End.css";

/** The last word, and a small file with what the visitor did here. */
export function End({ t }: { t: Text }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const e = t.end;
  return (
    <section className="part end wrap">
      <div className="card">
        <div ref={ref}>
          <Logo size={96} rise={seen} />
          <h2 className="display">{e.title[0]} <span>{e.title[1]}</span></h2>
          <p className="lead">{e.lead}</p>
          <Get t={t.hero} />
        </div>
        <Notes t={e.notes} />
      </div>
    </section>
  );
}

function Notes({ t }: { t: Text["end"]["notes"] }) {
  const notes = Object.entries(useVisit().notes);
  const says = (n: Note, key: string) =>
    key === "decision" ? `${t.chose}. ${n.about}` : key === "undo" ? t.undone : key === "memory" ? t.lost : key === "installer" ? t.real : n.sign === "works" ? t.tried : `${t.sent}: ${n.about}`;
  return (
    <aside className="notes" aria-label={t.name}>
      <p className="path">{t.name}</p>
      {notes.length ? (
        <ul>{notes.map(([k, n]) => <li key={k}><Sign is={n.sign} /><span><b>{n.what}</b><small>{says(n, k)}</small></span></li>)}</ul>
      ) : (
        <div className="blank"><p>{t.empty}</p><a className="text-link" href="#main">{t.try}</a></div>
      )}
      <p className="hint">{t.tab}</p>
    </aside>
  );
}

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
