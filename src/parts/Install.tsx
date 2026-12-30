import { Check, Copy, FileCheck2, FileSearch, X } from "lucide-react";
import { type DragEvent, useContext, useId, useRef, useState } from "react";
import { useCopy } from "../lib/copy";
import { useVisit } from "../lib/visit";
import { LINKS, RELEASE } from "../links";
import type { Text } from "../text/type";
import { Started } from "./Get";
import { Button, Head, Logo, Sign, Windows } from "./ui";
import "./Install.css";

/** The three steps, with the one that scares people drawn so they can practise it. */
export function Install({ t }: { t: Text["install"] }) {
  const started = useContext(Started);
  return (
    <section className="part install wrap" id="install">
      <Head t={t.title} lead={t.lead} />
      <ol>
        <li className="card">
          <h3><span>1</span>{t.get.title}</h3>
          <p className="soft">{t.get.text}</p>
          <a className="fetch" href={LINKS.download} onClick={started}><Logo size={72} /><span><b>{RELEASE.file}</b><small>v{RELEASE.version} · {RELEASE.size}</small></span></a>
        </li>
        <li className="card">
          <h3><span>2</span>{t.warn.title}</h3>
          <p className="soft">{t.warn.text}</p>
          <Warning t={t.warn} />
        </li>
        <li className="card">
          <h3><span>3</span>{t.pick.title}</h3>
          <p className="soft">{t.pick.text}</p>
          <Lines t={t.pick} />
        </li>
      </ol>
      <Checksum t={t.check} />
    </section>
  );
}

/** What Windows shows for a program without a paid signature. It is a drawing and says so. */
function Warning({ t }: { t: Text["install"]["warn"] }) {
  const [step, setStep] = useState<"closed" | "open" | "ran">("closed");
  const id = useId();
  const more = useRef<HTMLButtonElement>(null);
  const run = useRef<HTMLButtonElement>(null);
  const go = (s: typeof step) => setStep(s);
  return (
    <>
      <div className="warning" role="group" aria-labelledby={id} data-step={step}>
        {step === "ran" ? (
          <div className="ran"><Sign is="works" size={24} /><p>{t.ran}</p><button type="button" className="win" autoFocus onClick={() => go("closed")}>{t.again}</button></div>
        ) : (
          <>
            <p className="big" id={id}>{t.title2}</p>
            <p>{t.text2}</p>
            {step === "closed" ? (
              <button ref={more} type="button" className="more" onClick={() => go("open")}>{t.more}</button>
            ) : (
              <dl><div><dt>{t.app}:</dt><dd>{RELEASE.file}</dd></div><div><dt>{t.publisher}:</dt><dd>{t.unknown}</dd></div></dl>
            )}
            <div className="win-acts">
              {step === "open" && <button ref={run} type="button" className="win yes" autoFocus onClick={() => go("ran")}>{t.run}</button>}
              <button type="button" className="win" onClick={() => (step === "open" ? go("closed") : more.current?.focus())}>{t.dont}</button>
            </div>
          </>
        )}
      </div>
      <p className="hint">{t.drawn}</p>
    </>
  );
}

const ADDED: [string, "file" | "block"][] = [["niobium/", "file"], ["AGENTS.md", "block"], ["GEMINI.md", "block"], [".cursor/rules/niobium.mdc", "block"], [".github/copilot-instructions.md", "block"]];

/** The list that setup shows. Anything on it can be left out. */
function Lines({ t }: { t: Text["install"]["pick"] }) {
  const [out, setOut] = useState<string[]>([]);
  return (
    <ul className="added">
      {ADDED.map(([path, what]) => {
        const left = out.includes(path);
        return (
          <li key={path}>
            <label>
              <input type="checkbox" checked={!left} onChange={() => setOut(left ? out.filter((p) => p !== path) : [...out, path])} />
              <i aria-hidden>{!left && <Check size={14} strokeWidth={2.5} />}</i>
              <span><b>{path}</b><small>{left ? t.left : t[what]}</small></span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

/** Compares a file with the published one, on the visitor's own computer. */
function Checksum({ t }: { t: Text["install"]["check"] }) {
  const { write } = useVisit();
  const [state, setState] = useState<"" | "busy" | "same" | "other">("");
  const [over, setOver] = useState(false);
  const [copied, copy] = useCopy();
  const pick = useRef<HTMLInputElement>(null);
  const compare = async (f: File | undefined) => {
    if (!f) return;
    setState("busy");
    // A file of another size can't be the same one, so a huge one is never read.
    const hash = f.size === RELEASE.bytes ? [...new Uint8Array(await crypto.subtle.digest("SHA-256", await f.arrayBuffer()))].map((b) => b.toString(16).padStart(2, "0")).join("") : "";
    const same = hash === RELEASE.sha256;
    setState(same ? "same" : "other");
    write("installer", same ? { sign: "works", what: RELEASE.file, about: "real" } : null);
  };
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    void compare(e.dataTransfer.files[0]);
  };
  return (
    <div className="checksum card" data-over={over || undefined} onDragOver={(e) => (e.preventDefault(), setOver(true))} onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(false)} onDrop={drop}>
      <div>
        <h3>{t.title}</h3>
        <p className="soft">{t.text}</p>
        <p className="sum"><span>{t.sum}</span><code>{RELEASE.sha256}</code><Button icon={copied ? Check : Copy} onClick={() => copy(RELEASE.sha256)}>{copied ? t.copied : t.copy}</Button></p>
      </div>
      <div className="verdict">
        <input ref={pick} type="file" accept=".exe" hidden onChange={(e) => (void compare(e.target.files?.[0]), (e.target.value = ""))} />
        <Button big icon={FileSearch} disabled={state === "busy"} onClick={() => pick.current!.click()}>{t.choose}</Button>
        <p role="status" data-is={state || undefined}>{state === "busy" ? t.busy : state === "same" ? <><FileCheck2 size={20} strokeWidth={1.75} aria-hidden />{t.same}</> : state === "other" ? <><X size={20} strokeWidth={1.75} aria-hidden />{t.other}</> : ""}</p>
      </div>
    </div>
  );
}

/** A note from the page: the download runs, and this is what comes next. */
export function Toast({ t, on, close }: { t: Text["hero"]; on: boolean; close: () => void }) {
  return (
    <div className="toast-place" role="status">
      {on && (
        <p className="toast glass"><Windows size={16} /><span>{t.started}</span><a href="#install" onClick={close}>{t.show}</a><button type="button" aria-label={t.close} onClick={close}><X size={16} strokeWidth={1.75} aria-hidden /></button></p>
      )}
    </div>
  );
}
