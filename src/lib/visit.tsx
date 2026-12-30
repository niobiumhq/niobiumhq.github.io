import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from "react";
import type { SignName } from "../parts/ui";

/** Something the visitor did on this page. It is kept in memory only and leaves with the tab. */
export type Note = { sign: SignName; what: string; about: string };
type Visit = { notes: Record<string, Note>; write: (key: string, note: Note | null) => void };

const Context = createContext<Visit>({ notes: {}, write: () => {} });
export const useVisit = () => useContext(Context);

export function VisitProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<Record<string, Note>>({});
  const write = useCallback((key: string, note: Note | null) => {
    setNotes(({ [key]: old, ...rest }) => (note ? { ...rest, [key]: note } : old ? rest : { ...rest }));
  }, []);
  const value = useMemo(() => ({ notes, write }), [notes, write]);
  return <Context value={value}>{children}</Context>;
}
