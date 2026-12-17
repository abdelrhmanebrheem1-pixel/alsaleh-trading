-- Optional local-only starter content. Run only against a disposable local database.
INSERT OR IGNORE INTO categories (name, description, sort_order, active) VALUES
('مستلزمات المطاعم','مستلزمات ومعدات المطاعم والفنادق',1,1),
('منتجات غذائية','منتجات غذائية وتوريدات بالجملة',2,1),
('عبوات وتغليف','حلول التعبئة والتغليف',3,1);
