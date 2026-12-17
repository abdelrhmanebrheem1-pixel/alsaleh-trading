-- Default configuration only. No fake products, orders, or statistics.
INSERT INTO units (name, sort_order) VALUES
  ('قطعة',1),('كرتونة',2),('عبوة',3),('صندوق',4),('كيلو',5),('لتر',6),('جملة',7);

INSERT INTO payment_methods (code, name, instructions, sort_order, active) VALUES
  ('cod','الدفع عند الاستلام','ادفع نقداً للمندوب عند استلام الطلب.',1,1),
  ('instapay','إنستا باي','',2,0),
  ('wallet','محفظة إلكترونية','',3,0);

INSERT INTO settings (key, value) VALUES
  ('store_name_ar','الصالح للتجارة'),
  ('store_name_en','ALSALEH TRADING'),
  ('store_description','نورّد المنتجات بنظام الجملة بأسعار واضحة وكميات مضمونة ومواعيد توصيل ملتزم بها.'),
  ('about_title','الصالح للتجارة'),
  ('about_text','نورّد منتجاتنا لعملائنا بنظام الجملة، بأسعار واضحة وكميات مضمونة ومواعيد توصيل ملتزم بها.'),
  ('delivery_note','يتم تأكيد موعد التوصيل هاتفياً بعد مراجعة الطلب.'),
  ('phone',''),('whatsapp',''),('address',''),('opening_hours',''),
  ('facebook',''),('instagram',''),('tiktok',''),('youtube',''),
  ('logo_url',''),('logo_alt_url',''),('favicon_url',''),
  ('delivery_fee','0'),('free_delivery_threshold','0'),('min_order','0'),
  ('currency','ج.م'),
  ('why_title','لماذا تتعامل مع الصالح للتجارة'),
  ('why_items','[{"title":"أسعار جملة واضحة","desc":"أسعار معلنة على كل منتج دون مفاجآت عند الفاتورة."},{"title":"توفر مستمر","desc":"متابعة المخزون يومياً حتى لا ينقطع التشغيل عندك."},{"title":"توصيل ملتزم","desc":"تجهيز الطلبات وتوصيلها في المواعيد المتفق عليها."},{"title":"فواتير ومتابعة","desc":"فاتورة لكل طلب، ومتابعة لحالة الطلب برقمه ورقم هاتفك."}]'),
  ('trust_items','[{"title":"شريكك في النجاح"},{"title":"توصيل سريع"},{"title":"أفضل الأسعار"},{"title":"جودة مضمونة"}]'),
  ('promo_title','أقسامنا'),
  ('footer_note','جميع الأسعار بنظام الجملة وقابلة للتحديث. الطلب يخضع للمراجعة والتأكيد من فريق المبيعات.'),
  ('show_categories','1'),('show_latest','1'),('show_featured','1'),('show_offers','1'),
  ('show_best','1'),('show_promos','1'),('show_why','1'),('show_about','1');
