import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { money } from "../lib/format";
import { BarChart } from "./common";

export default function Dashboard() {
  const [s, setS] = useState<any>(null); const [err, setErr] = useState("");
  useEffect(() => { api("/api/admin/stats").then(setS).catch((e) => setErr(e.message)); }, []);
  if (err) return <div className="err">{err}</div>;
  if (!s) return <div className="spinner" />;
  const cards: [string, string | number][] = [
    ["إجمالي الطلبات", s.total_orders], ["طلبات اليوم", s.today_orders], ["الطلبات الجديدة", s.new_orders], ["الطلبات المكتملة", s.completed_orders],
    ["إجمالي المبيعات (المكتملة)", money(s.total_sales)], ["عدد العملاء", s.customers], ["عدد المنتجات", s.products], ["المنتجات غير المتوفرة", s.out_of_stock]
  ];
  const lab = (d: string) => d.slice(5).replace("-", "/");
  return (
    <>
      <div className="page-head"><h2>نظرة عامة</h2></div>
      <div className="stats">{cards.map(([l, v]) => <div className="stat" key={l}><div className="v num">{v}</div><div className="l">{l}</div></div>)}</div>
      <div className="charts">
        <div className="card"><h2>الطلبات — آخر 14 يوماً</h2><BarChart data={s.series.map((d: any) => ({ label: lab(d.day), v: d.orders }))} color="#102541" /></div>
        <div className="card"><h2>المبيعات المكتملة — آخر 14 يوماً</h2><BarChart data={s.series.map((d: any) => ({ label: lab(d.day), v: d.sales }))} fmt={(n) => money(n)} /></div>
      </div>
    </>
  );
}
