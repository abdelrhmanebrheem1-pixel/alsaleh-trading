import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, qs } from "../lib/api";
import { STATUS_KEYS, STATUS_LABEL, dateTime, money, waLink } from "../lib/format";
import { useConfig, useToast } from "../lib/store";
import { Modal } from "../components/shared";
import { Pager2 } from "./common";

function Detail({ id, onClose, onChanged }: { id: number; onClose: () => void; onChanged: () => void }) {
  const [d, setD] = useState<any>(null); const toast = useToast(); const { config } = useConfig();
  const load = useCallback(() => api(`/api/admin/orders/${id}`).then(setD), [id]);
  useEffect(() => { load().catch((e) => toast(e.message)); }, [load, toast]);
  const setStatus = async (status: string) => {
    try { await api(`/api/admin/orders/${id}/status`, { method: "PUT", body: { status } }); toast("تم تحديث حالة الطلب"); await load(); onChanged(); } catch (e: any) { toast(e.message); }
  };
  if (!d) return <Modal title="تفاصيل الطلب" onClose={onClose}><div className="spinner" /></Modal>;
  const o = d.order; const cur = config?.settings.currency ?? "ج.م";
  return (
    <Modal title={`طلب ${o.order_number}`} onClose={onClose} wide>
      <div className="mgrid two">
        <div>
          <dl className="kv">
            <dt>العميل</dt><dd>{o.customer_name}</dd><dt>الهاتف</dt><dd className="num">{o.phone}</dd>{o.phone2 && <><dt>رقم إضافي</dt><dd className="num">{o.phone2}</dd></>}
            <dt>المنطقة</dt><dd>{o.area || "—"}</dd><dt>العنوان</dt><dd>{o.address}</dd>{o.notes && <><dt>ملاحظات</dt><dd>{o.notes}</dd></>}
            <dt>الدفع</dt><dd>{o.payment_name ?? o.payment_method}</dd><dt>التاريخ</dt><dd>{dateTime(o.created_at)}</dd>
            <dt>الحالة</dt><dd><span className={`badge b-${o.status}`}>{STATUS_LABEL[o.status]}</span></dd>
          </dl>
          <div className="field" style={{ marginTop: 14 }}><label>تغيير الحالة</label>
            <select value={o.status} onChange={(e) => setStatus(e.target.value)}>{STATUS_KEYS.map((k) => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}</select>
            <span className="hint">الإلغاء يعيد الكميات إلى المخزون تلقائياً.</span></div>
          <div className="row-actions">
            <a className="btn btn-navy btn-sm" target="_blank" rel="noopener noreferrer" href={waLink(o.phone, `مرحباً ${o.customer_name}، بخصوص طلبك رقم ${o.order_number} (${STATUS_LABEL[o.status]})`)}>واتساب العميل</a>
            <Link className="btn btn-gold btn-sm" to={`/admin/orders/${id}/print`}>طباعة الفاتورة</Link>
          </div>
        </div>
        <div>
          <div className="tbl-wrap"><table className="tbl" style={{ minWidth: 380 }}><thead><tr><th>المنتج</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead>
            <tbody>{d.items.map((i: any) => <tr key={i.id}><td>{i.name}{i.unit && <span className="hint"> / {i.unit}</span>}</td><td className="num">{i.qty}</td><td className="num">{money(i.price)}</td><td className="num">{money(i.line_total)}</td></tr>)}</tbody></table></div>
          <dl className="kv" style={{ marginTop: 12 }}><dt>المجموع الفرعي</dt><dd className="num">{money(o.subtotal)} {cur}</dd><dt>رسوم التوصيل</dt><dd className="num">{money(o.delivery_fee)} {cur}</dd><dt><b>الإجمالي</b></dt><dd className="num"><b>{money(o.total)} {cur}</b></dd></dl>
          <h3 style={{ margin: "16px 0 8px", fontSize: 15 }}>سجل الطلب</h3>
          <ul className="timeline">{d.history.map((h: any, i: number) => <li key={i}>{STATUS_LABEL[h.status]} — {dateTime(h.created_at)}{h.username && ` — ${h.username}`}</li>)}</ul>
        </div>
      </div>
    </Modal>
  );
}

export default function OrdersPage() {
  const [q, setQ] = useState(""); const [status, setStatus] = useState(""); const [from, setFrom] = useState(""); const [to, setTo] = useState(""); const [page, setPage] = useState(1);
  const [res, setRes] = useState<any>(null); const [open, setOpen] = useState<number | null>(null); const [err, setErr] = useState("");
  const load = useCallback(() => { api(`/api/admin/orders${qs({ q, status, from, to, page })}`).then(setRes).catch((e) => setErr(e.message)); }, [q, status, from, to, page]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  return (
    <>
      <div className="page-head"><h2>الطلبات</h2></div>
      <div className="filters">
        <input className="inp grow" placeholder="بحث برقم الطلب أو الاسم أو الهاتف" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">كل الحالات</option>{STATUS_KEYS.map((k) => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}</select>
        <input className="inp" type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} aria-label="من تاريخ" />
        <input className="inp" type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} aria-label="إلى تاريخ" />
      </div>
      {err && <div className="err">{err}</div>}
      {!res ? <div className="spinner" /> : (
        <div className="tbl-wrap"><table className="tbl"><thead><tr><th>رقم الطلب</th><th>العميل</th><th>الهاتف</th><th>التاريخ</th><th>الأصناف</th><th>الإجمالي</th><th>الحالة</th></tr></thead>
          <tbody>{res.items.map((o: any) => <tr className="click" key={o.id} onClick={() => setOpen(o.id)}><td className="num">{o.order_number}</td><td>{o.customer_name}</td><td className="num">{o.phone}</td><td>{dateTime(o.created_at)}</td><td className="num">{o.items_count}</td><td className="num">{money(o.total)}</td><td><span className={`badge b-${o.status}`}>{STATUS_LABEL[o.status]}</span></td></tr>)}
            {!res.items.length && <tr><td colSpan={7} style={{ textAlign: "center", color: "var(--muted)", padding: 30 }}>لا توجد طلبات مطابقة.</td></tr>}</tbody></table></div>
      )}
      {res && <Pager2 page={res.page} pages={res.pages} onChange={setPage} />}
      {open && <Detail id={open} onClose={() => setOpen(null)} onChanged={load} />}
    </>
  );
}

export function PrintInvoice() {
  const { id } = useParams(); const { config } = useConfig(); const [d, setD] = useState<any>(null);
  useEffect(() => { api(`/api/admin/orders/${id}`).then(setD); }, [id]);
  if (!d) return <div className="spinner" />;
  const o = d.order; const s = config!.settings;
  return (
    <>
      <div className="no-print page-head"><Link className="btn btn-outline btn-sm" to="/admin/orders">رجوع</Link><button className="btn btn-gold btn-sm" onClick={() => window.print()}>طباعة</button></div>
      <div className="invoice">
        <h1 style={{ margin: 0 }}>{s.store_name_ar} <small style={{ fontSize: 13 }}>{s.store_name_en}</small></h1>
        <p>{s.phone && <span className="num">{s.phone} — </span>}{s.address}</p><hr />
        <h2 style={{ margin: "8px 0" }}>فاتورة طلب رقم <span className="num">{o.order_number}</span></h2>
        <p>التاريخ: {dateTime(o.created_at)}<br />العميل: {o.customer_name} — <span className="num">{o.phone}</span><br />العنوان: {o.area && `${o.area} — `}{o.address}<br />الدفع: {o.payment_name ?? o.payment_method}</p>
        <table><thead><tr><th>المنتج</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead>
          <tbody>{d.items.map((i: any) => <tr key={i.id}><td>{i.name}{i.unit && ` / ${i.unit}`}</td><td className="num">{i.qty}</td><td className="num">{money(i.price)}</td><td className="num">{money(i.line_total)}</td></tr>)}</tbody></table>
        <p>المجموع الفرعي: <span className="num">{money(o.subtotal)}</span> {s.currency}<br />رسوم التوصيل: <span className="num">{money(o.delivery_fee)}</span> {s.currency}<br /><b>الإجمالي: <span className="num">{money(o.total)}</span> {s.currency}</b></p>
        <p style={{ fontSize: 12 }}>{s.footer_note}</p>
      </div>
    </>
  );
}
