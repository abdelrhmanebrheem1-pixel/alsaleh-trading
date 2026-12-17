import { useCallback, useEffect, useState } from "react";
import { NavLink, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Icon } from "../lib/Icon";
import { useConfig } from "../lib/store";
import { Logo } from "../components/shared";
import Dashboard from "./Dashboard";
import OrdersPage, { PrintInvoice } from "./Orders";
import ProductsPage from "./Products";
import CategoriesPage from "./Categories";
import OffersPage from "./Offers";
import CustomersPage from "./Customers";
import DesignPage from "./Design";
import { LogoPage, StoreSettings, ContactSettings, DeliverySettings } from "./Settings";
import AdminsPage from "./Admins";

const NAV: [string, string, string][] = [
  ["/admin", "الرئيسية والإحصائيات", "chart"], ["/admin/orders", "الطلبات", "list"], ["/admin/products", "المنتجات", "box"], ["/admin/categories", "الأقسام", "grid"],
  ["-", "", ""],
  ["/admin/offers", "العروض والخصومات", "tag"], ["/admin/customers", "العملاء", "users"], ["/admin/design", "البنرات وصور الموقع", "image"], ["/admin/logo", "إدارة الشعار", "spark"],
  ["/admin/store", "إعدادات المتجر", "settings"], ["/admin/contact", "إعدادات التواصل", "phone"], ["/admin/delivery", "إعدادات التوصيل", "truck"], ["/admin/admins", "إدارة المديرين", "shield"]
];

function Login({ onDone }: { onDone: () => void }) {
  const { config } = useConfig();
  const [st, setSt] = useState<{ needsSetup: boolean; setupEnabled: boolean } | null>(null);
  const [f, setF] = useState({ username: "", password: "", token: "" }); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { api("/api/admin/setup-status").then(setSt).catch((e) => setErr(e.message)); }, []);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      if (st?.needsSetup) await api("/api/admin/setup", { method: "POST", body: f });
      await api("/api/admin/login", { method: "POST", body: { username: f.username, password: f.password } });
      onDone();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <Logo size={60} /><h1>لوحة تحكم {config?.settings.store_name_ar ?? "الصالح للتجارة"}</h1><div className="sub">{config?.settings.store_name_en}</div>
        {st?.needsSetup && <div className="notice" style={{ marginBottom: 14 }}>{st.setupEnabled ? "إعداد أول: أنشئ حساب المدير باستخدام رمز الإعداد (SETUP_TOKEN)." : "لم يتم تعيين SETUP_TOKEN على الخادم. اضبطه ثم أعد المحاولة (راجع README)."}</div>}
        {err && <div className="err" role="alert">{err}</div>}
        <div className="field"><label htmlFor="u">اسم المستخدم</label><input id="u" dir="ltr" style={{ textAlign: "end" }} required autoComplete="username" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} /></div>
        <div className="field"><label htmlFor="pw">كلمة المرور</label><input id="pw" type="password" dir="ltr" style={{ textAlign: "end" }} required autoComplete={st?.needsSetup ? "new-password" : "current-password"} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        {st?.needsSetup && <div className="field"><label htmlFor="tk">رمز الإعداد</label><input id="tk" type="password" dir="ltr" required value={f.token} onChange={(e) => setF({ ...f, token: e.target.value })} /></div>}
        <button className="btn btn-gold btn-block" disabled={busy}>{busy ? "جارٍ الدخول..." : st?.needsSetup ? "إنشاء الحساب والدخول" : "تسجيل الدخول"}</button>
      </form>
    </div>
  );
}

export default function AdminApp() {
  const { config } = useConfig(); const nav = useNavigate();
  const [me, setMe] = useState<{ username: string } | null | undefined>(undefined); const [open, setOpen] = useState(false);
  const check = useCallback(() => { api("/api/admin/me").then(setMe).catch(() => setMe(null)); }, []);
  useEffect(() => { check(); const f = () => setMe(null); window.addEventListener("admin-unauthorized", f); return () => window.removeEventListener("admin-unauthorized", f); }, [check]);
  if (me === undefined) return <div className="spinner" />;
  if (!me) return <Login onDone={check} />;
  const s = config?.settings;
  const logout = async () => { await api("/api/admin/logout", { method: "POST" }).catch(() => {}); setMe(null); nav("/admin"); };
  return (
    <div className="adm">
      {open && <div className="adm-scrim no-print" onClick={() => setOpen(false)} />}
      <aside className={`adm-side no-print${open ? " open" : ""}`}>
        <div className="adm-brand"><Logo /><div><b>لوحة تحكم {s?.store_name_ar}</b><span>{s?.store_name_en}</span></div></div>
        <nav className="adm-nav" onClick={() => setOpen(false)}>
          {NAV.map(([to, label, icon], i) => to === "-" ? <div className="sep" key={i} /> : <NavLink key={to} to={to} end={to === "/admin"}><Icon name={icon} size={19} />{label}</NavLink>)}
        </nav>
        <div className="adm-foot"><div style={{ marginBottom: 8 }}>{me.username}</div>
          <NavLink to="/" target="_blank" style={{ display: "block", marginBottom: 8 }}>عرض المتجر</NavLink>
          <button className="btn btn-outline btn-sm" onClick={logout}><Icon name="logout" size={16} /> تسجيل الخروج</button></div>
      </aside>
      <div className="adm-main">
        <div className="adm-top no-print"><button className="icon-btn adm-menu" onClick={() => setOpen(true)} aria-label="القائمة"><Icon name="menu" /></button><h1>لوحة تحكم {s?.store_name_ar}</h1></div>
        <div className="adm-body">
          <Routes>
            <Route index element={<Dashboard />} /><Route path="orders" element={<OrdersPage />} /><Route path="orders/:id/print" element={<PrintInvoice />} />
            <Route path="products" element={<ProductsPage />} /><Route path="categories" element={<CategoriesPage />} /><Route path="offers" element={<OffersPage />} />
            <Route path="customers" element={<CustomersPage />} /><Route path="design" element={<DesignPage />} /><Route path="logo" element={<LogoPage />} />
            <Route path="store" element={<StoreSettings />} /><Route path="contact" element={<ContactSettings />} /><Route path="delivery" element={<DeliverySettings />} />
            <Route path="admins" element={<AdminsPage me={me.username} />} /><Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
