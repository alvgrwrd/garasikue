'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useCart } from './CartContext';
import { formatRupiah } from '@/lib/format';

interface CartPageClientProps {
  isAuthenticated: boolean;
}

export function CartPageClient({ isAuthenticated }: CartPageClientProps) {
  const router = useRouter();
  const { items, hydrated, subtotal, updateQuantity, removeItem } = useCart();
  const [notice, setNotice] = useState<string | null>(null);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-[#EFE6D9]" />
        <div className="mt-6 space-y-4">
          <div className="h-28 animate-pulse rounded-2xl bg-[#EFE6D9]" />
          <div className="h-28 animate-pulse rounded-2xl bg-[#EFE6D9]" />
        </div>
      </div>
    );
  }

  const handleCheckout = () => {
    if (!isAuthenticated) {
      router.push('/masuk?next=/checkout');
      return;
    }
    router.push('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F4E9DA] text-[#7C3F23]">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-serif text-3xl font-semibold text-[#2B1D14]">
          Keranjang masih kosong
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#6B584B]">
          Yuk jelajahi katalog kue Lebaran, jajanan pasar, dan paket catering dari dapur
          Garasikue.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-[#7C3F23] px-7 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5E2E18]"
        >
          Lihat Katalog
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pb-28 pt-8 sm:px-6 sm:pb-16">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A6329]">
            Belanja Anda
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2B1D14]">
            Keranjang Belanja
          </h1>
        </div>
        <Link href="/" className="text-sm font-medium text-[#7C3F23] hover:underline">
          + Tambah produk lain
        </Link>
      </div>

      {notice && (
        <div
          className="mt-4 flex items-center gap-2 rounded-2xl border border-[#F0D5A8] bg-[#FDF3E3] px-4 py-3 text-sm text-[#8A5010]"
          role="alert"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Item List */}
        <div className="space-y-3.5 lg:col-span-8">
          {items.map((item) => {
            const lineSubtotal = item.price * item.quantity;
            return (
              <div
                key={item.productId}
                className="flex gap-4 rounded-2xl border border-[#EAE0D2] bg-white p-3.5 shadow-xs sm:p-4"
              >
                <Link
                  href={`/produk/${item.slug}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F7EFE3] sm:h-28 sm:w-28"
                >
                  <img
                    src={item.imageUrl || '/images/products/nastar.svg'}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/produk/${item.slug}`}
                        className="line-clamp-2 text-sm font-semibold text-[#2B1D14] hover:text-[#7C3F23] sm:text-base"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-[#7B6656]">
                        {formatRupiah(item.price)} / {item.unit}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {item.isPreorder && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF3E3] px-2 py-0.5 text-[11px] font-medium text-[#9A5A13]">
                            <CalendarClock className="h-3 w-3" />
                            Pre-Order
                          </span>
                        )}
                        {item.minOrder > 1 && (
                          <span className="rounded-full bg-[#F3E8D9] px-2 py-0.5 text-[11px] font-medium text-[#6B4A31]">
                            Min. {item.minOrder} {item.unit}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setNotice(null);
                        removeItem(item.productId);
                      }}
                      className="rounded-full p-2 text-[#8C7563] transition hover:bg-[#FCECEB] hover:text-[#9B2C24]"
                      aria-label={`Hapus ${item.name} dari keranjang`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const res = updateQuantity(item.productId, item.quantity - 1);
                          setNotice(res.ok ? null : res.message);
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDD0BF] bg-[#FFFBF5] text-[#2B1D14] hover:border-[#7C3F23]"
                        aria-label={`Kurangi jumlah ${item.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <input
                        type="number"
                        min={item.minOrder}
                        max={item.stock ?? undefined}
                        value={item.quantity}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          if (Number.isNaN(val)) return;
                          const res = updateQuantity(item.productId, val);
                          setNotice(res.ok ? null : res.message);
                        }}
                        className="h-8 w-16 rounded-lg border border-[#DDD0BF] text-center text-sm font-semibold text-[#2B1D14] focus:border-[#7C3F23] focus:outline-none"
                        aria-label={`Jumlah ${item.name}`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const res = updateQuantity(item.productId, item.quantity + 1);
                          setNotice(res.ok ? null : res.message);
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDD0BF] bg-[#FFFBF5] text-[#2B1D14] hover:border-[#7C3F23]"
                        aria-label={`Tambah jumlah ${item.name}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="text-sm font-bold text-[#7C3F23] sm:text-base">
                      {formatRupiah(lineSubtotal)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Card */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-[#EAE0D2] bg-white p-5 shadow-xs sm:p-6">
            <h2 className="font-serif text-xl font-semibold text-[#2B1D14]">
              Ringkasan Belanja
            </h2>

            <dl className="mt-4 space-y-3 border-b border-[#EFE6DA] pb-4 text-sm">
              <div className="flex items-center justify-between text-[#5C4A3D]">
                <dt>Jenis Produk</dt>
                <dd className="font-medium text-[#2B1D14]">{items.length} menu</dd>
              </div>
              <div className="flex items-center justify-between text-[#5C4A3D]">
                <dt>Ongkos Kirim</dt>
                <dd className="text-xs font-medium text-[#9A5A13]">
                  Dikonfirmasi via WA
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-medium text-[#2B1D14]">Subtotal Produk</span>
              <span className="text-xl font-bold text-[#7C3F23]">
                {formatRupiah(subtotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#7C3F23] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5E2E18]"
            >
              Lanjut ke Checkout
              <ArrowRight className="h-4 w-4" />
            </button>

            {!isAuthenticated && (
              <p className="mt-3 text-center text-xs leading-relaxed text-[#7B6656]">
                Anda akan diarahkan ke halaman masuk terlebih dahulu. Isi keranjang tetap
                tersimpan utuh.
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Checkout Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E6D9C7] bg-[#FFFBF5]/95 p-3 backdrop-blur-md sm:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-[#7B6656]">Subtotal</p>
            <p className="text-base font-bold text-[#7C3F23]">{formatRupiah(subtotal)}</p>
          </div>
          <button
            type="button"
            onClick={handleCheckout}
            className="flex h-11 items-center gap-2 rounded-full bg-[#7C3F23] px-6 text-sm font-semibold text-white shadow-sm"
          >
            Checkout
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
