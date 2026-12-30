import { Check, Laptop } from "lucide-react";
import { createContext, useContext } from "react";
import { useCopy } from "../lib/copy";
import { LINKS } from "../links";
import type { Text } from "../text/type";
import { Button, Windows } from "./ui";
import "./Get.css";

/** Called when a download starts, so the page can say what comes next. */
export const Started = createContext(() => {});

/** The page's main button. A phone can't run the installer, so there it sends the link on instead. */
export function Get({ t, see }: { t: Text["hero"]; see?: string }) {
  const [sent, copy] = useCopy();
  const started = useContext(Started);
  const send = () => {
    const url = location.origin + location.pathname;
    if (navigator.share) navigator.share({ title: "Niobium", url }).catch(() => {});
    else copy(url);
  };
  return (
    <div className="get">
      <div>
        <Button big tone="ink" className="pill on-phone" icon={sent ? Check : Laptop} onClick={send}>{sent ? t.sent : t.send}</Button>
        <a className="btn big pill load" href={LINKS.download} onClick={started}><Windows size={16} />{t.get}</a>
        {see && <a className="btn big pill off-phone" href={see}>{t.see}</a>}
      </div>
      <p className="hint on-phone">{t.phone}</p>
      <p className="hint on-other">{t.other}</p>
      <span className="sr" role="status">{sent && t.sent}</span>
    </div>
  );
}
