export const money = (n: number | null | undefined) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(n ?? 0) ? 0 : 2 }).format(n ?? 0);
export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("ar-EG-u-nu-latn", { timeZone: "Africa/Cairo", dateStyle: "medium", timeStyle: "short" });
export const dateOnly = (iso: string) => new Date(iso).toLocaleDateString("ar-EG-u-nu-latn", { timeZone: "Africa/Cairo", dateStyle: "medium" });
export const STATUS_LABEL: Record<string, string> = {
  new: "جديد", confirmed: "تم التأكيد", preparing: "جاري التجهيز", out_for_delivery: "خرج للتوصيل", completed: "مكتمل", cancelled: "ملغي"
};
export const STATUS_KEYS = Object.keys(STATUS_LABEL);
export const waLink = (phone: string, text = "") => {
  let d = phone.replace(/[^0-9]/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0")) d = "20" + d.slice(1); // Egyptian local numbers -> country code
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
};
export const toLocalInput = (iso: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(iso); const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
export const discountPct = (price: number, final: number) => (final < price ? Math.round((1 - final / price) * 100) : 0);
