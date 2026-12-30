import { useEffect, useState } from "react";

/** Copies a text and says so for a moment. */
export function useCopy(): [boolean, (text: string) => void] {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!n) return;
    const back = setTimeout(() => setN(0), 2200);
    return () => clearTimeout(back);
  }, [n]);
  return [n > 0, (text) => void navigator.clipboard?.writeText(text).then(() => setN((x) => x + 1), () => {})];
}
