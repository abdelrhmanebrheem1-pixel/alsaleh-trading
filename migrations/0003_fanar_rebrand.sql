-- Rebrand the storefront as Al Fanar, a Chipsy distribution company.
-- Preserve historical orders, customers, and product records. Clear old category,
-- promotion and banner structure; hide legacy products until the new catalog is entered.
DELETE FROM categories;
DELETE FROM banners;
DELETE FROM offers;
UPDATE products SET active=0, category_id=NULL, featured=0, best_seller=0, updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now');

INSERT INTO settings(key,value) VALUES
('store_name_ar','الفنار'),
('store_name_en','AL FANAR DISTRIBUTION'),
('store_description','الفنار شركة توزيع وتوريد منتجات شيبسي، وتوفر للتجار وأصحاب المحال طريقة واضحة وسهلة لعرض احتياجاتهم وإرسال طلبات التوريد.'),
('about_title','عن شركة الفنار'),
('about_text','الفنار شركة متخصصة في توزيع وتوريد منتجات شيبسي. نعمل على تسهيل طلبات التجار وأصحاب المحال من خلال كتالوج واضح، وتنظيم الكميات، ومتابعة الطلبات حتى تأكيد تفاصيل التوريد.'),
('delivery_note','يتم مراجعة الطلب والتواصل لتأكيد الكميات وموعد التوريد قبل التنفيذ.'),
('why_title','لماذا تتعامل مع الفنار؟'),
('why_items','[{"title":"طلب منظم","desc":"اختر المنتجات والكميات المطلوبة من كتالوج واضح."},{"title":"متابعة مباشرة","desc":"تواصل مع فريق المبيعات لمراجعة تفاصيل طلب التوريد."},{"title":"خدمة للتجار","desc":"تجربة مصممة لتسهيل احتياجات المحال ونقاط البيع."},{"title":"وضوح في التفاصيل","desc":"راجع الكميات والأسعار قبل تأكيد الطلب."}]'),
('trust_items','[{"title":"توزيع وتوريد"},{"title":"خدمة للتجار"},{"title":"طلب سهل"},{"title":"متابعة مباشرة"}]'),
('promo_title','خدمات الفنار'),
('footer_note','الفنار — شركة توزيع شيبسي. تخضع الطلبات لمراجعة فريق المبيعات وتأكيد تفاصيل التوريد.')
ON CONFLICT(key) DO UPDATE SET value=excluded.value;

UPDATE settings SET value='0' WHERE key IN ('show_categories','show_promos','show_offers');
