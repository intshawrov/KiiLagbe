"use client";
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const Ctx = createContext<{ dark: boolean; toggle: () => void }>({ dark: false, toggle: () => {} });
export const useTheme = () => useContext(Ctx);

// Tiny external store for theme (avoids setState-in-effect + hydration mismatch)
let darkCache: boolean | null = null;
const listeners = new Set<() => void>();
function readDark(): boolean {
  if (darkCache !== null) return darkCache;
  if (typeof window === "undefined") return false;
  const saved = localStorage.getItem("kiilagbe-theme");
  darkCache = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  return darkCache;
}
function subscribe(cb: () => void) { listeners.add(cb); return () => { listeners.delete(cb); }; }
function setDark(v: boolean) {
  darkCache = v;
  try { localStorage.setItem("kiilagbe-theme", v ? "dark" : "light"); } catch { /* ignore */ }
  document.documentElement.classList.toggle("dark", v);
  listeners.forEach((f) => f());
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const dark = useSyncExternalStore(subscribe, readDark, () => false);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
  const toggle = () => setDark(!readDark());
  return <Ctx.Provider value={{ dark, toggle }}>{children}</Ctx.Provider>;
}

export function ThemeToggle() {
  const { dark, toggle } = useTheme();
  return (
    <button type="button" onClick={toggle} aria-label="Toggle theme" className="grid size-10 place-items-center rounded-full border hover:bg-accent transition">
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}

// Tiny toast (no extra dependency)
type Toast = { id: number; msg: string; ok: boolean };
const listeners2 = new Set<(t: Toast) => void>();
export function toast(msg: string, ok = true) { const t = { id: Date.now() + Math.random(), msg, ok }; listeners2.forEach((f) => f(t)); }
export function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);
  useEffect(() => {
    const f = (t: Toast) => { setItems((i) => [...i, t]); setTimeout(() => setItems((i) => i.filter((x) => x.id !== t.id)), 3500); };
    listeners2.add(f); return () => { listeners2.delete(f); };
  }, []);
  return (
    <div className="fixed bottom-4 right-4 z-[100] space-y-2">
      {items.map((t) => (
        <div key={t.id} className={`rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${t.ok ? "bg-primary" : "bg-neutral-800"}`}>{t.msg}</div>
      ))}
    </div>
  );
}
