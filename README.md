# الصالح للتجارة | ALSALEH TRADING

تطبيق تجارة إلكترونية عربي RTL مبني باستخدام React + TypeScript + Vite، وCloudflare Workers + Hono + D1.

## المتطلبات
- Node.js 20 أو أحدث
- npm
- حساب Cloudflare
- قاعدة بيانات D1
- (اختياري للإنتاج) Cloudflare Images

## التشغيل المحلي
```bash
npm install
cp .dev.vars.example .dev.vars
# عدّل SETUP_TOKEN إلى قيمة سرية طويلة
npm run db:migrate:local
npm run dev:api
```
في نافذة أخرى:
```bash
npm run dev
```
إعداد Vite يمرر طلبات `/api` تلقائياً إلى Worker المحلي على `http://localhost:8787`، لذلك افتح واجهة Vite على المنفذ 5173. استخدم نافذتين منفصلتين للأوامر.

## إعداد D1 والنشر
1. أنشئ قاعدة D1 باسم `alsaleh-db` من لوحة Cloudflare أو باستخدام `npx wrangler d1 create alsaleh-db`.
2. ضع `database_id` الحقيقي في `wrangler.jsonc` بدلاً من `REPLACE_WITH_YOUR_D1_DATABASE_ID`.
3. نفّذ `npm run db:migrate:remote`.
4. أضف السر `SETUP_TOKEN` عبر `npx wrangler secret put SETUP_TOKEN`.
5. لإتاحة رفع الصور الفعلي، أضف `CF_ACCOUNT_ID` و`CF_IMAGES_TOKEN` كأسرار، واضبط `IMAGE_PROVIDER=cloudflare-images`.
6. نفّذ `npm run deploy`.
7. افتح `/admin` وأنشئ المدير الأول باستخدام رمز الإعداد، ثم احفظ بيانات المتجر وارفع الشعار وصورة الواجهة من لوحة التحكم.

## متغيرات وأسرار
- `SETUP_TOKEN`: مطلوب لإنشاء أول مدير.
- `CF_ACCOUNT_ID`: معرّف حساب Cloudflare Images.
- `CF_IMAGES_TOKEN`: صلاحية Cloudflare Images اللازمة للرفع والحذف.
- `IMAGE_PROVIDER`: `cloudflare-images` في الإنتاج، و`dev` للاختبار المحلي فقط.

لا تضع الأسرار في ملفات الواجهة أو Git. ملف `.dev.vars` مستثنى من Git.

## الاختبارات
```bash
npm run typecheck
npm run build
npm run test:api
```
نتائج الاختبارات المحلية السابقة محفوظة في `tests/last-run.json`. يجب إعادة تشغيلها بعد أي تعديل وقبل النشر. لا ترفع النسخة إلى الإنتاج قبل نجاح أوامر `npm run typecheck` و`npm run build` و`npm run test:api` في بيئتك.

## ملاحظات مهمة
- بيانات المنتجات والأسعار والطلبات تُقرأ وتُتحقق على الخادم.
- صور المنتجات والشعار والبنرات تدار من لوحة التحكم، وتُخزن روابطها في D1. لا يستخدم المشروع R2.
- PWA يوفّر shell caching أساسيًا فقط؛ الطلبات وواجهات API لا تُخزّن في Service Worker.
- لم يتم نشر المشروع تلقائيًا؛ يلزم إدخال معرّف D1 والأسرار الخاصة بحسابك.
