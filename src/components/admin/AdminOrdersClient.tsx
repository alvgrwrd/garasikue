'use client';

import { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Store,
  Truck,
  X,
} from 'lucide-react';
import {
  displayWhatsApp,
  formatRupiah,
  formatTanggalIndonesia,
  formatWaktuPesanan,
  ORDER_STATUS_LIST,
  ORDER_STATUS_META,
} from '@/lib/format';
import { createClient } from '@/lib/supabase/client';
import type { Order, OrderStatus } from '@/lib/types';

interface AdminOrdersClientProps {
  initialOrders: Order[];
}

export function AdminOrdersClient({ initialOrders }: AdminOrdersClientProps) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<string>('semua');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'semua' || o.status === statusFilter;
      const matchDate = !dateFilter || o.fulfillment_date === dateFilter;
      return matchStatus && matchDate;
    });
  }, [orders, statusFilter, dateFilter]);

  const updateOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    const supabase = createClient();
    if (!supabase) return;

    setSavingId(orderId);
    const { error } = await supabase
      .from('orders')
      .update({ status: nextStatus })
      .eq('id', orderId);
    setSavingId(null);

    if (error) {
      alert(`Gagal memperbarui status: ${error.message}`);
      return;
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    setToast(`Status pesanan diubah ke "${ORDER_STATUS_META[nextStatus].label}".`);
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#2B1D14] sm:text-3xl">
            Kelola Pesanan
          </h1>
          <p className="mt-0.5 text-sm text-[#6B584B]">
            Filter berdasarkan status dan tanggal pengambilan/pengiriman, lalu ubah status pesanan.
          </p>
        </div>

        {/* Filter Tanggal */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7563]" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter tanggal pengambilan atau pengiriman"
              className="h-10 rounded-xl border border-[#DFD2C0] bg-white pl-9 pr-3 text-sm text-[#2B1D14] focus:border-[#7C3F23] focus:outline-none"
            />
          </div>
          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className="inline-flex h-10 items-center gap-1 rounded-xl border border-[#DFD2C0] bg-white px-3 text-xs font-medium text-[#6B584B] hover:border-[#7C3F23]"
            >
              <X className="h-3.5 w-3.5" />
              Semua Tanggal
            </button>
          )}
        </div>
      </div>

      {toast && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#BFE0C9] bg-[#EBF5EE] px-4 py-3 text-sm text-[#266041]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {toast}
        </div>
      )}

      {/* Status filter pills */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
        <button
          type="button"
          onClick={() => setStatusFilter('semua')}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
            statusFilter === 'semua'
              ? 'bg-[#7C3F23] text-white'
              : 'border border-[#E1D4C3] bg-white text-[#544235]'
          }`}
        >
          Semua ({orders.length})
        </button>
        {ORDER_STATUS_LIST.map((st) => {
          const count = orders.filter((o) => o.status === st).length;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-[#7C3F23] text-white'
                  : 'border border-[#E1D4C3] bg-white text-[#544235]'
              }`}
            >
              {ORDER_STATUS_META[st].label} ({count})
            </button>
          );
        })}
      </div>

      <p className="mt-2 text-xs text-[#7B6656]">
        Menampilkan <strong className="text-[#2B1D14]">{filtered.length}</strong> pesanan
        {dateFilter ? ` untuk jadwal ${formatTanggalIndonesia(dateFilter)}` : ''}.
      </p>

      <div className="mt-4 space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DCCBB6] bg-white px-6 py-14 text-center text-sm text-[#7B6656]">
            Belum ada pesanan sesuai filter status dan tanggal.
          </div>
        ) : (
          filtered.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            const customerWaUrl = `https://wa.me/${order.phone}?text=${encodeURIComponent(
              `Halo ${order.customer_name}, ini dari Garasikue terkait pesanan *${order.order_number}* (${formatRupiah(order.total)}).`
            )}`;

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-[#E5D9C9] bg-white shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6DA] bg-[#FFFBF5] px-5 py-3">
                  <div>
                    <span className="font-mono text-sm font-bold text-[#7C3F23]">
                      {order.order_number}
                    </span>
                    <span className="ml-2 text-xs text-[#7B6656]">
                      Masuk {formatWaktuPesanan(order.created_at)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {savingId === order.id && (
                      <Loader2 className="h-4 w-4 animate-spin text-[#7C3F23]" />
                    )}
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      aria-label={`Ubah status pesanan ${order.order_number}`}
                      className={`h-8 rounded-full border px-3 text-xs font-semibold focus:outline-none ${meta.className}`}
                    >
                      {ORDER_STATUS_LIST.map((st) => (
                        <option key={st} value={st}>
                          {ORDER_STATUS_META[st].label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-5 p-5 md:grid-cols-12">
                  <div className="space-y-2 text-sm md:col-span-5">
                    <p className="font-semibold text-[#2B1D14]">{order.customer_name}</p>
                    <p className="text-xs text-[#6B584B]">
                      No. HP / WA: {displayWhatsApp(order.phone)}
                    </p>
                    <p className="flex items-center gap-1.5 text-xs font-medium text-[#544235]">
                      {order.fulfillment_type === 'pickup' ? (
                        <>
                          <Store className="h-3.5 w-3.5 text-[#7C3F23]" /> Ambil sendiri
                        </>
                      ) : (
                        <>
                          <Truck className="h-3.5 w-3.5 text-[#7C3F23]" /> Diantar
                        </>
                      )}
                      <span>· {formatTanggalIndonesia(order.fulfillment_date)}</span>
                    </p>
                    {order.address && (
                      <p className="text-xs leading-relaxed text-[#5C4A3D]">
                        Alamat: {order.address}
                      </p>
                    )}
                    {order.notes && (
                      <p className="rounded-xl bg-[#FDF6EC] px-3 py-2 text-xs text-[#6B4A31]">
                        Catatan: {order.notes}
                      </p>
                    )}
                    <a
                      href={customerWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-full bg-[#256D43] px-4 text-xs font-semibold text-white hover:bg-[#1C5734]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Chat Pembeli
                    </a>
                  </div>

                  <div className="md:col-span-7">
                    <ul className="divide-y divide-[#F3ECE2] text-sm">
                      {(order.order_items ?? []).map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-3 py-2"
                        >
                          <span>
                            {item.product_name}{' '}
                            <span className="text-xs text-[#7B6656]">
                              × {item.quantity} {item.product_unit} ({formatRupiah(item.price_at_purchase)})
                            </span>
                          </span>
                          <span className="font-medium text-[#2B1D14]">
                            {formatRupiah(item.price_at_purchase * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 flex items-center justify-between border-t border-[#EAE0D2] pt-3">
                      <span className="text-xs font-medium text-[#7B6656]">
                        Total Produk (belum termasuk ongkir)
                      </span>
                      <span className="text-base font-bold text-[#7C3F23]">
                        {formatRupiah(order.total)}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
