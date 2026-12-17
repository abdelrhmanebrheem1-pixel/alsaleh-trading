import { useRef, useState, type ReactNode } from "react";
import { uploadImage } from "../lib/api";
import { useToast } from "../lib/store";
import { Icon } from "../lib/Icon";

/** Image field: upload / preview / replace / delete. Stores only the URL. */
export function ImageField({ value, onChange, label, hint }: { value: string | null; onChange: (u: string | null) => void; label: string; hint?: string }) {
  const ref = useRef<HTMLInputElement>(null); const toast = useToast(); const [busy, setBusy] = useState(false);
  const compactImage = async (file: File): Promise<File> => {
    if (file.size <= 1_250_000 || file.type === "image/gif") return file;
    const bitmap = await createImageBitmap(file);
    let scale = Math.min(1, 1800 / bitmap.width, 1400 / bitmap.height);
    for (let attempt = 0; attempt < 5; attempt++) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("تعذر تجهيز الصورة على الجهاز");
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/webp", 0.78 - attempt * 0.08));
      if (blob && blob.size <= 1_250_000) {
        bitmap.close();
        return new File([blob], file.name.replace(/\.[^.]+$/, ".webp"), { type: "image/webp" });
      }
      scale *= 0.78;
    }
    bitmap.close();
    throw new Error("حجم الصورة كبير جدًا. اختار صورة أصغر.");
  };
  const pick = async (f?: File) => {
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) { toast("حجم الصورة أكبر من 10 ميجابايت"); if (ref.current) ref.current.value = ""; return; }
    setBusy(true);
    try { const ready = await compactImage(f); onChange(await uploadImage(ready)); toast("تم رفع الصورة وحفظها"); }
    catch (e: any) { toast(e.message || "تعذر رفع الصورة"); }
    finally { setBusy(false); if (ref.current) ref.current.value = ""; }
  };
  return (
    <div className="field uploader">
      <span className="lbl">{label}</span>
      <div className="up-preview">{value ? <img src={value} alt="معاينة" /> : <span>لا توجد صورة</span>}</div>
      <div className="up-row">
        <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => pick(e.target.files?.[0])} />
        <button type="button" className="btn btn-navy btn-sm" disabled={busy} onClick={() => ref.current?.click()}><Icon name="upload" size={16} /> {busy ? "جارٍ الرفع..." : value ? "استبدال الصورة" : "رفع صورة"}</button>
        {value && <button type="button" className="btn btn-outline btn-sm" onClick={() => onChange(null)}><Icon name="trash" size={16} /> حذف الصورة</button>}
      </div>
      {hint && <span className="hint">{hint}</span>}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <div className="field"><label>{label}</label>{children}{hint && <span className="hint">{hint}</span>}</div>;
}
export const Check = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (b: boolean) => void }) =>
  <label className="chk" style={{ marginBottom: 10 }}><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />{label}</label>;

export const confirmDelete = (what: string) => window.confirm(`هل أنت متأكد من حذف ${what}؟ لا يمكن التراجع عن هذا الإجراء.`);

export function Pager2({ page, pages, onChange }: { page: number; pages: number; onChange: (n: number) => void }) {
  if (pages <= 1) return null;
  return <div className="pager"><button disabled={page <= 1} onClick={() => onChange(page - 1)}>السابق</button><span className="hint">صفحة <span className="num">{page}</span> من <span className="num">{pages}</span></span><button disabled={page >= pages} onClick={() => onChange(page + 1)}>التالي</button></div>;
}

export function BarChart({ data, color = "#C99A36", fmt = (n: number) => String(n) }: { data: { label: string; v: number }[]; color?: string; fmt?: (n: number) => string }) {
  const W = 520, H = 190, pad = 24; const max = Math.max(1, ...data.map((d) => d.v));
  const bw = (W - pad * 2) / data.length;
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img">
      {[0, .5, 1].map((t) => <g key={t}><line x1={pad} x2={W - pad} y1={H - pad - t * (H - pad * 2)} y2={H - pad - t * (H - pad * 2)} stroke="#E3DACA" /><text x={pad - 4} y={H - pad - t * (H - pad * 2) + 3} textAnchor="end">{fmt(Math.round(max * t))}</text></g>)}
      {data.map((d, i) => { const h = (d.v / max) * (H - pad * 2); return (
        <g key={i}><rect x={pad + i * bw + bw * .18} y={H - pad - h} width={bw * .64} height={Math.max(h, d.v ? 2 : 0)} rx="3" fill={color}><title>{`${d.label}: ${fmt(d.v)}`}</title></rect>
          {(i % 2 === 0 || data.length < 8) && <text x={pad + i * bw + bw / 2} y={H - 8} textAnchor="middle">{d.label}</text>}</g>); })}
    </svg>
  );
}
