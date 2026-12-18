-- ============================================================================
-- GARASIKUE - Seed Data Contoh (4 Kategori & 8 Produk Campuran)
-- Jalankan setelah schema.sql di Supabase SQL Editor
-- ============================================================================

insert into public.categories (name, slug, description, sort_order) values
  ('Kue Lebaran', 'kue-lebaran', 'Kue kering klasik buatan rumah dengan mentega pilihan untuk hari raya & bingkisan.', 1),
  ('Jajanan Pasar', 'jajanan-pasar', 'Aneka kue tradisional basah & gurih segar dibuat pagi hari.', 2),
  ('Catering', 'catering', 'Paket nasi box, liwet, dan snack box untuk rapat, arisan, & syukuran.', 3),
  ('Hampers & Bolu', 'hampers-bolu', 'Paket hantaran istimewa & bolu lapis legit premium.', 4)
on conflict (slug) do nothing;

insert into public.products (
  category_id, category, name, slug, description, price, stock, unit, min_order,
  is_preorder, preorder_note, image_url, gallery_urls, is_active, is_featured
)
values
  (
    (select id from public.categories where slug = 'kue-lebaran'),
    'Kue Lebaran',
    'Nastar Wisman Premium',
    'nastar-wisman-premium',
    'Nastar lumer dengan adonan full butter Wisman dan isian selai nanas madu buatan sendiri yang dimasak perlahan hingga legit dan harum cengkeh. Dikemas rapi dalam toples segel 500 gram, tahan hingga 4 minggu di suhu ruang.',
    115000,
    null,
    'toples',
    1,
    true,
    'Pre-order H-3 sebelum pengiriman',
    '/images/products/nastar.svg',
    array['/images/products/nastar.svg', '/images/products/hampers.svg'],
    true,
    true
  ),
  (
    (select id from public.categories where slug = 'kue-lebaran'),
    'Kue Lebaran',
    'Kastengel Keju Edam',
    'kastengel-keju-edam',
    'Kue kering gurih renyah berbahan keju Edam tua dan taburan keju cheddar panggang melimpah di atasnya. Aroma keju yang kaya sangat pas sebagai teman minum teh hangat maupun jamuan Lebaran.',
    125000,
    14,
    'toples',
    1,
    false,
    null,
    '/images/products/kastengel.svg',
    array['/images/products/kastengel.svg', '/images/products/hampers.svg'],
    true,
    true
  ),
  (
    (select id from public.categories where slug = 'kue-lebaran'),
    'Kue Lebaran',
    'Putri Salju Mete Lumer',
    'putri-salju-mete-lumer',
    'Bentuk bulan sabit cantik dengan paduan kacang mete panggang cincang halus dan baluran gula halus dingin yang lembut di mulut. Tanpa pengawet dan siap kirim selama stok tersedia.',
    95000,
    25,
    'toples',
    1,
    false,
    null,
    '/images/products/putri-salju.svg',
    array['/images/products/putri-salju.svg'],
    true,
    true
  ),
  (
    (select id from public.categories where slug = 'jajanan-pasar'),
    'Jajanan Pasar',
    'Snack Box Jajanan Pasar',
    'snack-box-jajanan-pasar',
    'Paket 4 macam jajanan pasar pilihan dalam satu box kraft ramah lingkungan: lemper ayam bakar, risoles mayo gurih, kue lapis pandan, dan klepon kelapa. Cocok untuk rapat kantor, pengajian, atau acara keluarga.',
    22000,
    null,
    'box',
    15,
    true,
    'Pesan minimal H-2 untuk dibuat segar subuh',
    '/images/products/jajanan-pasar.svg',
    array['/images/products/jajanan-pasar.svg'],
    true,
    true
  ),
  (
    (select id from public.categories where slug = 'jajanan-pasar'),
    'Jajanan Pasar',
    'Tampah Jajanan Pasar (Isi 40)',
    'tampah-jajanan-pasar-40',
    'Susunan 40 pcs kue basah tradisional aneka warna di atas tampah bambu berlapis daun pisang segar lengkap dengan hiasan pita. Praktis langsung sajikan untuk arisan, lamaran, atau selamatan.',
    185000,
    null,
    'tampah',
    1,
    true,
    'Pre-order H-2 sebelum acara',
    '/images/products/tampah.svg',
    array['/images/products/tampah.svg', '/images/products/jajanan-pasar.svg'],
    true,
    false
  ),
  (
    (select id from public.categories where slug = 'catering'),
    'Catering',
    'Nasi Liwet Sunda Box Catering',
    'nasi-liwet-sunda-box',
    'Nasi liwet gurih santan teri dan daun salam lengkap dengan ayam goreng lengkuas, telur balado, orek tempe kering, perkedel kentang, lalapan segar, dan sambal terasi dadak.',
    35000,
    null,
    'porsi',
    20,
    true,
    'Pre-order H-3, minimal 20 porsi',
    '/images/products/catering.svg',
    array['/images/products/catering.svg'],
    true,
    true
  ),
  (
    (select id from public.categories where slug = 'hampers-bolu'),
    'Hampers & Bolu',
    'Lapis Legit Spikoe Kuno',
    'lapis-legit-spikoe-kuno',
    'Lapis legit klasik ukuran 20x20 cm dengan 24 lapis lembut beraroma rempah spekuk hangat dan kuning telur kampung. Disajikan dalam box pita elegan yang siap dikirim sebagai buah tangan.',
    265000,
    8,
    'loyang',
    1,
    false,
    null,
    '/images/products/lapis-legit.svg',
    array['/images/products/lapis-legit.svg'],
    true,
    true
  ),
  (
    (select id from public.categories where slug = 'hampers-bolu'),
    'Hampers & Bolu',
    'Hampers Lebaran Keluarga',
    'hampers-lebaran-keluarga',
    'Bingkisan keranjang rotan pita terracotta berisi 3 toples kue kering favorit (Nastar Wisman, Kastengel Edam, Putri Salju Mete) lengkap dengan kartu ucapan personal yang dapat ditulis sesuai permintaan.',
    345000,
    null,
    'paket',
    1,
    true,
    'Pre-order batch pengiriman Lebaran',
    '/images/products/hampers.svg',
    array['/images/products/hampers.svg', '/images/products/nastar.svg', '/images/products/kastengel.svg'],
    true,
    true
  )
on conflict (slug) do nothing;
