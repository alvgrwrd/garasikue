import Link from 'next/link';
import {
  CheckCircle2,
  ClipboardList,
  MapPin,
  MessageCircle,
  Store,
  Truck,
} from 'lucide-react';
import {
  displayWhatsApp,
  formatRupiah,
  formatTanggalIndonesia,
  ORDER_STATUS_META,
} from '@/lib/format';
import { buildOrderWhatsAppUrl } from '@/lib/whatsapp';
import type { Order } from '@/lib/types';

interface OrderConfirmationCardProps {
  order: Order;
}

export function OrderConfirmationCard({ order }: OrderConfirmationCardProps) {
  const waUrl = buildOrderWhatsAppUrl(order);
  const statusMeta = ORDER_STATUS_META[order.status];

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl border border-[#EAE0D2] bg-white p-6 shadow-[0_12px_40px_rgba(68,42,20,0.06)] sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EBF5EE] text-[#266041]">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-semibold text-[#2B1D14] sm:text-3xl">
            Pesanan Berhasil Dicatat!
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6B584B]">
            Langkah terakhir: klik tombol di bawah untuk mengirim ringkasan pesanan ke
            WhatsApp Garasikue agar admin bisa mengonfirmasi jadwal &amp; ongkos kirim.
          </p>

          <div className="mt-5 inline-flex flex-col items-center rounded-2xl border border-[#E5D6C3] bg-[#FFF8EE] px-6 py-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8C6D56]">
              Nomor Pesanan
            </span>
            <span className="mt-0.5 font-mono text-xl font-bold tracking-wider text-[#7C3F23]">
              {order.order_number}
            </span>
          </div>

          <div className="mt-6">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#256D43] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1C5734] sm:w-auto sm:px-8"
            >
              <MessageCircle className="h-5 w-5" />
              Konfirmasi via WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-8 space-y-5 border-t border-[#EFE6DA] pt-6 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[#6B584B]">Status Saat Ini</span>
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.className}`}
            >
              {statusMeta.label}
            </span>
          </div>

          <div className="grid gap-4 rounded-2xl bg-[#FFF9F2] p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-[#8C7563]">Pemesan</p>
              <p className="mt-0.5 font-semibold text-[#2B1D14]">{order.customer_name}</p>
              <p className="text-xs text-[#6B584B]">{displayWhatsApp(order.phone)}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#8C7563]">Metode &amp; Tanggal</p>
              <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-[#2B1D14]">
                {order.fulfillment_type === 'pickup' ? (
                  <>
                    <Store className="h-4 w-4 text-[#7C3F23]" /> Ambil sendiri
                  </>
                ) : (
                  <>
                    <Truck className="h-4 w-4 text-[#7C3F23]" /> Diantar
                  </>
                )}
              </p>
              <p className="text-xs text-[#6B584B]">
                {formatTanggalIndonesia(order.fulfillment_date)}
              </p>
            </div>
            {order.fulfillment_type === 'delivery' && order.address && (
              <div className="sm:col-span-2">
                <p className="flex items-center gap-1 text-xs font-medium text-[#8C7563]">
                  <MapPin className="h-3.5 w-3.5" /> Alamat Pengiriman
                </p>
                <p className="mt-0.5 text-[#3C2B20]">{order.address}</p>
              </div>
            )}
            {order.notes && (
              <div className="sm:col-span-2">
                <p className="text-xs font-medium text-[#8C7563]">Catatan</p>
                <p className="mt-0.5 text-[#3C2B20]">{order.notes}</p>
              </div>
            )}
          </div>

          <div>
            <h2 className="font-semibold text-[#2B1D14]">Rincian Item</h2>
            <ul className="mt-2 divide-y divide-[#F1E8DC]">
              {(order.order_items ?? []).map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-3 py-2.5">
                  <div>
                    <p className="font-medium text-[#2B1D14]">{item.product_name}</p>
                    <p className="text-xs text-[#7B6656]">
                      {item.quantity} {item.product_unit} × {formatRupiah(item.price_at_purchase)}
                    </p>
                  </div>
                  <span className="font-semibold text-[#2B1D14]">
                    {formatRupiah(item.price_at_purchase * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between border-t border-[#EAE0D2] pt-3">
              <span className="font-semibold text-[#2B1D14]">Total Produk</span>
              <span className="text-lg font-bold text-[#7C3F23]">
                {formatRupiah(order.total)}
              </span>
            </div>
            {order.fulfillment_type === 'delivery' && (
              <p className="mt-1 text-right text-xs text-[#8C6D56]">
                Belum termasuk ongkir (akan diinformasikan via WhatsApp)
              </p>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/pesanan"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#D8C9B5] bg-white px-6 text-sm font-semibold text-[#2B1D14] transition hover:border-[#7C3F23]"
          >
            <ClipboardList className="h-4 w-4 text-[#7C3F23]" />
            Lihat Pesanan Saya
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full px-6 text-sm font-medium text-[#7C3F23] hover:bg-[#F6EDE0]"
          >
            Kembali ke Katalog
          </Link>
        </div>
      </div>
    </div>
  );
}
