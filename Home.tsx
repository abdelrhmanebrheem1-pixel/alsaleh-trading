import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { Icon } from "../lib/Icon";
import { useConfig } from "../lib/store";
import { waLink } from "../lib/format";
import { Empty, ProductCard, type Product } from "../components/shared";

type Banner = { id: number; title: string; title_accent: string; subtitle: string; button_text: string; button_link: string; image_url: string | null; mobile_image_url: string | null };
type Home = { hero: Banner[]; promos: Banner[]; categories: { id: number; name: string; image_url: string | null }[]; latest: Product[]; featured: Product[]; best: Product[]; offers: Product[] };
const TRUST_ICONS = ["handshake", "truck", "tag", "shield"];

function Swoosh() {
  return (
    <svg className="hero-swoosh" viewBox="0 0 420 120" fill="none" aria-hidden="true">
      <defs><linearGradient id="sw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#B88A2D" /><stop offset=".55" stopColor="#E9CB82" /><stop offset="1" stopColor="#C99A36" stopOpacity="0" /></linearGradient></defs>
      <path d="M0 62C70 96 210 88 345 6 232 66 98 70 0 34Z" fill="url(#sw)" />
      <path d="M0 78C80 112 235 100 380 14" stroke="#C99A36" strokeOpacity=".45" strokeWidth="1.5" />
    </svg>
  );
}

function Hero({ banners }: { banners: Banner[] }) {
  const { config } = useConfig(); const s = config!.settings;
  const [i, setI] = useState(0);
  useEffect(() => {
    if (banners.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % banners.length), 7000);
    return () => clearInterval(t);
  }, [banners.length]);
  const b = banners[i % Math.max(1, banners.length)];
  const trust: { title: string }[] = (() => { try { return JSON.parse(s.trust_items); } catch { return []; } })();
  const title = b?.title || s.store_name_ar;
  const link = b?.button_link || "/products";
  const external = /^https?:/.test(link);
  return (
    <section className="hero" aria-label="الواجهة الرئيسية">
      {b?.image_url ? (
        <>
          <style>{`.hero-bg{background-image:url("${b.image_url.replace(/"/g, "%22")}")}${b.mobile_image_url ? `@media(max-width:699px){.hero-bg{background-image:url("${b.mobile_image_url.replace(/"/g, "%22")}")}}` : ""}`}</style>
          <div className="hero-bg" />
        </>
      ) : <div className="hero-fallback" />}
      <Swoosh />
      <div className="wrap hero-in">
        <div className="hero-text">
          <div className="hero-bar" />
          <h1>{title}{b?.title_accent && <span className="acc">{b.title_accent}</span>}{!b && <span className="acc">{s.store_name_en}</span>}</h1>
          <p className="sub">{b?.subtitle || s.store_description}</p>
          <svg className="hero-curl" viewBox="0 0 190 14" fill="none" aria-hidden="true"><path d="M2 10C50 2 120 2 188 9" stroke="#C99A36" strokeWidth="2.2" strokeLinecap="round" /></svg>
          <div className="hero-cta">
            {external ? <a className="btn btn-gold" href={link} target="_blank" rel="noopener noreferrer">{b?.button_text || "تصفح المنتجات"}</a>
              : <Link className="btn btn-gold" to={link}>{b?.button_text || "تصفح المنتجات"}</Link>}
            <Link className="btn btn-ghost" to="/products?offers=1"><Icon name="chev" size={16} /> العروض الحالية</Link>
          </div>
          {banners.length > 1 && <div className="hero-dots">{banners.map((x, n) => <button key={x.id} className={n === i % banners.length ? "on" : ""} onClick={() => setI(n)} aria-label={`البنر ${n + 1}`} />)}</div>}
          {trust.length > 0 && <div className="trust">{trust.slice(0, 4).map((t, n) => <div key={n}><Icon name={TRUST_ICONS[n % 4]} />{t.title}</div>)}</div>}
        </div>
      </div>
    </section>
  );
}

function Row({ title, items, more }: { title: string; items: Product[]; more?: string }) {
  if (!items.length) return null;
  return (
    <section className="section"><div className="wrap">
      <div className="sec-head"><h2 className="sec-title">{title}</h2>{more && <Link className="link-more" to={more}>عرض الكل</Link>}</div>
      <div className="pgrid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </div></section>
  );
}

export default function HomePage() {
  const { config } = useConfig(); const s = config!.settings;
  const [d, setD] = useState<Home | null>(null); const [err, setErr] = useState("");
  useEffect(() => { api<Home>("/api/public/home").then(setD).catch((e) => setErr(e.message)); }, []);
  const on = (k: string) => s[k] !== "0";
  if (err) return <div className="wrap page"><div className="err">{err}</div></div>;
  const why: { title: string; desc: string }[] = (() => { try { return JSON.parse(s.why_items); } catch { return []; } })();
  const noProducts = d && !d.latest.length;
  return (
    <>
      <Hero banners={d?.hero ?? []} />
      {d && (
        <>
          {on("show_categories") && d.categories.length > 0 && (
            <section className="section"><div className="wrap">
              <div className="sec-head"><h2 className="sec-title">الأقسام</h2></div>
              <div className="cat-grid">{d.categories.map((c) => (
                <Link key={c.id} to={`/products?category=${c.id}`} className="cat-card">
                  <div className="cat-img">{c.image_url ? <img src={c.image_url} alt={c.name} loading="lazy" /> : c.name.charAt(0)}</div>
                  <div className="cat-name">{c.name}</div>
                </Link>))}</div>
            </div></section>
          )}
          {noProducts && <section className="section"><div className="wrap"><Empty title="الكتالوج قيد الإعداد" text="نضيف المنتجات حالياً. للطلب أو الاستفسار تواصل معنا مباشرة." /></div></section>}
          {on("show_offers") && <Row title="العروض الخاصة" items={d.offers} more="/products?offers=1" />}
          {on("show_featured") && <Row title="منتجات مميزة" items={d.featured} more="/products?featured=1" />}
          {on("show_latest") && <Row title="أحدث المنتجات" items={d.latest} more="/products" />}
          {on("show_best") && <Row title="الأكثر مبيعاً" items={d.best} more="/products?best=1" />}
          {on("show_why") && why.length > 0 && (
            <section className="section"><div className="wrap">
              <div className="sec-head"><h2 className="sec-title">{s.why_title}</h2></div>
              <div className="list-card cols">{why.map((w, i) => <div className="list-item" key={i}><h3>{w.title}</h3><p>{w.desc}</p></div>)}</div>
            </div></section>
          )}
          {on("show_promos") && d.promos.length > 0 && (
            <section className="section"><div className="wrap">
              <div className="sec-head"><h2 className="sec-title">{s.promo_title}</h2></div>
              <div className="promos">{d.promos.map((p, i) => (
                <div key={p.id} className={`promo${i % 2 ? " alt" : ""}`} style={p.image_url ? { backgroundImage: `linear-gradient(rgba(7,24,47,.82),rgba(7,24,47,.9)), url("${p.image_url}")` } : undefined}>
                  <h3>{p.title}</h3><p>{p.subtitle}</p>
                  {p.button_text && (/^https?:/.test(p.button_link) ? <a className={`btn ${i % 2 ? "btn-outline-w" : "btn-gold"}`} href={p.button_link} target="_blank" rel="noopener noreferrer">{p.button_text}</a>
                    : <Link className={`btn ${i % 2 ? "btn-outline-w" : "btn-gold"}`} to={p.button_link || "/products"}>{p.button_text}</Link>)}
                </div>))}</div>
            </div></section>
          )}
        </>
      )}
      {on("show_about") && (
        <section className="section white"><div className="wrap about">
          <h2>{s.about_title}</h2>
          <p>{s.about_text}</p>
          <p><b>التوصيل:</b> {s.delivery_note}</p>
          <div className="note-box contact-lines">
            {s.phone || s.whatsapp || s.address ? (<>
              {s.phone && <a href={`tel:${s.phone}`}>الهاتف: <span className="num">{s.phone}</span></a>}
              {s.whatsapp && <a href={waLink(s.whatsapp)} target="_blank" rel="noopener noreferrer">واتساب: <span className="num">{s.whatsapp}</span></a>}
              {s.address && <span>العنوان: {s.address}</span>}
              {s.opening_hours && <span>مواعيد العمل: {s.opening_hours}</span>}
            </>) : "بيانات التواصل ستظهر هنا بعد إضافتها من لوحة التحكم."}
          </div>
        </div></section>
      )}
    </>
  );
}
