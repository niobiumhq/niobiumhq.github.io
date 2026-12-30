import { Check, ChevronDown, Menu } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import { file, LINKS } from "../links";
import { type Lang, LANGS, NAMES, type Text } from "../text/type";
import { Started } from "./Get";
import { Logo, Mark, Windows } from "./ui";
import "./Nav.css";

export const home = (l: Lang) => file(l === "en" ? "" : `${l}/`);
export const remember = (l: Lang) => {
  try {
    localStorage.setItem("lang", l);
  } catch {}
};

/** A plain bar on the page's own grid. It gets a line when something passes under it. */
export function Nav({ lang, t }: { lang: Lang; t: Text }) {
  const [night, setNight] = useState(false);
  const [under, setUnder] = useState(false);
  const [offer, setOffer] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const started = useContext(Started);
  useEffect(() => {
    // The bar takes the night material while the past is under it.
    const seen = new IntersectionObserver(([e]) => setNight(e.isIntersecting), { rootMargin: "-30px 0px -94% 0px" });
    seen.observe(document.querySelector(".past")!);
    // The button here gets its full colour when the big one has left, so there is only one loud button at a time.
    const gone = new IntersectionObserver(([e]) => setOffer(!e.isIntersecting && e.boundingClientRect.top < 0));
    gone.observe(document.querySelector(".hero .get")!);
    const top = new IntersectionObserver(([e]) => setUnder(!e.isIntersecting));
    top.observe(document.querySelector(".top-edge")!);
    return () => (seen.disconnect(), gone.disconnect(), top.disconnect());
  }, []);
  const links = (
    <>
      <a href="#how">{t.nav.how}</a>
      <a href="#faq">{t.nav.faq}</a>
      <a href={LINKS.source}><Mark name="github" size={16} />{t.nav.source}</a>
    </>
  );
  return (
    <header>
      <i className="top-edge" />
      <div className={`nav${night ? " night" : ""}`} data-under={under || undefined}>
        <div className="wrap">
        <a className="name" href={home(lang)}><Logo size={28} />Niobium</a>
        <nav aria-label={t.nav.main}>{links}</nav>
        <button type="button" className="opener" popoverTarget="menu">
          <span className="wide"><span className="sr">{t.nav.language}: </span>{NAMES[lang]}<ChevronDown size={16} strokeWidth={1.75} aria-hidden /></span>
          <span className="narrow"><Menu size={20} strokeWidth={1.75} aria-hidden />{t.nav.menu}</span>
        </button>
        <a className="btn offer" data-loud={offer || undefined} href={LINKS.download} onClick={started}><Windows size={14} />{t.nav.get}</a>
        </div>
      </div>
      <div id="menu" popover="auto" ref={menu} className="menu glass" onClick={(e) => (e.target as Element).closest("a") && menu.current!.hidePopover()}>
        <nav className="narrow" aria-label={t.nav.menu}>{links}</nav>
        <div role="group" aria-label={t.nav.language}>
          {LANGS.map((l) => (
            <a key={l} href={home(l)} hrefLang={l} lang={l} aria-current={l === lang ? "page" : undefined} onClick={() => remember(l)}>{NAMES[l]}{l === lang && <Check size={16} strokeWidth={1.75} aria-hidden />}</a>
          ))}
        </div>
      </div>
    </header>
  );
}
