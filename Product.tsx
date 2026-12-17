import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { useCart, useConfig, useToast } from "../lib/store";
import { discountPct, money, waLink } from "../lib/format";
import { Currency, ProductCard, QtyInput, type Product } from "../components/shared";

export default function ProductPage() {
  const { id } = useParams(); const nav = useNavigate(); const cart = useCart(); const toast = useToast(); const { config } = useConfig();
  const [d, setD] = useState<{ product: Product; images: string[]; related: Product[] } | null>(null);
  const [err, setErr] = useState(""); const [qty, setQty] = useState(1); const [img, setImg] = useState(0);
  useEffect(() => {
    setD(null); setErr(""); setQty(1); setImg(0); window.scrollTo({ top: 0 });
    api(`/api/public/products/${id}`).then(setD).catch((e) => setErr(e.status === 404 ? "هذا المنتج غير متاح." : e.message));
  }, [id]);
  if (err) return <div className="wrap page"><div className="notice">{err}</div><p style={{ marginTop: 16 }}><Link className="btn btn-navy" to="/products">العودة للمنتجات</Link></p></div>;
  if (!d) return <div className="wrap page"><div className="spinner" /></div>;
  const p = d.product; const pct = discountPct(p.price, p.final_price); const out = p.stock <= 0;
  const wa = config?.settings.whatsapp;
  return (
    <div className="wrap page">
      <div className="pdetail">
        <div className="gallery">
          <div className="main">{d.images[img] ? <img src={d.images[img]} alt={p.name_ar} /> : p.name_ar.charAt(0)}</div>
          {d.images.length > 1 && <div className="thumbs">{d.images.map((u, i) => <button key={i} className={i === img ? "on" : ""} onClick={() => setImg(i)} aria-label={`صورة ${i + 1}`}><img src={u} alt="" /></button>)}</div>}
        </div>
        <div className="pinfo">
          {p.category_name && <span className="p-cat">{p.category_name}</span>}
          <h1 style={{ display: "block" }}>{p.name_ar}</h1>
          {p.name_en && <div className="en" dir="ltr" style={{ textAlign: "start" }}>{p.name_en}</div>}
          <div className="p-price" style={{ margin: "14px 0 4px" }}>
            <span className="price"><span className="num">{money(p.final_price)}</span> <Currency /></span>
            {pct > 0 && <><span className="old num">{money(p.price)}</span><span className="badge b-new">خصم {pct}%</span></>}
            {p.unit && <span className="p-unit">/ {p.unit}</span>}
          </div>
          <div className={`stock-line${out ? " out" : ""}`}>{out ? "غير متوفر حالياً" : p.stock <= 5 ? `متبقي ${p.stock} فقط` : "متوفر في المخزون"}</div>
          {p.description && <p className="desc">{p.description}</p>}
          {!out ? (
            <div className="buy-row">
              <QtyInput value={qty} max={p.stock} onChange={setQty} />
              <button className="btn btn-gold" onClick={() => { cart.add(p.id, qty); toast("تمت إضافة المنتج إلى السلة"); }}>أضف إلى السلة</button>
              <button className="btn btn-navy" onClick={() => { cart.add(p.id, qty); nav("/cart"); }}>اشترِ الآن</button>
            </div>
          ) : wa && <a className="btn btn-navy" href={waLink(wa, `أريد الاستفسار عن توفر: ${p.name_ar}`)} target="_blank" rel="noopener noreferrer">اسأل عن توفره عبر واتساب</a>}
        </div>
      </div>
      {d.related.length > 0 && (
        <section style={{ marginTop: 44 }}>
          <div className="sec-head"><h2 className="sec-title">منتجات ذات صلة</h2></div>
          <div className="pgrid">{d.related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </div>
  );
}
