import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { Icon } from "../lib/Icon";
import { useConfig } from "../lib/store";
import { waLink } from "../lib/format";
import { Empty, ProductCard, type Product } from "../components/shared";

type HomeData = { latest: Product[]; featured: Product[] };
const SERVICES = [
  { icon: "store", title: "للتجار وأصحاب المحال", text: "واجهة واضحة لعرض المنتجات ومتابعة طلبات التوريد بسهولة." },
  { icon: "package", title: "تنظيم طلبات الجملة", text: "اختيار المنتجات والكميات وإرسال الطلب في خطوات بسيطة." },
  { icon: "truck", title: "متابعة التوريد", text: "تواصل مباشر لمراجعة الطلب وتأكيد تفاصيل التوريد." },
];

export default function HomePage() {
  const { config } = useConfig();
  const s = config!.settings;
  const [data, setData] = useState<HomeData | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<any>("/api/public/home")
      .then((d) => setData({ latest: d.latest || [], featured: d.featured || [] }))
      .catch((e) => setError(e.message));
  }, []);
  const contact = s.whatsapp ? waLink(s.whatsapp, "مرحباً، أريد الاستفسار عن التوريد من شركة الفنار.") : s.phone ? `tel:${s.phone}` : "/products";
  const external = /^https?:|^tel:/.test(contact);
  const items = data?.featured.length ? data.featured : data?.latest || [];

  return (
    <>
      <section className="fanar-hero">
        <div className="fanar-hero-shape fanar-shape-one" />
        <div className="fanar-hero-shape fanar-shape-two" />
        <div className="wrap fanar-hero-inner">
          <div className="fanar-hero-copy">
            <span className="fanar-kicker"><span /> شركة توزيع وتوريد منتجات شيبسي</span>
            <h1>الفنار</h1>
            <h2>شريكك في التوريد والتوزيع</h2>
            <p>نوفر تجربة طلب واضحة وسهلة للتجار وأصحاب المحال، مع متابعة مباشرة لتفاصيل المنتجات والكميات وطلبات التوريد.</p>
            <div className="fanar-actions">
              <Link className="btn btn-gold" to="/products">استعرض المنتجات <Icon name="arrow-left" size={18} /></Link>
              {external ? <a className="btn fanar-btn-outline" href={contact} target={contact.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">تواصل مع المبيعات</a> : <Link className="btn fanar-btn-outline" to={contact}>تواصل مع المبيعات</Link>}
            </div>
            <div className="fanar-hero-note"><Icon name="badge-check" size={18} /> طلبات واضحة ومتابعة مباشرة</div>
          </div>
          <div className="fanar-visual" aria-label="هوية شركة الفنار">
            <div className="fanar-ring ring-a" /><div className="fanar-ring ring-b" />
            <div className="fanar-pack">
              <div className="fanar-pack-top">الفنار</div>
              <div className="fanar-pack-mark"><span>ف</span></div>
              <div className="fanar-pack-bottom">توزيع شيبسي</div>
            </div>
            <div className="fanar-stamp">AL FANAR<br /><small>DISTRIBUTION</small></div>
          </div>
        </div>
        <div className="fanar-wave" />
      </section>

      <section className="fanar-intro">
        <div className="wrap fanar-intro-grid">
          <div><span className="fanar-eyebrow">AL FANAR DISTRIBUTION</span><h2>توريد أسهل يبدأ من هنا</h2></div>
          <p>منصة الفنار تجمع لك عرض المنتجات وإرسال طلبات التوريد في مكان واحد. تصفح الكتالوج، أضف احتياجاتك إلى السلة، ثم أرسل الطلب لمراجعته وتأكيده.</p>
        </div>
      </section>

      <section className="section fanar-services">
        <div className="wrap">
          <div className="fanar-section-heading"><span>خدماتنا</span><h2>خدمة مصممة لاحتياجات تجارتك</h2><p>خطوات عملية تساعدك في الوصول لطلبك ومتابعته.</p></div>
          <div className="fanar-service-grid">
            {SERVICES.map((item) => <article className="fanar-service" key={item.title}><div className="fanar-service-icon"><Icon name={item.icon} size={25} /></div><h3>{item.title}</h3><p>{item.text}</p></article>)}
          </div>
        </div>
      </section>

      <section className="section fanar-catalog">
        <div className="wrap">
          <div className="fanar-catalog-head"><div><span className="fanar-eyebrow">PRODUCT CATALOG</span><h2>كتالوج المنتجات</h2><p>تصفح المنتجات المتاحة وأضف الكميات المطلوبة إلى سلة التوريد.</p></div><Link className="btn btn-navy" to="/products">عرض الكتالوج بالكامل <Icon name="arrow-left" size={17} /></Link></div>
          {error && <div className="err">{error}</div>}
          {!data && !error && <div className="spinner" />}
          {data && (items.length ? <div className="pgrid">{items.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}</div> : <Empty title="الكتالوج قيد التجهيز" text="سيتم عرض المنتجات هنا بعد إضافتها وتحديث بياناتها من لوحة التحكم." />)}
        </div>
      </section>

      <section className="fanar-cta">
        <div className="wrap fanar-cta-inner"><div><span>AL FANAR</span><h2>جاهز لتجهيز طلب التوريد؟</h2><p>ابدأ بتصفح الكتالوج، أو تواصل مع فريق المبيعات للاستفسار.</p></div><Link className="btn btn-gold" to="/products">ابدأ طلبك الآن <Icon name="arrow-left" size={18} /></Link></div>
      </section>

      <section className="section white fanar-about">
        <div className="wrap about">
          <span className="fanar-eyebrow">ABOUT AL FANAR</span><h2>{s.about_title || "عن شركة الفنار"}</h2>
          <p>{s.about_text || s.store_description}</p>
          {s.delivery_note && <p><b>التوريد:</b> {s.delivery_note}</p>}
          <div className="note-box contact-lines">
            {s.phone && <a href={`tel:${s.phone}`}>الهاتف: <span className="num">{s.phone}</span></a>}
            {s.whatsapp && <a href={waLink(s.whatsapp)} target="_blank" rel="noopener noreferrer">واتساب المبيعات</a>}
            {s.address && <span>العنوان: {s.address}</span>}
            {s.opening_hours && <span>مواعيد العمل: {s.opening_hours}</span>}
            {!s.phone && !s.whatsapp && !s.address && <span>أضف بيانات التواصل من لوحة التحكم لعرضها هنا.</span>}
          </div>
        </div>
      </section>
    </>
  );
}
