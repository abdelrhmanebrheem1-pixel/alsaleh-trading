import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api, qs } from "../lib/api";
import { Empty, Pager, ProductCard, type Product } from "../components/shared";

type Res = { items: Product[]; total: number; page: number; pages: number };
type Cat = { id: number; name: string };

export default function Products() {
  const [sp, setSp] = useSearchParams();
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const q = sp.get("q") ?? ""; const category = Number(sp.get("category")) || 0; const sort = sp.get("sort") ?? "newest";
  const offers = sp.get("offers") === "1"; const featured = sp.get("featured") === "1"; const best = sp.get("best") === "1";
  const [res, setRes] = useState<Res | null>(null); const [cats, setCats] = useState<Cat[]>([]); const [err, setErr] = useState("");
  useEffect(() => { api<{ categories: Cat[] }>("/api/public/home").then((d) => setCats(d.categories)).catch(() => {}); }, []);
  useEffect(() => {
    setRes(null); setErr("");
    api<Res>(`/api/public/products${qs({ page, q, category, sort, limit: 24, offers: offers ? 1 : 0, featured: featured ? 1 : 0, best: best ? 1 : 0 })}`)
      .then(setRes).catch((e) => setErr(e.message));
  }, [page, q, category, sort, offers, featured, best]);
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); if (k !== "page") n.delete("page"); setSp(n); window.scrollTo({ top: 0 }); };
  const title = offers ? "العروض" : featured ? "منتجات مميزة" : best ? "الأكثر مبيعاً" : q ? `نتائج البحث عن «${q}»` : "كل المنتجات";
  return (
    <div className="page wrap">
      <h1>{title}</h1>
      {cats.length > 0 && (
        <div className="chips" role="tablist" aria-label="الأقسام">
          <button className={`chip${!category ? " on" : ""}`} onClick={() => set("category", "")}>الكل</button>
          {cats.map((c) => <button key={c.id} className={`chip${category === c.id ? " on" : ""}`} onClick={() => set("category", String(c.id))}>{c.name}</button>)}
        </div>
      )}
      <div className="toolbar">
        <select value={sort} onChange={(e) => set("sort", e.target.value)} aria-label="الترتيب">
          <option value="newest">الأحدث</option><option value="price_asc">السعر: من الأقل</option><option value="price_desc">السعر: من الأعلى</option><option value="name">الاسم</option>
        </select>
        {res && <span className="hint" style={{ alignSelf: "center" }}><span className="num">{res.total}</span> منتج</span>}
      </div>
      {err && <div className="err">{err}</div>}
      {!res && !err && <div className="spinner" />}
      {res && (res.items.length ? (
        <>
          <div className="pgrid">{res.items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          <Pager page={res.page} pages={res.pages} onChange={(n) => set("page", String(n))} />
        </>
      ) : <Empty title={q ? "لا توجد نتائج" : "لا توجد منتجات هنا حالياً"} text={q ? "جرّب كلمات بحث أخرى أو تصفح كل المنتجات." : "ستظهر المنتجات هنا بمجرد إضافتها."} />)}
    </div>
  );
}
