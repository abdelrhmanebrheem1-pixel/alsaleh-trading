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
1. قاعدة D1 `alsaleh-db` تم إنشاؤها بالفعل على حساب Cloudflare المرتبط، ومعرّفها مضبوط في `wrangler.jsonc`.
2. تم تسجيل ملفّي الترحيل الحاليين في سجل D1 بعد تجهيز الجداول الأساسية؛ لا تنشئ قاعدة ثانية ولا تغيّر المعرّف.
3. قبل أي ترحيل جديد، أضف ملف SQL جديداً داخل `migrations/` ولا تعدّل الترحيلات المطبقة.
4. أضف السر `SETUP_TOKEN` عبر `npx wrangler secret put SETUP_TOKEN`.
5. لإتاحة رفع الصور الفعلي، معرّف الحساب `CF_ACCOUNT_ID` مضبوط بالفعل في `wrangler.jsonc`، وأضف `CF_IMAGES_TOKEN` كسر في Worker مع `IMAGE_PROVIDER=cloudflare-images`.
6. للنشر من GitHub، أضف في Settings → Secrets and variables → Actions ثلاثة أسرار: `CLOUDFLARE_API_TOKEN` (صلاحيات Account Workers Scripts:Edit وD1:Edit وCloudflare Images:Edit)، و`SETUP_TOKEN` (رمز طويل عشوائي لا تشاركه)، و`CF_IMAGES_TOKEN` (رمز Cloudflare Images للرفع).
7. افتح Actions → Deploy ALSALEH TRADING → Run workflow. سير العمل يطبّق migrations ويضيف أسرار Worker ثم ينشر.
8. افتح عنوان Worker المنشور ثم `/admin` وأنشئ المدير الأول باستخدام `SETUP_TOKEN`، وبعدها احفظ بيانات المتجر وارفع الشعار وصورة الواجهة من لوحة التحكم.

## متغيرات وأسرار
- `SETUP_TOKEN`: مطلوب لإنشاء أول مدير.
- `CF_ACCOUNT_ID`: معرّف حساب Mafia مضبوط في `wrangler.jsonc`.
- `CF_IMAGES_TOKEN`: رمز Cloudflare Images المطلوب لرفع الصور، ويُحفظ كسر في GitHub Actions ثم يُضاف إلى Worker أثناء النشر.
- `IMAGE_PROVIDER`: `cloudflare-images` في الإنتاج، و`dev` للاختبار المحلي فقط.

لا تضع الأسرار في ملفات الواجهة أو Git. ملف `.dev.vars` مستثنى من Git.

## الاختبارات
```bash
npm run typecheck
npm run build
npm run test:api
```
لا تعتبر وجود ملف تقرير اختبار دليلاً على نجاح الاختبارات. يجب تشغيل `npm run typecheck` و`npm run build` و`npm run test:api` فعلياً بعد اكتمال جميع المسارات، وعدم النشر قبل نجاحها.

## ملاحظات مهمة
- بيانات المنتجات والأسعار والطلبات تُقرأ وتُتحقق على الخادم.
- صور المنتجات والشعار والبنرات تدار من لوحة التحكم، وتُخزن روابطها في D1. لا يستخدم المشروع R2.
- PWA يوفّر shell caching أساسيًا فقط؛ الطلبات وواجهات API لا تُخزّن في Service Worker.
- المشروع لم يُنشر بعد. يلزم ضبط أسرار Worker، واختبار واجهات الطلبات والمخزون وتغيير حالات الطلبات قبل النشر.
