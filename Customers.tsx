import { useEffect, useState } from "react";
import { api, qs } from "../lib/api";
import { dateOnly, money, waLink } from "../lib/format";
import { Pager2 } from "./common";

export default function CustomersPage() {
  const [q, setQ] = useState(""); const [page, setPage] = useState(1); const [res, setRes] = useState<any>(null); const [err, setErr] = useState("");
  useEffect(() => { const t = setTimeout(() => api(`/api/admin/customers${qs({ q, page })}`).then(setRes).catch((e) => setErr(e.message)), 250); return () => clearTimeout(t); }, [q, page]);
  return (
    <>
      <div className="page-head"><h2>العملاء</h2></div>
      <div className="filters"><input className="inp grow" placeholder="بحث بالاسم أو الهاتف" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></div>
      {err && <div className="err">{err}</div>}
      {!res ? <div className="spinner" /> : (
        <div className="tbl-wrap"><table className="tbl"><thead><tr><th>الاسم</th><th>الهاتف</th><th>المنطقة</th><th>الطلبات</th><th>إجمالي الشراء</th><th>أول طلب</th><th></th></tr></thead>
          <tbody>{res.items.map((c: any) => <tr key={c.id}><td>{c.name}</td><td className="num">{c.phone}</td><td>{c.area || "—"}</td><td className="num">{c.orders_count}</td><td className="num">{money(c.total_spent)}</td><td>{dateOnly(c.created_at)}</td>
            <td><a className="btn btn-outline btn-sm" href={waLink(c.phone)} target="_blank" rel="noopener noreferrer">واتساب</a></td></tr>)}
            {!res.items.length && <tr><td colSpan={7} style={{ textAlign: "center", color: "var(--muted)", padding: 30 }}>لا يوجد عملاء بعد. يظهر العميل هنا عند أول طلب.</td></tr>}</tbody></table></div>)}
      {res && <Pager2 page={res.page} pages={res.pages} onChange={setPage} />}
    </>
  );
}
