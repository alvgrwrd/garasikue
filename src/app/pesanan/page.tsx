import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ClipboardList,
  MessageCircle,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react';
import { getAuthSession } from '@/lib/auth';
import { getUserOrders } from '@/lib/queries';
import {
  formatRupiah,
  formatTanggalIndonesia,
  formatWaktuPesanan,
  ORDER_STATUS_META,
} from '@/lib/format';
import { buildOrderWhatsAppUrl } from '@/lib/whatsapp';

export const metadata: Metadata = {
  title: 'Pesanan Saya | Garasikue',
};

export default async function MyOrdersPage() {
  const { user, isConfigured } = await getAuthSession();

  if (isConfigured && !user) {
    redirect('/masuk?next=/pesanan');
  }

  if (!isConfigured) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FDF3E3] text-[#9A5A13]">
          <ClipboardList className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-serif text-3xl font-semibold text-[#2B1D14]">
          Riwayat Pesanan Belum Aktif
        </h1>
        <p className="mt-2 text-sm text-[#6B584B]">
          Hubungkan Supabase di file <code>.env.local</code> dan jalankan{' '}
          <code>supabase/schema.sql</code> agar pesanan pembeli tersimpan dan tampil di halaman ini.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-[#7C3F23] px-6 text-sm font-semibold text-white"
        >
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const orders = await getUserOrders(user!.id);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A6329]">
          Akun Pembeli
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2B1D14]">
          Pesanan Saya
        </h1>
        <p className="mt-1 text-sm text-[#6B584B]">
          Pantau status terbaru pesanan dan kirim konfirmasi via WhatsApp kapan saja.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-[#DCCBB6] bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F4E9DA] text-[#7C3F23]">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-serif text-xl font-semibold text-[#2B1D14]">
            Belum ada pesanan
          </h2>
          <p className="mt-1 text-sm text-[#7B6656]">
            Pesanan yang Anda buat akan muncul lengkap di sini.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex h-11 items-center rounded-full bg-[#7C3F23] px-6 text-sm font-semibold text-white hover:bg-[#5E2E18]"
          >
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-3xl border border-[#EAE0D2] bg-white shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1E8DC] bg-[#FFFBF5] px-5 py-3.5">
                  <div>
                    <p className="font-mono text-sm font-bold text-[#7C3F23]">
                      {order.order_number}
                    </p>
                    <p className="text-xs text-[#7B6656]">
                      Dipesan {formatWaktuPesanan(order.created_at)}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${meta.className}`}
                  >
                    {meta.label}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#5C4A3D]">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      {order.fulfillment_type === 'pickup' ? (
                        <>
                          <Store className="h-3.5 w-3.5 text-[#7C3F23]" /> Ambil sendiri
                        </>
                      ) : (
                        <>
                          <Truck className="h-3.5 w-3.5 text-[#7C3F23]" /> Diantar
                        </>
                      )}
                    </span>
                    <span>
                      Jadwal: <strong>{formatTanggalIndonesia(order.fulfillment_date)}</strong>
                    </span>
                  </div>

                  <ul className="mt-4 divide-y divide-[#F4ECE1] text-sm">
                    {(order.order_items ?? []).map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-2 py-2">
                        <span className="text-[#2B1D14]">
                          {item.product_name}{' '}
                          <span className="text-xs text-[#7B6656]">
                            × {item.quantity} {item.product_unit}
                          </span>
                        </span>
                        <span className="shrink-0 font-medium text-[#3C2B20]">
                          {formatRupiah(item.price_at_purchase * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex flex-col gap-3 border-t border-[#EFE6DA] pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs text-[#7B6656]">Total Produk</p>
                      <p className="text-lg font-bold text-[#7C3F23]">
                        {formatRupiah(order.total)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/pesanan/konfirmasi?nomor=${encodeURIComponent(order.order_number)}`}
                        className="inline-flex h-10 items-center justify-center rounded-full border border-[#D8C9B5] bg-white px-4 text-xs font-semibold text-[#2B1D14] hover:border-[#7C3F23]"
                      >
                        Detail Pesanan
                      </Link>
                      <a
                        href={buildOrderWhatsAppUrl(order)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#256D43] px-4 text-xs font-semibold text-white hover:bg-[#1C5734]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Konfirmasi WA
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
