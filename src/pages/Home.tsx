import { useEffect, useState } from "react";
import { api } from "../lib/api";

type HeroBanner = {
  id: number;
  image_url: string | null;
  mobile_image_url: string | null;
  published: number;
};

function usableImageUrl(value: string | null | undefined) {
  if (!value) return null;
  // Some iPhone uploads were stored as PNG bytes with a WebP MIME prefix.
  if (value.startsWith("data:image/webp;base64,iVBORw0KGgo")) {
    return value.replace("data:image/webp;base64,", "data:image/png;base64,");
  }
  return value;
}

export default function HomePage() {
  const [banner, setBanner] = useState<HeroBanner | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    api<{ hero: HeroBanner[] }>("/api/public/home")
      .then((data) => setBanner((data.hero || []).find((item) => item.published && (item.image_url || item.mobile_image_url)) || null))
      .catch(() => setBanner(null))
      .finally(() => setLoaded(true));
  }, []);

  const desktopImage = usableImageUrl(banner?.image_url);
  const mobileImage = usableImageUrl(banner?.mobile_image_url);
  const mainImage = desktopImage || mobileImage;

  return (
    <section style={{ width: "100%", minHeight: "min(72vh, 760px)", background: "#f5f1e8", display: "grid", placeItems: "center", overflow: "hidden" }}>
      {mainImage ? (
        <picture style={{ display: "block", width: "100%" }}>
          {desktopImage && mobileImage && <source media="(max-width: 700px)" srcSet={mobileImage} />}
          <img src={mainImage} alt="الفنار — شركة توزيع شيبسي" style={{ display: "block", width: "100%", height: "auto", maxHeight: "min(86vh, 864px)", objectFit: "contain", margin: "0 auto" }} />
        </picture>
      ) : (
        <div style={{ textAlign: "center", padding: 32, color: "#182b45" }}>
          <div style={{ fontSize: "clamp(42px, 8vw, 88px)", fontWeight: 900 }}>الفنار</div>
          <div style={{ fontSize: "clamp(18px, 3vw, 28px)", fontWeight: 700 }}>شركة توزيع شيبسي</div>
          {loaded && <p style={{ marginTop: 16, color: "#6b7280" }}>ارفع صورة الواجهة من لوحة التحكم ← تصميم الموقع.</p>}
        </div>
      )}
    </section>
  );
}
