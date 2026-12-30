import { FileText, Folder as FolderIcon } from "lucide-react";
import { useId, useState } from "react";
import { tabKeys } from "../lib/tabs";
import { LINKS } from "../links";
import type { Text } from "../text/type";
import { Caption, Head, Mark } from "./ui";
import "./Folder.css";

/** One real page from each part of the folder, in the format that docs/format.md of the app describes. */
const pages = (t: Text): [string, string][] => {
  const [dark, week] = t.desk.checks;
  const d = t.desk.decision;
  const confetti = t.past.days[2];
  const option = (o: (typeof d.options)[number]) => `### ${o.name}\nGood: ${o.good}\nBad: ${o.bad}`;
  return [
    ["STATE.md", `## Where we are\n${t.desk.app.state}\n\n## What is next\n- ${dark.title}\n- ${week.title}\n- ${t.desk.task.title}`],
    ["RULES.md", `- ${t.ask.rule}\n- ${t.desk.task.prompt.trim().split("\n").slice(-2).join("\n- ")}`],
    ["changes/20261226-0027-week-view-v7ro.md", `---\ntitle: ${week.title}\nagent: claude-code\nsize: M\nstatus: needs-check\n---\n\n## What changed\n${week.what}\n\n## How to check\n${week.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\n## Why\n${t.past.days[0].text}`],
    ["decisions/20261225-1840-evening-hint-k2mf.md", `---\ntitle: ${d.title}\nagent: codex\nstatus: open\n---\n\n## Why it matters\n${d.why}\n\n## Options\n${d.options.map(option).join("\n\n")}`],
    ["attempts/20261219-1512-confetti-x8wd.md", `---\ntitle: ${confetti.title}\nagent: antigravity\n---\n\n## Why it failed\n${t.ask.failed[0]}\n\n## Try instead\n${d.options[0].name}`],
    ["roadmap/20261226-0930-rename-habit-h4qs.md", `---\ntitle: ${t.desk.task.title}\nstatus: todo\norder: 1\n---\n\n## Done when\n${t.desk.task.done}`],
    ["inbox/20261226-2104-crowded-b9ty.md", `---\nstatus: new\n---\n\n${t.folder.thought}`],
  ];
};

export function Folder({ t: all }: { t: Text }) {
  const t = all.folder;
  const [at, setAt] = useState(2);
  const id = useId();
  const [path, body] = pages(all)[at];
  return (
    <section className="part folder wrap" id="folder">
      <Head t={t.title} lead={t.lead} />
      <div className="explorer card">
        <div className="tree">
          <p><FolderIcon size={16} strokeWidth={1.75} aria-hidden />niobium</p>
          <div role="tablist" aria-orientation="vertical" aria-label={t.label}>
            {t.files.map(([name, what], i) => {
              const Icon = name.endsWith("/") ? FolderIcon : FileText;
              return (
                <button key={name} type="button" role="tab" id={`${id}-${i}`} aria-controls={`${id}-page`} aria-selected={at === i} tabIndex={at === i ? 0 : -1} onClick={() => setAt(i)} onKeyDown={(e) => tabKeys(e, i, t.files.length, setAt)}>
                  <Icon size={16} strokeWidth={1.75} aria-hidden /><b>{name}</b><small>{what}</small>
                </button>
              );
            })}
          </div>
        </div>
        <div className="page" role="tabpanel" id={`${id}-page`} aria-labelledby={`${id}-${at}`} tabIndex={0}>
          <Caption>{path}</Caption>
          <div className="lines" key={at}>{lines(body)}</div>
        </div>
      </div>
      <ul className="trust">
        {t.trust.map((s, i) => (
          <li key={s.title}>
            <h3>{s.title}</h3>
            <p className="soft">{s.text}</p>
            {i === 2 && <a className="text-link" href={LINKS.source}><Mark name="github" size={16} />{t.code}</a>}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Just enough Markdown to read a note: a quiet header, headings, and text. */
function lines(body: string) {
  let head = false;
  return body.split("\n").map((line, i) => {
    const fence = line === "---";
    if (fence) head = !head;
    return <p key={i} data-is={fence || head ? "meta" : line.startsWith("#") ? "heading" : undefined}>{line || "\u00a0"}</p>;
  });
}
