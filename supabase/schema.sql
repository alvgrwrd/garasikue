-- ============================================================================
-- GARASIKUE - Skema Database Supabase (PostgreSQL + RLS + Storage + RPC)
-- Jalankan seluruh file ini di Supabase Dashboard -> SQL Editor
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. FUNGSI HELPER TIMESTAMP
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. TABEL PROFILES (role: 'customer' | 'admin', dibuat otomatis via trigger)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  address text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Helper SECURITY DEFINER untuk cek role admin tanpa rekursi RLS
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Mencegah user biasa mengubah kolom role miliknya sendiri
create or replace function public.prevent_role_self_elevation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if current_setting('role', true) = 'authenticated' and not public.is_admin() then
      raise exception 'Tidak diizinkan mengubah role akun.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists guard_profile_role on public.profiles;
create trigger guard_profile_role
  before update on public.profiles
  for each row execute function public.prevent_role_self_elevation();

-- Trigger otomatis membuat row profiles saat user baru mendaftar (Email/Google)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 3. TABEL CATEGORIES
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

-- ----------------------------------------------------------------------------
-- 4. TABEL PRODUCTS
-- stock nullable: produk pre-order/catering tidak dibatasi stok.
-- Produk ready stock (is_preorder = false & stock not null) berkurang otomatis.
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  category text,
  name text not null,
  slug text not null unique,
  description text,
  price integer not null check (price >= 0),
  stock integer check (stock is null or stock >= 0),
  unit text not null default 'toples',
  min_order integer not null default 1 check (min_order >= 1),
  is_preorder boolean not null default false,
  preorder_note text,
  image_url text,
  gallery_urls text[] not null default '{}',
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_products_category_id on public.products(category_id);
create index if not exists idx_products_is_active on public.products(is_active);
create index if not exists idx_products_slug on public.products(slug);

drop trigger if exists set_products_updated_at on public.products;
create trigger set_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. TABEL ORDERS & ORDER_ITEMS
-- Status: baru | diproses | dikirim | selesai | dibatalkan
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references auth.users(id) on delete restrict,
  customer_name text not null,
  phone text not null,
  address text,
  notes text,
  fulfillment_type text not null check (fulfillment_type in ('pickup', 'delivery')),
  fulfillment_date date not null,
  total integer not null check (total >= 0),
  status text not null default 'baru' check (
    status in ('baru', 'diproses', 'dikirim', 'selesai', 'dibatalkan')
  ),
  admin_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_orders_user_id on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_fulfillment_date on public.orders(fulfillment_date);
create index if not exists idx_orders_created_at on public.orders(created_at desc);

drop trigger if exists set_orders_updated_at on public.orders;
create trigger set_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_unit text not null default 'pcs',
  price_at_purchase integer not null check (price_at_purchase >= 0),
  quantity integer not null check (quantity >= 1),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_order_items_order_id on public.order_items(order_id);

-- ----------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- PROFILES
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'customer');

-- CATEGORIES
drop policy if exists "Categories are viewable by everyone" on public.categories;
create policy "Categories are viewable by everyone"
  on public.categories for select
  using (true);

drop policy if exists "Admins can insert categories" on public.categories;
create policy "Admins can insert categories"
  on public.categories for insert
  with check (public.is_admin());

drop policy if exists "Admins can update categories" on public.categories;
create policy "Admins can update categories"
  on public.categories for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete categories" on public.categories;
create policy "Admins can delete categories"
  on public.categories for delete
  using (public.is_admin());

-- PRODUCTS (Semua orang boleh SELECT produk aktif; admin kelola semua produk)
drop policy if exists "Active products are viewable by everyone" on public.products;
create policy "Active products are viewable by everyone"
  on public.products for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
  on public.products for insert
  with check (public.is_admin());

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products for delete
  using (public.is_admin());

-- ORDERS (User login boleh INSERT miliknya & SELECT miliknya; Admin baca/ubah semua)
drop policy if exists "Users can view own orders" on public.orders;
create policy "Users can view own orders"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users can insert own orders" on public.orders;
create policy "Users can insert own orders"
  on public.orders for insert
  with check (auth.uid() = user_id and status = 'baru');

drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete orders" on public.orders;
create policy "Admins can delete orders"
  on public.orders for delete
  using (public.is_admin());

-- ORDER ITEMS
drop policy if exists "Users can view own order items" on public.order_items;
create policy "Users can view own order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "Users can insert own order items" on public.order_items;
create policy "Users can insert own order items"
  on public.order_items for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and o.user_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- 7. FUNGSI ATOMIK: CREATE ORDER FROM CART (Transaction + Row Lock FOR UPDATE)
-- - Mengambil harga asli dari DB (tidak mempercayai input klien)
-- - Memvalidasi min_order dan tanggal tidak lewat
-- - Ready stock (is_preorder = false & stock not null): cek & kurangi stok atomik
--   sehingga stok tidak mungkin minus walau ada pesanan bersamaan
-- - Produk pre-order/catering (is_preorder = true): tidak dibatasi stok
-- ----------------------------------------------------------------------------
create or replace function public.create_order_from_cart(
  p_customer_name text,
  p_phone text,
  p_fulfillment_type text,
  p_address text,
  p_fulfillment_date date,
  p_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_item jsonb;
  v_product record;
  v_product_id uuid;
  v_quantity integer;
  v_line_subtotal integer;
  v_total integer := 0;
  v_order_id uuid;
  v_order_number text;
  v_today_str text := to_char(timezone('Asia/Jakarta', now()), 'YYYYMMDD');
  v_suffix text;
  v_clean_name text := trim(coalesce(p_customer_name, ''));
  v_clean_phone text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  v_clean_address text := trim(coalesce(p_address, ''));
  v_clean_notes text := nullif(trim(coalesce(p_notes, '')), '');
  v_result_items jsonb := '[]'::jsonb;
begin
  if v_user_id is null then
    raise exception 'Silakan login terlebih dahulu untuk membuat pesanan.';
  end if;

  if length(v_clean_name) < 2 then
    raise exception 'Nama pemesan wajib diisi.';
  end if;

  -- Normalisasi nomor WhatsApp Indonesia ke format 628...
  if v_clean_phone like '0%' then
    v_clean_phone := '62' || substring(v_clean_phone from 2);
  end if;

  if v_clean_phone !~ '^628[0-9]{7,12}$' then
    raise exception 'Nomor WhatsApp Indonesia tidak valid (contoh: 081234567890).';
  end if;

  if p_fulfillment_type not in ('pickup', 'delivery') then
    raise exception 'Tipe pengambilan atau pengiriman tidak valid.';
  end if;

  if p_fulfillment_type = 'delivery' and length(v_clean_address) < 10 then
    raise exception 'Alamat lengkap pengiriman wajib diisi.';
  end if;

  if p_fulfillment_date is null or p_fulfillment_date < (timezone('Asia/Jakarta', now()))::date then
    raise exception 'Tanggal pengambilan/pengiriman tidak boleh tanggal yang sudah lewat.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Keranjang belanja masih kosong.';
  end if;

  -- Generate nomor pesanan unik GK-YYYYMMDD-XXXXX
  loop
    v_suffix := upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 5));
    v_order_number := 'GK-' || v_today_str || '-' || v_suffix;
    exit when not exists (select 1 from public.orders where order_number = v_order_number);
  end loop;

  insert into public.orders (
    order_number,
    user_id,
    customer_name,
    phone,
    address,
    notes,
    fulfillment_type,
    fulfillment_date,
    total,
    status
  ) values (
    v_order_number,
    v_user_id,
    v_clean_name,
    v_clean_phone,
    case when p_fulfillment_type = 'delivery' then v_clean_address else null end,
    v_clean_notes,
    p_fulfillment_type,
    p_fulfillment_date,
    0,
    'baru'
  ) returning id into v_order_id;

  -- Validasi & kunci baris produk (FOR UPDATE mencegah race condition stok minus)
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    begin
      v_product_id := (v_item ->> 'product_id')::uuid;
    exception when others then
      raise exception 'Produk tidak valid di keranjang.';
    end;

    v_quantity := coalesce((v_item ->> 'quantity')::integer, 0);

    select * into v_product
    from public.products
    where id = v_product_id
    for update;

    if not found or not v_product.is_active then
      raise exception 'Salah satu produk sudah tidak tersedia.';
    end if;

    if v_quantity < v_product.min_order then
      raise exception 'Minimal pemesanan untuk % adalah % %.',
        v_product.name, v_product.min_order, v_product.unit;
    end if;

    -- Produk ready stock (bukan pre-order & stock != null) otomatis dicek dan dikurangi
    if not v_product.is_preorder and v_product.stock is not null then
      if v_product.stock < v_quantity then
        raise exception 'Stok % tidak mencukupi (tersisa % %).',
          v_product.name, v_product.stock, v_product.unit;
      end if;

      update public.products
      set stock = stock - v_quantity
      where id = v_product.id
        and stock >= v_quantity;

      if not found then
        raise exception 'Stok % baru saja habis atau tidak mencukupi.', v_product.name;
      end if;
    end if;

    v_line_subtotal := v_product.price * v_quantity;
    v_total := v_total + v_line_subtotal;

    insert into public.order_items (
      order_id,
      product_id,
      product_name,
      product_unit,
      price_at_purchase,
      quantity
    ) values (
      v_order_id,
      v_product.id,
      v_product.name,
      v_product.unit,
      v_product.price,
      v_quantity
    );

    v_result_items := v_result_items || jsonb_build_object(
      'product_name', v_product.name,
      'product_unit', v_product.unit,
      'price_at_purchase', v_product.price,
      'quantity', v_quantity,
      'subtotal', v_line_subtotal
    );
  end loop;

  update public.orders
  set total = v_total
  where id = v_order_id;

  -- Simpan data nama, nomor WA, dan alamat ke profil untuk auto-fill berikutnya
  -- (role tidak pernah berubah saat on conflict update)
  insert into public.profiles (id, full_name, phone, address, role)
  values (
    v_user_id,
    v_clean_name,
    v_clean_phone,
    case when v_clean_address <> '' then v_clean_address else null end,
    'customer'
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    phone = excluded.phone,
    address = coalesce(excluded.address, public.profiles.address),
    updated_at = timezone('utc', now());

  return jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'total', v_total,
    'customer_name', v_clean_name,
    'phone', v_clean_phone,
    'fulfillment_type', p_fulfillment_type,
    'address', case when p_fulfillment_type = 'delivery' then v_clean_address else null end,
    'fulfillment_date', p_fulfillment_date,
    'notes', v_clean_notes,
    'status', 'baru',
    'items', v_result_items
  );
end;
$$;

grant execute on function public.create_order_from_cart(text, text, text, text, date, text, jsonb) to authenticated;

-- ----------------------------------------------------------------------------
-- 8. SUPABASE STORAGE BUCKET (Foto Produk)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
on conflict (id) do nothing;

drop policy if exists "Product images are publicly readable" on storage.objects;
create policy "Product images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());

-- ============================================================================
-- CARA MEMBUAT AKUN ADMIN PERTAMA:
-- 1. Daftar akun terlebih dahulu di aplikasi (/daftar) atau lewat Google Login
-- 2. Jalankan perintah berikut di SQL Editor:
--    update public.profiles
--    set role = 'admin'
--    where id = (select id from auth.users where email = 'admin@garasikue.id');
-- ============================================================================
