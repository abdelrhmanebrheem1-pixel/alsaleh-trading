import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import { dateOnly, money, toLocalInput } from "../lib/format";
import { useToast } from "../lib/store";
import { Modal } from "../components/shared";
import { Icon } from "../lib/Icon";
import { Check, Field, confirmDelete } from "./common";

const STATE: Record<string, string> = { live: "ساري", expired: "منتهي", scheduled: "مجدول", inactive: "غير نشط" };

export default function OffersPage() {
  const toast = useToast(); const [items, setItems] = useState<any[] | null>(null); const [edit, setEdit] = useState<any | undefined>(undefined); const [err, setErr] = useState("");
  const [q, setQ] = useState(""); const [found, setFound] = useState<any[]>([]);
  const load = useCallback(() => { api("/api/admin/offers").then((d) => setItems(d.items)).catch((e) => toast(e.message)); }, [toast]);
  useEffect(load, [load]);
  useEffect(() => { if (!edit || q.trim().length < 2) { setFound([]); return; } const t = setTimeout(() => api(`/api/admin/products?q=${encodeURIComponent(q)}&limit=8`).then((d) => setFound(d.items)), 250); return () => clearTimeout(t); }, [q, edit]);
  const open = async (o?: any) => {
    setErr(""); setQ("");
    if (!o) return setEdit({ title: "", description: "", starts_at: "", ends_at: "", active: true, products: [] });
    const d = await api(`/api/admin/offers/${o.id}`); setEdit({ ...d, starts_at: toLocalInput(d.starts_at), ends_at: toLocalInput(d.ends_at), active: !!d.active });
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    const body = { title: edit.title, description: edit.description, starts_at: edit.starts_at ? new Date(edit.starts_at).toISOString() : "", ends_at: edit.ends_at ? new Date(edit.ends_at).toISOString() : "", active: !!edit.active, products: edit.products.map((p: any) => ({ product_id: p.product_id, offer_price: Number(p.offer_price) })) };
    try { await api(edit.id ? `/api/admin/offers/${edit.id}` : "/api/admin/offers", { method: edit.id ? "PUT" : "POST", body }); toast("تم حفظ العرض"); setEdit(undefined); load(); } catch (e: any) { setErr(e.message); }
  };
  const del = async (o: any) => { if (!confirmDelete(`العرض «${o.title}»`)) return; try { await api(`/api/admin/offers/${o.id}`, { method: "DELETE" }); toast("تم حذف العرض"); load(); } catch (e: any) { toast(e.message); } };
  return (
    <>
      <div className="page-head"><h2>العروض والخصومات</h2><button className="btn btn-gold" onClick={() => open()}><Icon name="plus" size={18} /> إنشاء عرض</button></div>
      {!items ? <div className="spinner" /> : (
        <div className="tbl-wrap"><table className="tbl"><thead><tr><th>العرض</th><th>المنتجات</th><th>ينتهي</th><th>الحالة</th><th></th></tr></thead>
          <tbody>{items.map((o) => <tr key={o.id}><td>{o.title}</td><td className="num">{o.products_count}</td><td>{o.ends_at ? dateOnly(o.ends_at) : "مفتوح"}</td><td><span className={`badge b-${o.state}`}>{STATE[o.state]}</span></td>
            <td><div className="row-actions"><button className="btn btn-outline btn-sm" onClick={() => open(o)}><Icon name="edit" size={15} /> تعديل</button><button className="btn btn-outline btn-sm" onClick={() => del(o)}><Icon name="trash" size={15} /></button></div></td></tr>)}
            {!items.length && <tr><td colSpan={5} style={{ textAlign: "center", color: "var(--muted)", padding: 30 }}>لا توجد عروض. العروض المنتهية لا تظهر للعملاء تلقائياً.</td></tr>}</tbody></table></div>)}
      {edit && (
        <Modal title={edit.id ? "تعديل العرض" : "إنشاء عرض"} onClose={() => setEdit(undefined)} wide>
          <form onSubmit={save}>{err && <div className="err">{err}</div>}
            <div className="grid2"><Field label="عنوان العرض *"><input required value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
              <Field label="الوصف"><input value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field>
              <Field label="يبدأ في (اختياري)"><input type="datetime-local" value={edit.starts_at} onChange={(e) => setEdit({ ...edit, starts_at: e.target.value })} /></Field>
              <Field label="ينتهي في (اختياري)"><input type="datetime-local" value={edit.ends_at} onChange={(e) => setEdit({ ...edit, ends_at: e.target.value })} /></Field></div>
            <Check label="العرض مفعّل" checked={edit.active} onChange={(b) => setEdit({ ...edit, active: b })} />
            <h3 style={{ margin: "10px 0" }}>منتجات العرض</h3>
            {edit.products.map((p: any, i: number) => (
              <div className="rowline" key={p.product_id}><span style={{ flex: "2 1 200px" }}>{p.name_ar}{p.price != null && <span className="hint"> (السعر الأصلي {money(p.price)})</span>}</span>
                <input className="inp" type="number" min="0" step="0.01" required placeholder="سعر العرض" value={p.offer_price} onChange={(e) => setEdit({ ...edit, products: edit.products.map((x: any, j: number) => (j === i ? { ...x, offer_price: e.target.value } : x)) })} />
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setEdit({ ...edit, products: edit.products.filter((_: any, j: number) => j !== i) })}><Icon name="trash" size={15} /></button></div>))}
            <Field label="إضافة منتج للعرض"><input placeholder="ابحث باسم المنتج..." value={q} onChange={(e) => setQ(e.target.value)} /></Field>
            {found.filter((f) => !edit.products.some((p: any) => p.product_id === f.id)).map((f) => (
              <button type="button" key={f.id} className="btn btn-outline btn-sm" style={{ margin: "0 0 6px 6px" }} onClick={() => { setEdit({ ...edit, products: [...edit.products, { product_id: f.id, name_ar: f.name_ar, price: f.price, offer_price: "" }] }); setQ(""); }}>+ {f.name_ar}</button>))}
            <div className="modal-foot"><button className="btn btn-gold">حفظ العرض</button><button type="button" className="btn btn-outline" onClick={() => setEdit(undefined)}>إلغاء</button></div></form>
        </Modal>)}
    </>
  );
}
