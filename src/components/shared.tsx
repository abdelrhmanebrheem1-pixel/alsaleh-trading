import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../lib/Icon";
import { useCart, useConfig, useToast } from "../lib/store";
import { discountPct, money } from "../lib/format";

export type Product = {
  id: number; name_ar: string; name_en: string; description: string; category_name: string | null; price: number; sale_price: number | null;
  final_price: number; unit: string | null; stock: number; image: string | null; active?: number; featured?: number; best_seller?: number; category_id?: number | null; unit_id?: number | null;
};

export function Currency() { const { config } = useConfig(); return <small>{config?.settings.currency || "ج.م"}</small>; }

export function Logo({ size = 48 }: { size?: number }) {
  const { config } = useConfig();
  const s = config?.settings;
  const letter = (s?.store_name_ar || "ف").trim().charAt(0) || "ف";
  return (
    <span className="logo-box" style={{ width: size, height: size, fontSize: size * 0.5 }}>
      {s?.logo_url ? <img src={s.logo_url} alt={s.store_name_ar} /> : letter}
    </span>
  );
}

export function Empty({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return <div className="empty-card"><h3>{title}</h3><p>{text}</p>{action && <div style={{ marginTop: 16 }}>{action}</div>}</div>;
}

export function ProductCard({ p }: { p: Product }) {
  const cart = useCart(); const toast = useToast();
  const pct = discountPct(p.price, p.final_price);
  const out = p.stock <= 0;
  return (
    <article className="pcard">
      <Link to={`/products/${p.id}`} aria-label={p.name_ar}>
        <div className="p-img">
          {p.image ? <img src={p.image} alt={p.name_ar} loading="lazy" /> : p.name_ar.charAt(0)}
          {pct > 0 && !out && <span className="p-badge">خصم {pct}%</span>}
          {out && <span className="p-out">غير متوفر</span>}
        </div>
      </Link>
      <div className="p-body">
        {p.category_name && <span className="p-cat">{p.category_name}</span>}
        <Link to={`/products/${p.id}`} className="p-name">{p.name_ar}</Link>
        <div className="p-price">
          <span className="price"><span className="num">{money(p.final_price)}</span> <Currency /></span>
          {pct > 0 && <span className="old num">{money(p.price)}</span>}
          {p.unit && <span className="p-unit">/ {p.unit}</span>}
        </div>
      </div>
      <button className="btn btn-navy btn-sm p-add" disabled={out} onClick={() => { cart.add(p.id); toast("تمت إضافة المنتج إلى السلة"); }}>
        {out ? "غير متوفر" : "أضف إلى السلة"}
      </button>
    </article>
  );
}

export function Pager({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null;
  const nums: (number | "…")[] = [];
  for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i); else if (nums[nums.length - 1] !== "…") nums.push("…");
  return (
    <nav className="pager" aria-label="التنقل بين الصفحات">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="السابق"><Icon name="chev" size={16} /></button>
      {nums.map((n, i) => n === "…" ? <span key={i}>…</span> : <button key={n} className={n === page ? "on" : ""} onClick={() => onChange(n)}>{n}</button>)}
      <button disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="التالي" style={{ transform: "scaleX(-1)" }}><Icon name="chev" size={16} /></button>
    </nav>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); };
    document.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, []);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref} style={wide ? { maxWidth: 940 } : undefined}>
        <div className="modal-head"><h2>{title}</h2><button type="button" className="icon-btn" onClick={onClose} aria-label="إغلاق"><Icon name="close" /></button></div>
        {children}
      </div>
    </div>
  );
}

export function QtyInput({ value, max, onChange }: { value: number; max?: number; onChange: (n: number) => void }) {
  const clamp = (n: number) => Math.max(0.01, Math.min(max ?? 9999, Number.isFinite(n) ? n : 1));
  return (
    <div className="qty">
      <button type="button" onClick={() => onChange(clamp(value + 1))} disabled={max !== undefined && value >= max} aria-label="زيادة"><Icon name="plus" size={16} /></button>
      <input type="number" min="0.01" max={max} step="any" inputMode="decimal" value={value} aria-label="الكمية" onChange={(e) => onChange(clamp(Number.parseFloat(e.target.value)))} />
      <button type="button" onClick={() => onChange(clamp(value - 1))} disabled={value <= 0.01} aria-label="إنقاص"><Icon name="minus" size={16} /></button>
    </div>
  );
}
