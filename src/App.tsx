import { MotionConfig } from "motion/react";
import { useCallback, useState } from "react";
import { VisitProvider } from "./lib/visit";
import { Ask } from "./parts/Ask";
import { Console } from "./parts/Console";
import { End, Foot } from "./parts/End";
import { Faq } from "./parts/Faq";
import { Folder } from "./parts/Folder";
import { Started } from "./parts/Get";
import { Hero } from "./parts/Hero";
import { Install, Toast } from "./parts/Install";
import { Nav } from "./parts/Nav";
import { Past } from "./parts/Past";
import { Steps } from "./parts/Steps";
import type { Lang, Text } from "./text/type";

export function App({ lang, t }: { lang: Lang; t: Text }) {
  const [toast, setToast] = useState(false);
  // Only Windows can do something with the file, so only there the page says what comes next.
  const started = useCallback(() => setToast(document.documentElement.dataset.on === "windows"), []);
  return (
    <MotionConfig reducedMotion="user">
      <VisitProvider>
        <Started value={started}>
          <a className="skip" href="#main">{t.skip}</a>
          <Nav lang={lang} t={t} />
          <main id="main">
            <Hero t={t} />
            <Steps t={t} />
            <Console t={t.console} />
            <Ask t={t} lang={lang} />
            <Past t={t.past} />
            <Folder t={t} />
            <Install t={t.install} />
            <Faq t={t.faq} />
            <End t={t} />
          </main>
          <Foot t={t} lang={lang} />
          <Toast t={t.hero} on={toast} close={() => setToast(false)} />
        </Started>
      </VisitProvider>
    </MotionConfig>
  );
}
