// End-to-end API tests. Run against a LOCAL worker with a FRESH local D1:
//   npm run db:migrate:local && npm run dev:api   (in another terminal)
//   SETUP_TOKEN=... node tests/api.test.mjs
// Uses only Node's built-in fetch. Prints PASS/FAIL per check and exits non-zero on failure.
const BASE = process.env.BASE_URL ?? "http://localhost:8787";
const SETUP_TOKEN = process.env.SETUP_TOKEN ?? "test-setup-token-123456";
let cookie = "";
let pass = 0, fail = 0;
const results = [];
const ok = (name, cond, extra = "") => {
  (cond ? pass++ : fail++);
  results.push({ name, ok: !!cond });
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${cond ? "" : "  <-- " + extra}`);
};
async function api(method, path, body, { auth = true, headers = {}, raw = false } = {}) {
  const h = { ...headers };
  if (auth && cookie) h.Cookie = cookie;
  if (auth && method !== "GET") h["X-Requested-With"] = "fetch";
  let payload;
  if (body instanceof FormData) payload = body;
  else if (body !== undefined) { h["Content-Type"] = "application/json"; payload = JSON.stringify(body); }
  const res = await fetch(BASE + path, { method, headers: h, body: payload, redirect: "manual" });
  const set = res.headers.get("set-cookie");
  if (set && path.endsWith("/login")) cookie = set.split(";")[0];
  const data = raw ? null : await res.json().catch(() => null);
  return { status: res.status, data, res };
}
const A = "/api/admin", P = "/api/public";
const PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));

// ---------- security & auth ----------
let r = await api("GET", `${A}/products`, undefined, { auth: false });
ok("admin API rejects anonymous requests (401)", r.status === 401, r.status);
r = await api("GET", `${A}/setup-status`, undefined, { auth: false });
ok("setup-status reports needsSetup on fresh DB", r.data?.needsSetup === true, JSON.stringify(r.data));
r = await api("POST", `${A}/setup`, { token: "wrong-token", username: "owner", password: "StrongPassw0rd!" }, { auth: false });
ok("setup rejects wrong setup token (403)", r.status === 403, r.status);
r = await api("POST", `${A}/setup`, { token: SETUP_TOKEN, username: "owner", password: "short" }, { auth: false });
ok("setup rejects weak password (400)", r.status === 400, r.status);
r = await api("POST", `${A}/setup`, { token: SETUP_TOKEN, username: "owner", password: "StrongPassw0rd!" }, { auth: false });
ok("setup creates first admin (201)", r.status === 201, r.status);
r = await api("POST", `${A}/setup`, { token: SETUP_TOKEN, username: "second", password: "StrongPassw0rd!" }, { auth: false });
ok("setup cannot be reused once an admin exists (409)", r.status === 409, r.status);
r = await api("POST", `${A}/login`, { username: "owner", password: "wrong-password" }, { auth: false });
ok("login rejects wrong password (401)", r.status === 401, r.status);
r = await api("POST", `${A}/login`, { username: "owner", password: "StrongPassw0rd!" }, { auth: false });
ok("admin login succeeds and sets session cookie", r.status === 200 && cookie.startsWith("als_session="), r.status);
ok("session cookie is HttpOnly + SameSite=Strict", /HttpOnly/i.test(r.res.headers.get("set-cookie")) && /SameSite=Strict/i.test(r.res.headers.get("set-cookie")));
r = await api("GET", `${A}/me`);
ok("GET /me returns the logged-in admin", r.data?.username === "owner", JSON.stringify(r.data));
r = await fetch(BASE + `${A}/categories`, { method: "POST", headers: { Cookie: cookie, "Content-Type": "application/json" }, body: JSON.stringify({ name: "قسم", active: true }) });
ok("mutating admin request without X-Requested-With is rejected (CSRF guard)", r.status === 403, r.status);
r = await api("GET", "/api/health", undefined, { auth: false });
ok("security headers present on API responses", r.res.headers.get("x-content-type-options") === "nosniff" && !!r.res.headers.get("content-security-policy"));
const rows = await (await fetch(BASE + `${A}/products`, { headers: { Cookie: "als_session=forged" } })).status;
ok("forged session cookie is rejected", rows === 401, rows);

// ---------- categories ----------
r = await api("POST", `${A}/categories`, { name: "مواد غذائية", description: "تموين", active: true });
const cat1 = r.data?.id; ok("add category", r.status === 201 && cat1, JSON.stringify(r.data));
r = await api("POST", `${A}/categories`, { name: "أدوات منزلية", active: true });
const cat2 = r.data?.id;
r = await api("POST", `${A}/categories`, { name: "قسم مخفي", active: false });
const catHidden = r.data?.id;
r = await api("PUT", `${A}/categories/${cat1}`, { name: "مواد غذائية وتموين", description: "تموين", active: true });
ok("edit category", r.status === 200, JSON.stringify(r.data));
r = await api("POST", `${A}/categories/reorder`, { ids: [cat2, cat1, catHidden] });
r = await api("GET", `${A}/categories`);
ok("reorder categories persists order", r.data.items[0].id === cat2 && r.data.items[0].name, JSON.stringify(r.data.items.map(i => i.id)));
r = await api("GET", `${P}/home`, undefined, { auth: false });
ok("inactive category hidden from storefront, active ones shown", r.data.categories.length === 2 && !r.data.categories.find(c => c.id === catHidden));

// ---------- units ----------
r = await api("GET", `${A}/units`);
const unitCarton = r.data.items.find(u => u.name === "كرتونة")?.id;
ok("default units seeded (configurable)", r.data.items.length >= 7 && unitCarton);
r = await api("POST", `${A}/units`, { name: "طبق", active: true });
ok("admin can add a new unit", r.status === 201, JSON.stringify(r.data));
r = await api("POST", `${A}/units`, { name: "طبق", active: true });
ok("duplicate unit rejected (409)", r.status === 409, r.status);

// ---------- image upload (dev provider; Cloudflare Images path is NOT testable offline) ----------
let fd = new FormData(); fd.append("file", new Blob([PNG], { type: "image/png" }), "a.png");
r = await api("POST", `${A}/upload`, fd);
const img1 = r.data?.url;
ok("image upload returns a URL (dev provider)", r.status === 200 && img1?.startsWith("data:image/png"), JSON.stringify(r.data)?.slice(0, 100));
fd = new FormData(); fd.append("file", new Blob(["<svg onload=alert(1)>"], { type: "image/svg+xml" }), "x.svg");
r = await api("POST", `${A}/upload`, fd);
ok("SVG / non-image upload rejected", r.status === 400, r.status);
fd = new FormData(); fd.append("file", new Blob([PNG], { type: "image/png" }), "a.png");
r = await api("POST", `${A}/upload`, fd, { auth: false });
ok("upload requires admin session", r.status === 401, r.status);

// ---------- products ----------
const prod = (extra = {}) => ({ name_ar: "زيت عباد الشمس", name_en: "Sunflower oil", description: "زيت نقي", category_id: cat1, price: 100, sale_price: null, unit_id: unitCarton, stock: 10, active: true, featured: false, best_seller: false, images: [], ...extra });
r = await api("POST", `${A}/products`, prod({ price: 100, sale_price: 120 }));
ok("rejects discount price >= regular price", r.status === 400, r.status);
r = await api("POST", `${A}/products`, prod({ stock: -1 }));
ok("rejects negative stock", r.status === 400, r.status);
r = await api("POST", `${A}/products`, prod({ images: [img1, img1 + "A"], featured: true }));
const p1 = r.data?.id; ok("add product with images", r.status === 201 && p1, JSON.stringify(r.data));
r = await api("GET", `${A}/products/${p1}`);
ok("product images saved in order (first = main)", r.data.images.length === 2 && r.data.image === img1);
r = await api("PUT", `${A}/products/${p1}`, prod({ name_ar: "زيت عباد الشمس 1.5 لتر", price: 110, sale_price: 99.5, stock: 12, featured: true, images: [img1] }));
ok("edit product", r.status === 200, JSON.stringify(r.data));
r = await api("GET", `${P}/products/${p1}`, undefined, { auth: false });
ok("storefront shows edited name, discount price, unit and category", r.data.product.name_ar.includes("1.5") && r.data.product.final_price === 99.5 && r.data.product.unit === "كرتونة" && r.data.images.length === 1, JSON.stringify(r.data.product));
r = await api("PATCH", `${A}/products/${p1}`, { stock: 15 });
r = await api("GET", `${A}/products/${p1}`);
ok("inline stock update", r.data.stock === 15, r.data.stock);

// bulk products for pagination/search (no artificial limit)
const bulk = [];
for (let i = 1; i <= 55; i++) bulk.push(api("POST", `${A}/products`, prod({ name_ar: `منتج تجريبي ${i}`, name_en: i === 33 ? "Special Rice 33" : "", description: i === 40 ? "وصف فريد للبحث" : "", category_id: i % 2 ? cat1 : cat2, price: 10 + i, stock: 5 })));
await Promise.all(bulk);
r = await api("GET", `${P}/products?limit=24&page=1`, undefined, { auth: false });
ok("pagination: total counts ALL products (56)", r.data.total === 56 && r.data.items.length === 24 && r.data.pages === 3, `${r.data.total}/${r.data.pages}`);
r = await api("GET", `${P}/products?limit=24&page=3`, undefined, { auth: false });
ok("pagination: last page reachable with remaining products", r.data.items.length === 8, r.data.items.length);
r = await api("GET", `${P}/products?q=${encodeURIComponent("Special Rice")}`, undefined, { auth: false });
ok("search matches English name across the whole DB", r.data.total === 1, r.data.total);
r = await api("GET", `${P}/products?q=${encodeURIComponent("وصف فريد")}`, undefined, { auth: false });
ok("search matches description", r.data.total === 1, r.data.total);
r = await api("GET", `${P}/products?q=${encodeURIComponent("100%")}`, undefined, { auth: false });
ok("LIKE wildcards in search are escaped (no match-all)", r.data.total === 0, r.data.total);
r = await api("GET", `${P}/products?category=${cat2}`, undefined, { auth: false });
ok("filter by category", r.data.total === 27, r.data.total);
r = await api("GET", `${P}/products?sort=price_desc&limit=1`, undefined, { auth: false });
ok("sort by price descending", r.data.items[0].final_price === 99.5, r.data.items[0]?.final_price);
r = await api("GET", `${A}/products?q=${encodeURIComponent("تجريبي 5")}&limit=100`);
ok("admin product search", r.data.total >= 1, r.data.total);

// inactive products hidden
r = await api("POST", `${A}/products`, prod({ name_ar: "منتج غير نشط", active: false }));
const pInactive = r.data.id;
r = await api("GET", `${P}/products/${pInactive}`, undefined, { auth: false });
ok("inactive product is not visible on storefront (404)", r.status === 404, r.status);

// delete product
r = await api("POST", `${A}/products`, prod({ name_ar: "للحذف" }));
const pDel = r.data.id;
r = await api("DELETE", `${A}/products/${pDel}`);
ok("delete product", r.status === 200);
r = await api("GET", `${A}/products/${pDel}`);
ok("deleted product is gone (404)", r.status === 404, r.status);

// ---------- offers ----------
r = await api("POST", `${A}/products`, prod({ name_ar: "منتج العرض", price: 200, stock: 50 }));
const pOffer = r.data.id;
const past = new Date(Date.now() - 2 * 86400_000).toISOString(), future = new Date(Date.now() + 5 * 86400_000).toISOString();
r = await api("POST", `${A}/offers`, { title: "عرض منتهي", starts_at: "", ends_at: past, active: true, products: [{ product_id: pOffer, offer_price: 50 }] });
const offExpired = r.data?.id; ok("create (expired) offer", r.status === 201, JSON.stringify(r.data));
r = await api("GET", `${P}/products/${pOffer}`, undefined, { auth: false });
ok("expired offer does NOT change the price", r.data.product.final_price === 200, r.data.product.final_price);
r = await api("POST", `${A}/offers`, { title: "عرض نشط", starts_at: "", ends_at: future, active: true, products: [{ product_id: pOffer, offer_price: 150 }] });
const offLive = r.data.id;
r = await api("GET", `${P}/products/${pOffer}`, undefined, { auth: false });
ok("active offer applies discounted price", r.data.product.final_price === 150, r.data.product.final_price);
r = await api("GET", `${P}/products?offers=1`, undefined, { auth: false });
ok("offers listing contains only discounted products", r.data.items.every(i => i.final_price < i.price) && r.data.items.some(i => i.id === pOffer), r.data.total);
r = await api("GET", `${A}/offers`);
ok("admin offers report live / expired state", r.data.items.find(o => o.id === offLive)?.state === "live" && r.data.items.find(o => o.id === offExpired)?.state === "expired", JSON.stringify(r.data.items.map(o => o.state)));
r = await api("PUT", `${A}/offers/${offLive}`, { title: "عرض نشط", starts_at: "", ends_at: future, active: false, products: [{ product_id: pOffer, offer_price: 150 }] });
r = await api("GET", `${P}/products/${pOffer}`, undefined, { auth: false });
ok("deactivated offer stops applying", r.data.product.final_price === 200, r.data.product.final_price);
r = await api("DELETE", `${A}/offers/${offLive}`); ok("delete offer", r.status === 200);

// ---------- settings, zones, payment methods ----------
r = await api("PUT", `${A}/settings`, { phone: "٠١٠٠١٢٣٤٥٦٧", whatsapp: "201001234567", delivery_fee: "30", min_order: "100", free_delivery_threshold: "1000", logo_url: img1 });
ok("save store settings", r.status === 200, JSON.stringify(r.data));
r = await api("PUT", `${A}/settings`, { delivery_fee: "-5" });
ok("settings validation rejects negative fee", r.status === 400, r.status);
r = await api("PUT", `${A}/settings`, { admin_secret: "x" });
r = await api("GET", `${P}/config`, undefined, { auth: false });
ok("settings are served to storefront (digits normalised, logo set)", r.data.settings.phone === "01001234567" && r.data.settings.logo_url === img1 && !("admin_secret" in r.data.settings), r.data.settings.phone);
r = await api("POST", `${A}/zones`, { name: "الفيوم", fee: 20, active: true });
const zone = r.data?.id; ok("add delivery zone", r.status === 201);
r = await api("PUT", `${A}/payment-methods/1`, { name: "الدفع عند الاستلام", instructions: "", active: false });
ok("cannot deactivate the last active payment method", r.status === 400, r.status);

// ---------- cart / checkout / stock ----------
r = await api("POST", `${P}/cart/validate`, { items: [{ id: pOffer, qty: 2 }], zone_id: zone }, { auth: false });
ok("server computes cart totals (200 x2 + zone fee 20)", r.data.subtotal === 400 && r.data.delivery_fee === 20 && r.data.total === 420, JSON.stringify(r.data));
r = await api("POST", `${P}/cart/validate`, { items: [{ id: pOffer, qty: 10 }], zone_id: zone }, { auth: false });
ok("free delivery above threshold (200 x10 >= 1000)", r.data.delivery_fee === 0 && r.data.total === 2000, JSON.stringify(r.data));
r = await api("POST", `${P}/cart/validate`, { items: [{ id: p1, qty: 1 }] }, { auth: false });
ok("minimum order enforced (99.5 < 100)", r.data.problems.some(p => p.includes("الحد الأدنى")), JSON.stringify(r.data.problems));

const order = (extra = {}) => ({ name: "أحمد محمد", phone: "٠١٠٠٠٠٠٠٠٠١", address: "شارع الجمهورية، الفيوم", notes: "", payment_method: "cod", zone_id: zone, items: [{ id: pOffer, qty: 3 }], ...extra });
r = await api("POST", `${P}/orders`, order({ phone: "123" }), { auth: false });
ok("checkout validates phone number", r.status === 400, r.status);
r = await api("POST", `${P}/orders`, order({ payment_method: "bitcoin" }), { auth: false });
ok("checkout rejects unknown / inactive payment method", r.status === 400, r.status);
r = await api("POST", `${P}/orders`, order({ items: [{ id: pOffer, qty: 51 }] }), { auth: false });
ok("checkout refuses quantity above stock (409)", r.status === 409, r.status);
r = await api("POST", `${P}/orders`, order({ items: [{ id: pOffer, qty: 1, price: 1 }] }), { auth: false });
ok("client-supplied price is ignored: charged the real server price (200 + 20 fee)", r.status === 201 && r.data.subtotal === 200 && r.data.total === 220, JSON.stringify(r.data));
r = await api("POST", `${P}/orders`, order(), { auth: false });
const ord = r.data; ok("order created with unique order number", r.status === 201 && /^AS-\d{6}-[A-Z0-9]{4}$/.test(ord.order_number), JSON.stringify(r.data));
ok("order total = server subtotal 600 + fee 20", ord.subtotal === 600 && ord.delivery_fee === 20 && ord.total === 620, JSON.stringify(ord));
r = await api("GET", `${A}/products/${pOffer}`);
const stockAfterOrder = r.data.stock;
ok("stock decremented by orders (50 -> 46 after 1+3 ordered)", stockAfterOrder === 46, stockAfterOrder);

// parallel orders for last units — never oversell
r = await api("POST", `${A}/products`, prod({ name_ar: "آخر وحدتين", price: 150, stock: 2 }));
const pLast = r.data.id;
const race = await Promise.all(Array.from({ length: 6 }, () => api("POST", `${P}/orders`, order({ items: [{ id: pLast, qty: 1 }], zone_id: null, area: "الفيوم" }), { auth: false })));
const created = race.filter(x => x.status === 201).length;
r = await api("GET", `${A}/products/${pLast}`);
ok("concurrent orders never oversell (stock never negative, <=2 orders)", created <= 2 && r.data.stock >= 0 && r.data.stock === 2 - created, `created=${created} stock=${r.data.stock}`);

// order mgmt
r = await api("GET", `${A}/orders?q=${ord.order_number}`);
const oid = r.data.items[0]?.id; ok("admin finds order by number", r.data.total === 1 && oid, JSON.stringify(r.data.total));
r = await api("GET", `${A}/orders?q=01000000001`); ok("admin finds order by phone (Arabic-digit input normalised)", r.data.total >= 1, r.data.total);
r = await api("GET", `${A}/orders/${oid}`);
ok("order detail: items, history, customer data", r.data.items.length === 1 && r.data.items[0].qty === 3 && r.data.history.length === 1 && r.data.order.customer_name === "أحمد محمد", JSON.stringify(r.data.history));
for (const s of ["confirmed", "preparing", "out_for_delivery", "completed"]) {
  r = await api("PUT", `${A}/orders/${oid}/status`, { status: s, note: "" });
  ok(`update order status -> ${s}`, r.status === 200, JSON.stringify(r.data));
}
r = await api("GET", `${A}/orders/${oid}`);
ok("status history records every change", r.data.history.length === 5 && r.data.history.at(-1).status === "completed", r.data.history.length);
r = await api("GET", `${A}/orders?status=completed`); ok("filter orders by status", r.data.items.every(o => o.status === "completed") && r.data.total >= 1);

// cancel restores stock exactly once
r = await api("PUT", `${A}/orders/${oid}/status`, { status: "cancelled" });
r = await api("GET", `${A}/products/${pOffer}`);
ok("cancelling restores stock (+3)", r.data.stock === stockAfterOrder + 3, `${stockAfterOrder} -> ${r.data.stock}`);
const dbl = await Promise.all([1, 2, 3].map(() => api("PUT", `${A}/orders/${oid}/status`, { status: "cancelled" })));
r = await api("GET", `${A}/products/${pOffer}`);
ok("repeated / concurrent cancel never restores stock twice", r.data.stock === stockAfterOrder + 3, r.data.stock);
r = await api("PUT", `${A}/orders/${oid}/status`, { status: "new" });
r = await api("GET", `${A}/products/${pOffer}`);
ok("re-opening a cancelled order deducts stock again", r.data.stock === stockAfterOrder, r.data.stock);
r = await api("PUT", `${A}/orders/${oid}/status`, { status: "bogus" });
ok("invalid status rejected", r.status === 400, r.status);

// tracking
r = await api("GET", `${P}/orders/track?number=${ord.order_number}&phone=01000000001`, undefined, { auth: false });
ok("customer can track order with number + phone", r.status === 200 && r.data.order.order_number === ord.order_number && r.data.items.length === 1, r.status);
r = await api("GET", `${P}/orders/track?number=${ord.order_number}&phone=01099999999`, undefined, { auth: false });
ok("tracking with wrong phone returns 404 (no data leak)", r.status === 404, r.status);

// ---------- banners / hero ----------
r = await api("POST", `${A}/banners`, { kind: "hero", title: "عنوان الهيرو", title_accent: "السطر الذهبي", subtitle: "وصف", button_text: "تصفح المنتجات", button_link: "/products", image_url: img1, mobile_image_url: img1, published: true });
const heroId = r.data?.id; ok("create hero banner (desktop + mobile image)", r.status === 201, JSON.stringify(r.data));
r = await api("POST", `${A}/banners`, { kind: "hero", title: "javascript link", button_link: "javascript:alert(1)", published: true });
ok("banner rejects javascript: links", r.status === 400, r.status);
r = await api("GET", `${P}/home`, undefined, { auth: false });
ok("published hero appears on public homepage automatically", r.data.hero.length === 1 && r.data.hero[0].image_url === img1 && r.data.hero[0].mobile_image_url === img1);
r = await api("PUT", `${A}/banners/${heroId}`, { kind: "hero", title: "عنوان الهيرو", published: false, image_url: null });
r = await api("GET", `${P}/home`, undefined, { auth: false });
ok("hiding a banner removes it from the homepage", r.data.hero.length === 0, r.data.hero.length);
r = await api("DELETE", `${A}/banners/${heroId}`); ok("delete banner", r.status === 200);

// ---------- customers / stats / admins ----------
r = await api("GET", `${A}/customers?q=01000000001`);
ok("customer record created from orders with order count", r.data.items[0]?.orders_count >= 1, JSON.stringify(r.data.items[0]));
r = await api("GET", `${A}/stats`);
const s = r.data;
r = await api("GET", `${A}/orders?limit=1`);
ok("stats are database-driven and consistent with orders", s.total_orders === r.data.total && s.today_orders >= 1 && s.new_orders >= 1 && s.series.length === 14 && s.products >= 56, JSON.stringify({ ...s, series: undefined }));
ok("stats: completed sales exclude cancelled/new orders", s.total_sales === 0, s.total_sales);
r = await api("POST", `${A}/admins`, { username: "staff1", password: "AnotherStrong#1" });
ok("add second admin", r.status === 201);
r = await api("DELETE", `${A}/admins/1`); ok("cannot delete own account", r.status === 400, r.status);
const old = cookie; cookie = "";
r = await api("POST", `${A}/login`, { username: "staff1", password: "AnotherStrong#1" }, { auth: false });
ok("second admin can log in", r.status === 200);
r = await api("PUT", `${A}/admins/2/password`, { password: "ChangedPassw0rd!!" });
r = await api("GET", `${A}/me`);
ok("changing an admin's password invalidates that admin's sessions", r.status === 401, r.status);
cookie = old;
r = await api("POST", `${A}/logout`); r = await api("GET", `${A}/me`);
ok("logout destroys the session", r.status === 401, r.status);

// ---------- login rate limiting (last: it locks the test IP+user) ----------
let limited = false;
for (let i = 0; i < 12; i++) { const x = await api("POST", `${A}/login`, { username: "ratelimit", password: "nope" }, { auth: false }); if (x.status === 429) { limited = true; break; } }
ok("login is rate limited after repeated failures (429)", limited);

console.log(`\n${pass} passed, ${fail} failed`);
import { writeFileSync } from "node:fs";
writeFileSync(new URL("./last-run.json", import.meta.url), JSON.stringify({ date: new Date().toISOString(), pass, fail, results }, null, 2));
process.exit(fail ? 1 : 0);
