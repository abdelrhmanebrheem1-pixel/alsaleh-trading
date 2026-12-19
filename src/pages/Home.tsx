import { useEffect, useState } from "react";
import { api } from "../lib/api";

type HeroBanner = {
  id: number;
  image_url: string | null;
  mobile_image_url: string | null;
  published: number;
  title?: string;
};

export default function HomePage() {
  const [banner, setBanner] = useState<HeroBanner | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    api<{ hero: HeroBanner[] }>("/api/public/home")
      .then((data) => setBanner((data.hero || []).find((item) => item.published && (item.image_url || item.mobile_image_url)) || null))
      .catch(() => setBanner(null))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <section style={{ width: "100%", minHeight: "min(72vh, 760px)", background: "#f5f1e8", display: "grid", placeItems: "center", overflow: "hidden" }}>
      {banner?.image_url ? (
        <picture style={{ display: "block", width: "100%" }}>
          {banner.mobile_image_url && <source media="(max-width: 700px)" srcSet={banner.mobile_image_url} />}
          <img src={banner.image_url} alt="الفنار — شركة توزيع شيبسي" style={{ display: "block", width: "100%", height: "min(72vh, 760px)", minHeight: 360, objectFit: "cover" }} />
        </picture>
      ) : (
        <div style={{ textAlign: "center", padding: 32, color: "#182b45" }}>
          <div style={{ fontSize: "clamp(42px, 8vw, 88px)", fontWeight: 900 }}>الفنار</div>
          <div style={{ fontSize: "clamp(18px, 3vw, 28px)", fontWeight: 700 }}>شركة توزيع شيبسي</div>
          {loaded && <p style={{ marginTop: 16, color: "#6b7280" }}>يمكنك رفع صورة الواجهة من لوحة التحكم ← تصميم الموقع.</p>}
        </div>
      )}
    </section>
  );
}
