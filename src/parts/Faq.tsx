import { ChevronDown } from "lucide-react";
import type { Text } from "../text/type";
import { Head } from "./ui";
import "./Faq.css";

export const Faq = ({ t }: { t: Text["faq"] }) => (
  <section className="part faq wrap" id="faq">
    <Head t={t.title} />
    <div>
      {t.items.map((q) => (
        <details key={q.title} name="faq">
          <summary>{q.title}<ChevronDown size={20} strokeWidth={1.75} aria-hidden /></summary>
          <p className="soft">{q.text}</p>
        </details>
      ))}
    </div>
  </section>
);
