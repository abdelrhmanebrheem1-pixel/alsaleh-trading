import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useCart, useConfig } from "../lib/store";
import { money } from "../lib/format";
import { Currency, Empty } from "../components/shared";
import { usePricedCart } from "./Cart";

export default function Checkout() {
  const { config } = useConfig(); const cart = useCart(); const nav = useNavigate();
  const zones = config!.zones; const methods = config!.paymentMethods;
  const [f, setF] = useState({ name: "", phone: "", phone2: "", address: "", area: "", notes: "", zone: zones[0]?.id ?? 0, payment: methods[0]?.code ?? "" });
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const { data } = usePricedCart(zones.length ? f.zone : null);
  const set = (k: keyof typeof f, v: string | number) => setF((p) => ({ ...p, [k]: v }));
  if (!cart.items.length) return <div className="wrap page"><h1>إتمام الطلب</h1><Empty title="السلة فارغة" text="أضف منتجات قبل إتمام الطلب." action={<Link className="btn btn-gold" to="/products">تصفح المنتجات</Link>} /></div>;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const r = await api<{ order_number: string; total: number; subtotal: number; delivery_fee: number }>("/api/public/orders", { method: "POST", body: {
        name: f.name, phone: f.phone, phone2: f.phone2, address: f.address, area: f.area, notes: f.notes, payment_method: f.payment,
        zone_id: zones.length ? f.zone : null, items: cart.items } });
      const lines = data?.lines ?? [];
      const currency = config!.settings.currency || "ج.م";
      const whatsapp = String(config!.settings.whatsapp || "201124682277").replace(/\\D/g, "");
      const message = [
        "طلب جديد من موقع الصالح للتجارة",
        "",
        "رقم الطلب: " + r.order_number,
        "اسم العميل: " + f.name,
        "رقم الهاتف: " + f.phone,
        f.phone2 ? "رقم إضافي: " + f.phone2 : "",
        "المنطقة: " + (zones.find((z) => z.id === f.zone)?.name || f.area),
        "العنوان: " + f.address,
        f.notes ? "ملاحظات: " + f.notes : "",
        "",
        "المنتجات:",
        ...lines.map((l) => "- " + l.name + " × " + l.qty + " = " + money(l.line_total) + " " + currency),
        "",
        "المجموع الفرعي: " + money(data?.subtotal ?? r.subtotal) + " " + currency,
        "التوصيل: " + money(data?.delivery_fee ?? r.delivery_fee) + " " + currency,
        "الإجمالي: " + money(r.total) + " " + currency,
        "طريقة الدفع: " + (methods.find((m) => m.code === f.payment)?.name || f.payment)
      ].filter(Boolean).join("\\n");
      cart.clear();
      nav(`/order-done?number=${encodeURIComponent(r.order_number)}`, { replace: true, state: { whatsapp, message } });
    } catch (e: any) { setErr(e.message); window.scrollTo({ top: 0, behavior: "smooth" }); } finally { setBusy(false); }
  };
  return (
    <div className="wrap page">
      <h1>إتمام الطلب</h1>
      {err && <div className="err" role="alert">{err}</div>}
      <form className="cart-layout" onSubmit={submit}>
        <div className="card">
          <h2>بيانات العميل</h2>
          <div className="grid2">
            <div className="field"><label htmlFor="n">اسم العميل *</label><input id="n" required value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" /></div>
            <div className="field"><label htmlFor="p">رقم الهاتف *</label><input id="p" required inputMode="tel" dir="ltr" style={{ textAlign: "end" }} value={f.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" /></div>
            <div className="field"><label htmlFor="p2">رقم إضافي (اختياري)</label><input id="p2" inputMode="tel" dir="ltr" style={{ textAlign: "end" }} value={f.phone2} onChange={(e) => set("phone2", e.target.value)} /></div>
            <div className="field"><label htmlFor="a">المنطقة *</label>
              {zones.length ? <select id="a" value={f.zone} onChange={(e) => set("zone", Number(e.target.value))}>{zones.map((z) => <option key={z.id} value={z.id}>{z.name} — {money(z.fee)} {config!.settings.currency}</option>)}</select>
                : <input id="a" required value={f.area} onChange={(e) => set("area", e.target.value)} />}
            </div>
          </div>
          <div className="field"><label htmlFor="ad">العنوان بالتفصيل *</label><textarea id="ad" required minLength={5} value={f.address} onChange={(e) => set("address", e.target.value)} autoComplete="street-address" /></div>
          <div className="field"><label htmlFor="nt">ملاحظات إضافية</label><textarea id="nt" value={f.notes} onChange={(e) => set("notes", e.target.value)} /></div>
          <h2 style={{ marginTop: 8 }}>طريقة الدفع</h2>
          {methods.map((m) => (
            <label key={m.code} className="chk" style={{ padding: "10px 0" }}>
              <input type="radio" name="pay" checked={f.payment === m.code} onChange={() => set("payment", m.code)} /><span><b>{m.name}</b>{m.instructions && <span className="hint" style={{ display: "block" }}>{m.instructions}</span>}</span>
            </label>
          ))}
        </div>
        <aside className="summary">
          <h3>ملخص الطلب</h3>
          {!data ? <div className="spinner" /> : (<>
            {data.lines.map((l) => <div className="sum-row" key={l.id}><span>{l.name} × <span className="num">{l.qty}</span></span><span className="num">{money(l.line_total)}</span></div>)}
            <div className="sum-row" style={{ borderTop: "1px solid rgba(255,255,255,.18)", marginTop: 8 }}><span>المجموع الفرعي</span><span><span className="num">{money(data.subtotal)}</span> <Currency /></span></div>
            <div className="sum-row"><span>رسوم التوصيل</span><span>{data.delivery_fee ? <><span className="num">{money(data.delivery_fee)}</span> <Currency /></> : "مجاني"}</span></div>
            <div className="sum-row total"><span>الإجمالي</span><span><span className="num">{money(data.total)}</span> <Currency /></span></div>
            {data.problems.map((p, i) => <div key={i} className="notice" style={{ marginTop: 10 }}>{p}</div>)}
          </>)}
          <button className="btn btn-gold btn-block" style={{ marginTop: 16 }} disabled={busy || !data || data.problems.length > 0}>{busy ? "جارٍ إرسال الطلب..." : "تأكيد الطلب"}</button>
          <p className="hint" style={{ color: "var(--on-navy-dim)", marginTop: 10 }}>{config!.settings.delivery_note}</p>
        </aside>
      </form>
    </div>
  );
}
