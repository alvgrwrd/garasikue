# Garasikue — Katalog Produk & Sistem Pemesanan Pre-Order

Website katalog produk lengkap dengan keranjang, autentikasi pembeli, checkout tersimpan ke database PostgreSQL, konfirmasi via WhatsApp, riwayat pesanan, dan panel admin berbasis role untuk **Garasikue** (kue Lebaran, jajanan pasar, catering, & hampers).

## Tech Stack
- **Next.js 16 (App Router)** + TypeScript + Tailwind CSS v4
- **Supabase** (PostgreSQL + RLS + Supabase Auth + Supabase Storage)
- **Deploy-ready** untuk Vercel

---

## Fitur Utama

### Pembeli
1. **Katalog publik** (`/`): grid responsif mobile-first, pencarian, filter kategori, dan filter khusus pre-order.
2. **Detail produk** (`/produk/[slug]`): galeri foto, deskripsi, harga Rupiah (`Rp 25.000`), satuan, stok, minimal pemesanan, dan sticky action bar di HP.
3. **Keranjang** (`/keranjang`): tersimpan di `localStorage` sehingga tetap utuh setelah login / redirect Google OAuth, lengkap dengan validasi minimal pemesanan (mis. catering min. 20 porsi) dan batas stok.
4. **Autentikasi** (`/masuk`, `/daftar`, `/lupa-password`, `/reset-password`): Email + password, Login dengan Google (Supabase Auth), serta reset kata sandi.
5. **Checkout** (`/checkout`, wajib login): auto-fill nama, nomor WhatsApp, dan alamat dari profil; pilihan **Diantar** atau **Ambil sendiri**; tanggal pengambilan/pengiriman (tidak boleh tanggal yang sudah lewat); validasi nomor HP Indonesia.
6. **Konfirmasi Pesanan** (`/pesanan/konfirmasi`): nomor pesanan unik (`GK-YYYYMMDD-XXXXX`), rincian item, dan tombol **Konfirmasi via WhatsApp** otomatis ke nomor WhatsApp resmi Garasikue.
7. **Pesanan Saya** (`/pesanan`): riwayat pesanan pembeli dan status terbarunya.

### Admin (`/admin`, wajib login + role `admin`)
- Akses ditentukan oleh kolom `role = 'admin'` di tabel `profiles` (bukan email hardcoded). Pembeli biasa otomatis ditolak dan dikembalikan ke beranda.
- **Ringkasan** (`/admin`): metrik pesanan menunggu konfirmasi, total omzet, jumlah produk, dan pesanan terbaru.
- **Kelola Produk** (`/admin/produk`): CRUD lengkap (nama, slug, kategori, deskripsi, harga, stok opsional, satuan, minimal order, status & catatan pre-order, upload foto utama & galeri ke bucket Supabase Storage `product-images`).
- **Kelola Pesanan** (`/admin/pesanan`): filter status (`baru`, `diproses`, `dikirim`, `selesai`, `dibatalkan`) dan **filter tanggal pengambilan/pengiriman**, detail lengkap pesanan, ubah status, dan tombol chat WhatsApp langsung ke pembeli.
- **Aturan Stok**: produk **ready stock** (`is_preorder = false` & `stock` diisi) otomatis berkurang secara atomik saat pesanan masuk menggunakan row lock `FOR UPDATE`. Produk **pre-order / catering** (`is_preorder = true`) tidak dibatasi stok.
- **Kelola Kategori** (`/admin/kategori`): tambah dan hapus kategori katalog.

---

## Panduan Setup & Menjalankan Lokal

### 1. Instal dependensi
```bash
npm install
```

### 2. Siapkan proyek Supabase
1. Buat proyek baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, lalu jalankan isi file [`supabase/schema.sql`](supabase/schema.sql).
   - Ini membuat tabel `profiles`, `categories`, `products`, `orders`, `order_items`, kebijakan **RLS**, trigger auto-profile, fungsi transaksional `create_order_from_cart`, dan storage bucket **`product-images`**.
3. (Opsional) Jalankan [`supabase/seed.sql`](supabase/seed.sql) untuk mengisi contoh kategori dan 8 produk Garasikue.

### 3. Aktifkan Autentikasi Google (Opsional, disarankan)
1. Di Supabase Dashboard → **Authentication → Providers → Google**, aktifkan provider dan masukkan Client ID & Secret dari Google Cloud Console.
2. Di Supabase Dashboard → **Authentication → URL Configuration**, tambahkan Redirect URL:
   - Lokal: `http://localhost:3000/auth/callback`
   - Produksi: `https://DOMAIN-VERCEL-ANDA/auth/callback`

### 4. Konfigurasi `.env.local` (atau `.env`)
Salin `.env.example` menjadi `.env.local` (direkomendasikan karena tidak ikut ter-commit) atau `.env`, lalu isi nilainya:
```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
NEXT_PUBLIC_WHATSAPP_NUMBER=6281234567890
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```
> Ganti `NEXT_PUBLIC_WHATSAPP_NUMBER` dengan nomor WhatsApp resmi Garasikue (format internasional `628...` tanpa `+`).

### 5. Jadikan akun Anda sebagai Admin
1. Daftar / masuk dulu melalui `/daftar` atau `/masuk`.
2. Di Supabase SQL Editor, jalankan:
```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'EMAIL_ADMIN_ANDA');
```
3. Setelah itu masuk ke `/admin/login`.

### 6. Jalankan server pengembangan
```bash
npm run dev
```

---

## Deploy ke Vercel
1. Push repository ini ke GitHub.
2. Impor proyek ke Vercel.
3. Tambahkan environment variables yang sama seperti `.env.local` (`NEXT_PUBLIC_SITE_URL` diisi URL produksi Vercel Anda).
4. Tambahkan URL produksi tersebut ke **Redirect URLs** di Supabase Authentication.
5. Klik **Deploy**.
