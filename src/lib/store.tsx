import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "./api";

export type Settings = Record<string, string>;
export type Config = {
  settings: Settings; zones: { id: number; name: string; fee: number }[];
  paymentMethods: { code: string; name: string; instructions: string }[]; units: { id: number; name: string }[];
};
const ConfigCtx = createContext<{ config: Config | null; reload: () => void; error: string }>({ config: null, reload: () => {}, error: "" });
export const useConfig = () => useContext(ConfigCtx);

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<Config | null>(null);
  const [error, setError] = useState("");
  const reload = useCallback(() => {
    api<Config>("/api/public/config").then((c) => { setConfig(c); setError(""); }).catch((e) => setError(e.message));
  }, []);
  useEffect(reload, [reload]);
  useEffect(() => {
    if (!config) return;
    const s = config.settings;
    document.title = `${s.store_name_ar} | ${s.store_name_en}`;
    const link = document.getElementById("app-favicon") as HTMLLinkElement | null;
    const icon = s.favicon_url || s.logo_url;
    if (link && icon) { link.href = icon; link.removeAttribute("type"); }
  }, [config]);
  return <ConfigCtx.Provider value={{ config, reload, error }}>{children}</ConfigCtx.Provider>;
}

/* ---------- cart (ids + quantities only; prices always come from the server) ---------- */
type Item = { id: number; qty: number };
const KEY = "als_cart_v1";
const CartCtx = createContext<{
  items: Item[]; count: number; add: (id: number, qty?: number) => void; setQty: (id: number, qty: number) => void; remove: (id: number) => void; clear: () => void;
}>(null as never);
export const useCart = () => useContext(CartCtx);

function load(): Item[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v.filter((i) => Number.isInteger(i.id) && Number.isFinite(i.qty) && i.qty > 0) : []; }
  catch { return []; }
}
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* storage unavailable */ } }, [items]);
  useEffect(() => { const f = (e: StorageEvent) => e.key === KEY && setItems(load()); window.addEventListener("storage", f); return () => window.removeEventListener("storage", f); }, []);
  const value = useMemo(() => ({
    items, count: items.reduce((a, i) => a + i.qty, 0),
    add: (id: number, qty = 1) => setItems((p) => p.some((i) => i.id === id) ? p.map((i) => (i.id === id ? { ...i, qty: Math.min(9999, i.qty + qty) } : i)) : [...p, { id, qty }]),
    setQty: (id: number, qty: number) => setItems((p) => (qty <= 0 ? p.filter((i) => i.id !== id) : p.map((i) => (i.id === id ? { ...i, qty: Math.min(9999, qty) } : i)))),
    remove: (id: number) => setItems((p) => p.filter((i) => i.id !== id)),
    clear: () => setItems([])
  }), [items]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

/* ---------- toast ---------- */
const ToastCtx = createContext<(m: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msgs, setMsgs] = useState<{ id: number; m: string }[]>([]);
  const push = useCallback((m: string) => {
    const id = Date.now() + Math.random();
    setMsgs((p) => [...p, { id, m }]);
    setTimeout(() => setMsgs((p) => p.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toast-wrap" role="status" aria-live="polite">{msgs.map((x) => <div className="toast" key={x.id}>{x.m}</div>)}</div>
    </ToastCtx.Provider>
  );
}
