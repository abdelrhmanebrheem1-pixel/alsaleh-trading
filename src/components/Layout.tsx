import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { Icon } from "../lib/Icon";
import { useCart, useConfig } from "../lib/store";
import { waLink } from "../lib/format";
import { Logo } from "./shared";

export default function Layout() {
  const { config, error } = useConfig();
  const cart = useCart(); const nav = useNavigate(); const loc = useLocation();
  const [q, setQ] = useState(new URLSearchParams(loc.search).get("q") ?? "");
  const s = config?.settings;
  const submit = (e: React.FormEvent) => { e.preventDefault(); nav(`/products${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`); };

  if (!config) return <div className="page wrap">{error ? <div className="err">{error}</div> : <div className="spinner" />}</div>;
  const social = [["facebook", s!.facebook], ["instagram", s!.instagram], ["tiktok", s!.tiktok], ["youtube", s!.youtube]].filter(([, u]) => u);
  return (
    <>
      <div className="topbar"><div className="wrap">
        <span>{s!.phone ? <a href={`tel:${s!.phone}`}><span className="num">{s!.phone}</span></a> : s!.opening_hours}</span>
        <Link to="/track">تتبع طلبك</Link>
      </div></div>
      <header className="hdr">
        <div className="wrap hdr-main">
          <Link to="/" className="brand" aria-label={s!.store_name_ar}>
            <Logo />
            <span><span className="brand-ar">{s!.store_name_ar}</span><br /><span className="brand-en">{s!.store_name_en}</span></span>
          </Link>
          <div className="hdr-icons">
            <Link to="/track" className="icon-btn" aria-label="تتبع الطلب"><Icon name="box" /></Link>
            <Link to="/cart" className="icon-btn" aria-label="سلة المشتريات"><Icon name="cart" />{cart.count > 0 && <span className="cart-count num">{cart.count}</span>}</Link>
          </div>
          <form className="search" onSubmit={submit} role="search">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث عن منتج..." aria-label="ابحث عن منتج" />
            <button aria-label="بحث"><Icon name="search" size={20} /></button>
          </form>
        </div>
        <nav className="nav" aria-label="القائمة الرئيسية"><div className="wrap">
          <NavLink to="/products" end className={({ isActive }) => (isActive && !loc.search.includes("offers") ? "active" : "")}>كل المنتجات</NavLink>
          <NavLink to="/products?offers=1" className={() => (loc.search.includes("offers=1") ? "active" : "")}>العروض</NavLink>
          <NavLink to="/cart">سلة المشتريات</NavLink>
          <NavLink to="/track">تتبع الطلب</NavLink>
        </div></nav>
      </header>
      <main><Outlet /></main>
      <footer className="footer"><div className="wrap">
        <div className="cols">
          <div>
            <h4>{s!.store_name_ar}</h4><p>{s!.store_description}</p>
            {social.length > 0 && <div className="social">{social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" aria-label={n}><Icon name={n} size={18} /></a>)}</div>}
          </div>
          <div><h4>روابط سريعة</h4><ul>
            <li><Link to="/">الرئيسية</Link></li><li><Link to="/products">كل المنتجات</Link></li><li><Link to="/products?offers=1">العروض</Link></li>
            <li><Link to="/cart">سلة المشتريات</Link></li><li><Link to="/track">تتبع الطلب</Link></li>
          </ul></div>
          <div><h4>تواصل معنا</h4><ul>
            {s!.phone && <li><a href={`tel:${s!.phone}`}><span className="num">{s!.phone}</span></a></li>}
            {s!.whatsapp && <li><a href={waLink(s!.whatsapp)} target="_blank" rel="noopener noreferrer">واتساب</a></li>}
            {s!.address && <li><span>{s!.address}</span></li>}
            {s!.opening_hours && <li><span>{s!.opening_hours}</span></li>}
            {!s!.phone && !s!.whatsapp && !s!.address && <li><span>بيانات التواصل تظهر هنا بعد إضافتها من لوحة التحكم.</span></li>}
          </ul></div>
        </div>
        <hr />
        <div className="copy"><p>© {new Date().getFullYear()} {s!.store_name_ar}</p><p>{s!.footer_note}</p></div>
      </div></footer>
      {s!.whatsapp && <a className="wa-fab" href={waLink(s!.whatsapp, `مرحباً ${s!.store_name_ar}`)} target="_blank" rel="noopener noreferrer" aria-label="تواصل عبر واتساب"><Icon name="wa" size={26} /></a>}
    </>
  );
}
