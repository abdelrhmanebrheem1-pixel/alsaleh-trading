import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import { useToast } from "../lib/store";
import { Modal } from "../components/shared";
import { Icon } from "../lib/Icon";
import { Check, Field, ImageField, confirmDelete } from "./common";

export default function CategoriesPage() {
  const toast = useToast(); const [items, setItems] = useState<any[] | null>(null); const [edit, setEdit] = useState<any | undefined>(undefined); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const load = useCallback(() => { api("/api/admin/categories").then((d) => setItems(d.items)).catch((e) => toast(e.message)); }, [toast]);
  useEffect(load, [load]);
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setBusy(true);
    const b = { name: edit.name, description: edit.description ?? "", image_url: edit.image_url || null, active: !!edit.active };
    try { await api(edit.id ? `/api/admin/categories/${edit.id}` : "/api/admin/categories", { method: edit.id ? "PUT" : "POST", body: b }); toast("تم حفظ القسم"); setEdit(undefined); load(); } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  const move = async (i: number, d: number) => {
    if (!items) return; const a = [...items]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; setItems(a);
    try { await api("/api/admin/categories/reorder", { method: "POST", body: { ids: a.map((x) => x.id) } }); } catch (e: any) { toast(e.message); load(); }
  };
  const del = async (c: any) => { if (!confirmDelete(`القسم «${c.name}» (المنتجات داخله ستبقى بدون قسم)`)) return; try { await api(`/api/admin/categories/${c.id}`, { method: "DELETE" }); toast("تم حذف القسم"); load(); } catch (e: any) { toast(e.message); } };
  return (
    <>
      <div className="page-head"><h2>الأقسام</h2><button className="btn btn-gold" onClick={() => { setErr(""); setEdit({ name: "", description: "", image_url: null, active: true }); }}><Icon name="plus" size={18} /> إضافة قسم</button></div>
      {!items ? <div className="spinner" /> : (
        <div className="tbl-wrap"><table className="tbl"><thead><tr><th>الترتيب</th><th></th><th>القسم</th><th>المنتجات</th><th>الحالة</th><th></th></tr></thead>
          <tbody>{items.map((c, i) => (
            <tr key={c.id}><td><div className="row-actions"><button className="btn btn-outline btn-sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label="أعلى"><Icon name="up" size={14} /></button><button className="btn btn-outline btn-sm" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="أسفل"><Icon name="down" size={14} /></button></div></td>
              <td><span className="thumb">{c.image_url ? <img src={c.image_url} alt="" /> : c.name.charAt(0)}</span></td><td>{c.name}<div className="hint">{c.description}</div></td><td className="num">{c.products_count}</td>
              <td><span className={`badge ${c.active ? "b-live" : "b-inactive"}`}>{c.active ? "نشط" : "غير نشط"}</span></td>
              <td><div className="row-actions"><button className="btn btn-outline btn-sm" onClick={() => { setErr(""); setEdit({ ...c }); }}><Icon name="edit" size={15} /> تعديل</button><button className="btn btn-outline btn-sm" onClick={() => del(c)}><Icon name="trash" size={15} /></button></div></td></tr>))}
            {!items.length && <tr><td colSpan={6} style={{ textAlign: "center", color: "var(--muted)", padding: 30 }}>لا توجد أقسام بعد.</td></tr>}</tbody></table></div>
      )}
      {edit && (
        <Modal title={edit.id ? "تعديل القسم" : "إضافة قسم"} onClose={() => setEdit(undefined)}>
          <form onSubmit={save}>{err && <div className="err">{err}</div>}
            <Field label="اسم القسم *"><input required value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="الوصف"><textarea value={edit.description ?? ""} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field>
            <ImageField label="صورة القسم" value={edit.image_url} onChange={(u) => setEdit({ ...edit, image_url: u })} />
            <Check label="نشط (يظهر في المتجر)" checked={!!edit.active} onChange={(b) => setEdit({ ...edit, active: b })} />
            <div className="modal-foot"><button className="btn btn-gold" disabled={busy}>حفظ</button><button type="button" className="btn btn-outline" onClick={() => setEdit(undefined)}>إلغاء</button></div></form>
        </Modal>)}
    </>
  );
}
