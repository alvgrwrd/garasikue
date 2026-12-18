'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Loader2,
  MapPin,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react';
import { useCart } from '@/components/cart/CartContext';
import {
  displayWhatsApp,
  formatRupiah,
  getTodayJakartaISO,
  normalizeIndonesianWhatsApp,
} from '@/lib/format';
import { createClient } from '@/lib/supabase/client';
import type { DeliveryMethod, Profile } from '@/lib/types';

interface CheckoutClientProps {
  profile: Profile | null;
  userEmail: string | null;
  isConfigured: boolean;
}

export function CheckoutClient({
  profile,
  userEmail,
  isConfigured,
}: CheckoutClientProps) {
  const router = useRouter();
  const { items, hydrated, subtotal, clearCart } = useCart();

  const todayISO = getTodayJakartaISO();

  const [customerName, setCustomerName] = useState(profile?.full_name ?? '');
  const [customerWhatsapp, setCustomerWhatsapp] = useState(
    displayWhatsApp(profile?.whatsapp)
  );
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState(profile?.address ?? '');
  const [scheduledDate, setScheduledDate] = useState(todayISO);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="h-9 w-56 animate-pulse rounded-xl bg-[#EFE6D9]" />
        <div className="mt-6 h-80 animate-pulse rounded-3xl bg-[#EFE6D9]" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F4E9DA] text-[#7C3F23]">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-serif text-3xl font-semibold text-[#2B1D14]">
          Keranjang kosong
        </h1>
        <p className="mt-2 text-sm text-[#6B584B]">
          Tambahkan produk dari katalog terlebih dahulu sebelum melanjutkan checkout.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-[#7C3F23] px-6 text-sm font-semibold text-white hover:bg-[#5E2E18]"
        >
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isConfigured) {
      setError(
        'Supabase belum dikonfigurasi. Lengkapi .env.local dan jalankan supabase/schema.sql untuk menyimpan pesanan ke database.'
      );
      return;
    }

    const cleanName = customerName.trim();
    if (cleanName.length < 2) {
      setError('Nama lengkap wajib diisi minimal 2 karakter.');
      return;
    }

    const normalizedWa = normalizeIndonesianWhatsApp(customerWhatsapp);
    if (!normalizedWa) {
      setError(
        'Nomor WhatsApp Indonesia tidak valid. Gunakan format 08xxxxxxxxxx (contoh: 081234567890).'
      );
      return;
    }

    const cleanAddress = deliveryAddress.trim();
    if (deliveryMethod === 'delivery' && cleanAddress.length < 10) {
      setError('Alamat lengkap pengiriman wajib diisi (sertakan jalan, nomor, kelurahan/kecamatan).');
      return;
    }

    if (!scheduledDate || scheduledDate < todayISO) {
      setError('Tanggal pengambilan/pengiriman tidak boleh tanggal yang sudah lewat.');
      return;
    }

    // Cek validasi minimal pemesanan lokal sebelum kirim ke server
    for (const item of items) {
      if (item.quantity < item.minOrder) {
        setError(
          `Minimal pemesanan ${item.name} adalah ${item.minOrder} ${item.unit}. Perbaiki jumlah di keranjang.`
        );
        return;
      }
    }

    const supabase = createClient();
    if (!supabase) {
      setError('Koneksi database tidak tersedia.');
      return;
    }

    setSubmitting(true);
    try {
      const payloadItems = items.map((i) => ({
        product_id: i.productId,
        quantity: i.quantity,
      }));

      const { data, error: rpcError } = await supabase.rpc('create_order_from_cart', {
        p_customer_name: cleanName,
        p_customer_whatsapp: normalizedWa,
        p_delivery_method: deliveryMethod,
        p_delivery_address: deliveryMethod === 'delivery' ? cleanAddress : null,
        p_scheduled_date: scheduledDate,
        p_notes: notes.trim() || null,
        p_items: payloadItems,
      });

      if (rpcError) {
        throw new Error(rpcError.message);
      }

      const orderNumber = (data as { order_number?: string } | null)?.order_number;
      if (!orderNumber) {
        throw new Error('Pesanan tersimpan, namun nomor pesanan tidak ditemukan.');
      }

      clearCart();
      router.push(`/pesanan/konfirmasi?nomor=${encodeURIComponent(orderNumber)}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan pesanan. Silakan coba kembali.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
      <Link
        href="/keranjang"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B584B] hover:text-[#7C3F23]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Keranjang
      </Link>

      <h1 className="mt-4 font-serif text-3xl font-semibold text-[#2B1D14]">
        Checkout Pesanan
      </h1>
      <p className="mt-1 text-sm text-[#6B584B]">
        {userEmail ? (
          <>
            Memesan dengan akun <strong className="text-[#2B1D14]">{userEmail}</strong>.
          </>
        ) : (
          'Lengkapi data penerima di bawah ini.'
        )}{' '}
        Ongkos kirim akan dikonfirmasi lewat WhatsApp.
      </p>

      {error && (
        <div
          className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#F2C3BF] bg-[#FCECEB] px-4 py-3 text-sm text-[#9B2C24]"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Form Fields */}
        <div className="space-y-5 lg:col-span-7">
          {/* Data Pemesan */}
          <section className="rounded-3xl border border-[#EAE0D2] bg-white p-5 shadow-xs sm:p-6">
            <h2 className="font-serif text-lg font-semibold text-[#2B1D14]">
              Data Pemesan
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="customerName"
                  className="mb-1.5 block text-sm font-medium text-[#3C2B20]"
                >
                  Nama Lengkap <span className="text-[#9B2C24]">*</span>
                </label>
                <input
                  id="customerName"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="h-11 w-full rounded-xl border border-[#DDD0BF] bg-[#FFFDF9] px-3.5 text-sm text-[#2B1D14] focus:border-[#7C3F23] focus:outline-none focus:ring-2 focus:ring-[#7C3F23]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="customerWhatsapp"
                  className="mb-1.5 block text-sm font-medium text-[#3C2B20]"
                >
                  Nomor WhatsApp <span className="text-[#9B2C24]">*</span>
                </label>
                <input
                  id="customerWhatsapp"
                  type="tel"
                  required
                  inputMode="tel"
                  value={customerWhatsapp}
                  onChange={(e) => setCustomerWhatsapp(e.target.value)}
                  placeholder="081234567890"
                  className="h-11 w-full rounded-xl border border-[#DDD0BF] bg-[#FFFDF9] px-3.5 text-sm text-[#2B1D14] focus:border-[#7C3F23] focus:outline-none focus:ring-2 focus:ring-[#7C3F23]/15"
                />
                <p className="mt-1 text-xs text-[#7B6656]">
                  Format nomor HP Indonesia (08xxx atau 628xxx).
                </p>
              </div>
            </div>
          </section>

          {/* Metode & Jadwal */}
          <section className="rounded-3xl border border-[#EAE0D2] bg-white p-5 shadow-xs sm:p-6">
            <h2 className="font-serif text-lg font-semibold text-[#2B1D14]">
              Pengambilan / Pengiriman
            </h2>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryMethod('delivery')}
                className={`flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition ${
                  deliveryMethod === 'delivery'
                    ? 'border-[#7C3F23] bg-[#FDF6EC] ring-1 ring-[#7C3F23]'
                    : 'border-[#E2D5C4] bg-white hover:border-[#C98A3E]'
                }`}
              >
                <Truck
                  className={`h-5 w-5 ${
                    deliveryMethod === 'delivery' ? 'text-[#7C3F23]' : 'text-[#8C7563]'
                  }`}
                />
                <div>
                  <p className="text-sm font-semibold text-[#2B1D14]">Diantar</p>
                  <p className="text-[11px] text-[#7B6656]">Ongkir dikonfirmasi WA</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMethod('pickup')}
                className={`flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition ${
                  deliveryMethod === 'pickup'
                    ? 'border-[#7C3F23] bg-[#FDF6EC] ring-1 ring-[#7C3F23]'
                    : 'border-[#E2D5C4] bg-white hover:border-[#C98A3E]'
                }`}
              >
                <Store
                  className={`h-5 w-5 ${
                    deliveryMethod === 'pickup' ? 'text-[#7C3F23]' : 'text-[#8C7563]'
                  }`}
                />
                <div>
                  <p className="text-sm font-semibold text-[#2B1D14]">Ambil Sendiri</p>
                  <p className="text-[11px] text-[#7B6656]">Ambil di dapur Garasikue</p>
                </div>
              </button>
            </div>

            {deliveryMethod === 'delivery' && (
              <div className="mt-4">
                <label
                  htmlFor="deliveryAddress"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-[#3C2B20]"
                >
                  <MapPin className="h-4 w-4 text-[#7C3F23]" />
                  Alamat Lengkap <span className="text-[#9B2C24]">*</span>
                </label>
                <textarea
                  id="deliveryAddress"
                  required
                  rows={3}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Nama jalan, nomor rumah, RT/RW, patokan, kelurahan, kecamatan, kota"
                  className="w-full rounded-xl border border-[#DDD0BF] bg-[#FFFDF9] p-3.5 text-sm text-[#2B1D14] focus:border-[#7C3F23] focus:outline-none focus:ring-2 focus:ring-[#7C3F23]/15"
                />
              </div>
            )}

            <div className="mt-4">
              <label
                htmlFor="scheduledDate"
                className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-[#3C2B20]"
              >
                <Calendar className="h-4 w-4 text-[#7C3F23]" />
                Tanggal {deliveryMethod === 'pickup' ? 'Pengambilan' : 'Pengiriman'}{' '}
                <span className="text-[#9B2C24]">*</span>
              </label>
              <input
                id="scheduledDate"
                type="date"
                required
                min={todayISO}
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#DDD0BF] bg-[#FFFDF9] px-3.5 text-sm text-[#2B1D14] focus:border-[#7C3F23] focus:outline-none focus:ring-2 focus:ring-[#7C3F23]/15"
              />
              <p className="mt-1 text-xs text-[#7B6656]">
                Untuk pesanan pre-order, pilih tanggal sesuai estimasi pengerjaan (H-2 / H-3).
              </p>
            </div>

            <div className="mt-4">
              <label
                htmlFor="notes"
                className="mb-1.5 block text-sm font-medium text-[#3C2B20]"
              >
                Catatan Pesanan <span className="text-xs font-normal text-[#8C7563]">(opsional)</span>
              </label>
              <textarea
                id="notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Kartu ucapan 'Selamat Idul Fitri', minta dikirim pagi jam 09.00"
                className="w-full rounded-xl border border-[#DDD0BF] bg-[#FFFDF9] p-3.5 text-sm text-[#2B1D14] focus:border-[#7C3F23] focus:outline-none focus:ring-2 focus:ring-[#7C3F23]/15"
              />
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-[#EAE0D2] bg-white p-5 shadow-xs sm:p-6">
            <h2 className="font-serif text-lg font-semibold text-[#2B1D14]">
              Ringkasan Pesanan
            </h2>

            <ul className="mt-4 divide-y divide-[#F1E8DC]">
              {items.map((item) => (
                <li key={item.productId} className="flex items-start justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-[#2B1D14]">{item.name}</p>
                    <p className="text-xs text-[#7B6656]">
                      {item.quantity} {item.unit} × {formatRupiah(item.price)}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-[#2B1D14]">
                    {formatRupiah(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-3 space-y-2 border-t border-[#EAE0D2] pt-4 text-sm">
              <div className="flex items-center justify-between text-[#5C4A3D]">
                <span>Ongkos Kirim</span>
                <span className="text-xs font-medium text-[#9A5A13]">
                  {deliveryMethod === 'pickup'
                    ? 'Rp 0 (Ambil sendiri)'
                    : 'Dikonfirmasi via WA'}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="font-semibold text-[#2B1D14]">Total Produk</span>
                <span className="text-xl font-bold text-[#7C3F23]">
                  {formatRupiah(subtotal)}
                </span>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-[#FDF3E3] px-4 py-3 text-xs leading-relaxed text-[#8A5010]">
              Harga &amp; ketersediaan stok akan divalidasi kembali oleh server saat pesanan
              dibuat. Ongkir tidak dihitung otomatis dan akan dikonfirmasi admin melalui WhatsApp.
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#7C3F23] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5E2E18] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyimpan Pesanan...
                </>
              ) : (
                'Buat Pesanan Sekarang'
              )}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
