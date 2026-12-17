import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useCart } from "../lib/store";
import { money } from "../lib/format";
import { Currency, Empty, QtyInput } from "../components/shared";

export type Priced = { lines: { id: number; name: string; unit: string; price: number; qty: number; line_total: number; image: string | null; stock: number }[]; subtotal: number; delivery_fee: number; total: number; min_order: number; problems: string[] };

export function usePricedCart(zoneId?: number | null) {
  const cart = useCart();
  const [data, setData] = useState<Priced | null>(null); const [err, setErr] = useState("");
  const key = JSON.stringify(cart.items) + (zoneId ?? "");
  useEffect(() => {
    if (!cart.items.length) { setData(null); return; }
    const t = setTimeout(() => {
      api<Priced>("/api/public/cart/validate", { method: "POST", body: { items: cart.items, zone_id: zoneId ?? null } }).then((d) => { setData(d); setErr(""); }).catch((e) => setErr(e.message));
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return { data, err };
}

export default function CartPage() {
  const cart = useCart(); const { data, err } = usePricedCart();
  useEffect(() => { // drop items the server says no longer exist
    if (data && cart.items.some((i) => !data.lines.find((l) => l.id === i.id))) cart.items.forEach((i) => { if (!data.lines.find((l) => l.id === i.id)) cart.remove(i.id); });
  }, [data]); // eslint-disable-line
  if (!cart.items.length) return <div className="wrap page"><h1>سلة المشتريات</h1><Empty title="السلة فارغة" text="أضف منتجات إلى السلة لتبدأ طلبك." action={<Link className="btn btn-gold" to="/products">تصفح المنتجات</Link>} /></div>;
  return (
    <div className="wrap page">
      <h1>سلة المشتريات</h1>
      {err && <div className="err">{err}</div>}
      {!data ? <div className="spinner" /> : (
        <div className="cart-layout">
          <div>
            {data.lines.map((l) => (
              <div className="cart-item" key={l.id}>
                <Link to={`/products/${l.id}`} className="ci-img">{l.image ? <img src={l.image} alt={l.name} /> : l.name.charAt(0)}</Link>
                <div>
                  <Link to={`/products/${l.id}`} className="ci-name">{l.name}</Link>
                  <div className="p-unit"><span className="num">{money(l.price)}</span> <Currency />{l.unit && ` / ${l.unit}`}</div>
                  <div className="ci-meta">
                    <QtyInput value={cart.items.find((i) => i.id === l.id)?.qty ?? l.qty} max={Math.max(1, l.stock)} onChange={(n) => cart.setQty(l.id, n)} />
                    <strong><span className="num">{money(l.line_total)}</span> <Currency /></strong>
                    <button className="rm" onClick={() => cart.remove(l.id)}>حذف</button>
                  </div>
                  {l.stock < l.qty && <div className="hint" style={{ color: "var(--navy)", fontWeight: 600, marginTop: 6 }}>المتاح {l.stock} فقط</div>}
                </div>
              </div>
            ))}
          </div>
          <aside className="summary">
            <h3>ملخص الطلب</h3>
            <div className="sum-row"><span>المجموع الفرعي</span><span><span className="num">{money(data.subtotal)}</span> <Currency /></span></div>
            <div className="sum-row"><span>رسوم التوصيل</span><span>{data.delivery_fee ? <><span className="num">{money(data.delivery_fee)}</span> <Currency /></> : "تُحسب عند اختيار المنطقة"}</span></div>
            <div className="sum-row total"><span>الإجمالي</span><span><span className="num">{money(data.total)}</span> <Currency /></span></div>
            {data.problems.map((p, i) => <div key={i} className="notice" style={{ marginTop: 10 }}>{p}</div>)}
            <Link className={`btn btn-gold btn-block${data.problems.length ? " disabled" : ""}`} style={{ marginTop: 16, pointerEvents: data.problems.length ? "none" : undefined, opacity: data.problems.length ? .5 : 1 }} to="/checkout">إتمام الطلب</Link>
            <Link className="btn btn-block" style={{ color: "var(--on-navy)", marginTop: 6 }} to="/products">متابعة التسوق</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
