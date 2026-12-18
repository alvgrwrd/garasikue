import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarClock,
  ClipboardList,
  Package,
  TrendingUp,
} from 'lucide-react';
import { formatRupiah, formatWaktuPesanan, ORDER_STATUS_META } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import type { Order } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Dashboard Admin | Garasikue',
};

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [
    { count: totalProducts },
    { count: preorderProducts },
    { count: pendingOrders },
    { data: recentOrdersData },
    { data: revenueData },
  ] = await Promise.all([
    supabase!.from('products').select('id', { count: 'exact', head: true }),
    supabase!
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('is_preorder', true),
    supabase!
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'baru'),
    supabase!
      .from('orders')
      .select('id, order_number, customer_name, total, status, created_at')
      .order('created_at', { ascending: false })
      .limit(6),
    supabase!
      .from('orders')
      .select('total')
      .neq('status', 'dibatalkan'),
  ]);

  const totalRevenue = (revenueData ?? []).reduce(
    (sum, row) => sum + (Number((row as { total: number }).total) || 0),
    0
  );
  const recentOrders = (recentOrdersData ?? []) as unknown as Order[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-[#2B1D14] sm:text-3xl">
          Ringkasan Toko
        </h1>
        <p className="mt-0.5 text-sm text-[#6B584B]">
          Pantau pesanan masuk dan kelola produk Garasikue dari satu tempat.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E5D9C9] bg-white p-4 shadow-xs sm:p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FDF3E3] text-[#9A5A13]">
            <ClipboardList className="h-4 w-4" />
          </div>
          <p className="mt-3 text-xs font-medium text-[#7B6656]">Pesanan Baru</p>
          <p className="mt-1 text-2xl font-bold text-[#2B1D14]">{pendingOrders ?? 0}</p>
        </div>

        <div className="rounded-2xl border border-[#E5D9C9] bg-white p-4 shadow-xs sm:p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EBF5EE] text-[#266041]">
            <TrendingUp className="h-4 w-4" />
          </div>
          <p className="mt-3 text-xs font-medium text-[#7B6656]">Total Omzet Pesanan</p>
          <p className="mt-1 text-xl font-bold text-[#7C3F23] sm:text-2xl">
            {formatRupiah(totalRevenue)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5D9C9] bg-white p-4 shadow-xs sm:p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4E9DA] text-[#7C3F23]">
            <Package className="h-4 w-4" />
          </div>
          <p className="mt-3 text-xs font-medium text-[#7B6656]">Total Produk</p>
          <p className="mt-1 text-2xl font-bold text-[#2B1D14]">{totalProducts ?? 0}</p>
        </div>

        <div className="rounded-2xl border border-[#E5D9C9] bg-white p-4 shadow-xs sm:p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4ECFA] text-[#66338A]">
            <CalendarClock className="h-4 w-4" />
          </div>
          <p className="mt-3 text-xs font-medium text-[#7B6656]">Produk Pre-Order</p>
          <p className="mt-1 text-2xl font-bold text-[#2B1D14]">{preorderProducts ?? 0}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/admin/produk"
          className="flex items-center justify-between rounded-2xl border border-[#E5D9C9] bg-white p-5 transition hover:border-[#7C3F23]"
        >
          <div>
            <p className="font-semibold text-[#2B1D14]">Kelola Produk &amp; Foto</p>
            <p className="mt-0.5 text-xs text-[#6B584B]">
              Tambah menu baru, atur harga, stok, min. order &amp; pre-order.
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-[#7C3F23]" />
        </Link>
        <Link
          href="/admin/pesanan"
          className="flex items-center justify-between rounded-2xl border border-[#E5D9C9] bg-white p-5 transition hover:border-[#7C3F23]"
        >
          <div>
            <p className="font-semibold text-[#2B1D14]">Kelola Pesanan Masuk</p>
            <p className="mt-0.5 text-xs text-[#6B584B]">
              Konfirmasi pesanan, ubah status produksi &amp; hubungi pembeli.
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-[#7C3F23]" />
        </Link>
      </div>

      {/* Recent Orders */}
      <section className="overflow-hidden rounded-2xl border border-[#E5D9C9] bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-[#EFE6DA] px-5 py-4">
          <h2 className="font-serif text-lg font-semibold text-[#2B1D14]">
            Pesanan Terbaru
          </h2>
          <Link
            href="/admin/pesanan"
            className="text-xs font-semibold text-[#7C3F23] hover:underline"
          >
            Lihat semua
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-[#7B6656]">
            Belum ada pesanan masuk.
          </p>
        ) : (
          <ul className="divide-y divide-[#F3ECE2]">
            {recentOrders.map((order) => {
              const meta = ORDER_STATUS_META[order.status];
              return (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm"
                >
                  <div>
                    <p className="font-mono text-xs font-bold text-[#7C3F23]">
                      {order.order_number}
                    </p>
                    <p className="font-medium text-[#2B1D14]">{order.customer_name}</p>
                    <p className="text-xs text-[#7B6656]">
                      {formatWaktuPesanan(order.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-[#2B1D14]">
                      {formatRupiah(order.total)}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.className}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
