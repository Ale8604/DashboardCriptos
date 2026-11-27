import { useEffect, useState } from "react";

/** Estado que se guarda en localStorage. */
export default function useLocal(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved != null ? JSON.parse(saved) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignorar */ }
  }, [key, value]);
  return [value, setValue];
}
