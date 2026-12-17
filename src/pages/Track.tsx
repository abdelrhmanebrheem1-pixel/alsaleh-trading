import { useState } from "react";
import { useSearchParams, Link, useLocation } from "react-router-dom";
import { api, qs } from "../lib/api";
import { Currency } from "../components/shared";
import { STATUS_LABEL, dateTime, money } from "../lib/format";

const FLOW = ["new", "confirmed", "preparing", "out_for_delivery", "completed"];

export function OrderDone() {
  const [sp] = useSearchParams();
  const location = useLocation();
  const n = sp.get("number") ?? "";
  const wa = (location.state as { whatsapp?: string; message?: string } | null);
  const whatsappUrl = wa?.whatsapp && wa?.message ? `https://wa.me/${wa.whatsapp}?text=${encodeURIComponent(wa.message)}` : "";
  return (
    <div className="wrap page"><div className="success card">
      <div className="tick"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5 10 17.5 19 7" /></svg></div>
      <h1 style={{ justifyContent: "center", marginBottom: 6 }}>تم استلام طلبك</h1>
      <p>سنراجع الطلب ونتواصل معك لتأكيد موعد التوصيل.</p>
      <div className="onum">{n}</div>
      <p className="hint">احتفظ برقم الطلب لتتبعه مع رقم هاتفك.</p>
      {whatsappUrl && <a className="btn btn-gold" href={whatsappUrl} target="_blank" rel="noopener noreferrer" style={{ marginTop: 12 }}>إرسال تفاصيل الطلب على واتساب المتجر</a>}
      <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 18, flexWrap: "wrap" }}>
        <Link className="btn btn-outline" to="/track">تتبع الطلب</Link><Link className="btn btn-outline" to="/products">متابعة التسوق</Link>
      </div>
    </div></div>
  );
}

export default function Track() {
  const [sp] = useSearchParams();
  const [number, setNumber] = useState(sp.get("number") ?? ""); const [phone, setPhone] = useState("");
  const [res, setRes] = useState<any>(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setRes(null); setBusy(true);
    try { setRes(await api(`/api/public/orders/track${qs({ number: number.trim(), phone: phone.trim() })}`)); } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  const idx = res ? FLOW.indexOf(res.order.status) : -1;
  return (
    <div className="wrap page" style={{ maxWidth: 720 }}>
      <h1>تتبع الطلب</h1>
      <form className="card" onSubmit={go}>
        <div className="grid2">
          <div className="field"><label htmlFor="tn">رقم الطلب</label><input id="tn" required dir="ltr" style={{ textAlign: "end" }} placeholder="AS-000000-XXXX" value={number} onChange={(e) => setNumber(e.target.value)} /></div>
          <div className="field"><label htmlFor="tp">رقم الهاتف</label><input id="tp" required inputMode="tel" dir="ltr" style={{ textAlign: "end" }} value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        </div>
        {err && <div className="err">{err}</div>}
        <button className="btn btn-navy" disabled={busy}>{busy ? "جارٍ البحث..." : "عرض حالة الطلب"}</button>
      </form>
      {res && (
        <div className="card" style={{ marginTop: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <strong className="num">{res.order.order_number}</strong><span className={`badge b-${res.order.status}`}>{STATUS_LABEL[res.order.status]}</span>
          </div>
          {res.order.status !== "cancelled" && <div className="steps">{FLOW.map((s, i) => <div key={s} className={`step${i <= idx ? " done" : ""}`}><i />{STATUS_LABEL[s]}</div>)}</div>}
          <ul className="timeline">{res.history.map((h: any, i: number) => <li key={i}>{STATUS_LABEL[h.status]} — {dateTime(h.created_at)}</li>)}</ul>
          <h2 style={{ fontSize: 16, margin: "18px 0 8px" }}>المنتجات</h2>
          {res.items.map((it: any, i: number) => <div className="sum-row" style={{ color: "var(--navy)" }} key={i}><span>{it.name} × <span className="num">{it.qty}</span></span><span><span className="num">{money(it.line_total)}</span> <Currency /></span></div>)}
          <div className="sum-row" style={{ color: "var(--navy)" }}><span>رسوم التوصيل</span><span><span className="num">{money(res.order.delivery_fee)}</span> <Currency /></span></div>
          <div className="sum-row" style={{ color: "var(--navy)", fontWeight: 700, borderTop: "1px solid var(--line)" }}><span>الإجمالي</span><span><span className="num">{money(res.order.total)}</span> <Currency /></span></div>
        </div>
      )}
    </div>
  );
}
