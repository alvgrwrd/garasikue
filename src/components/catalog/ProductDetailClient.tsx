'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useCart } from '@/components/cart/CartContext';
import { formatRupiah, getProductCategoryName } from '@/lib/format';
import type { Product } from '@/lib/types';

interface ProductDetailClientProps {
  product: Product;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { addItem, getItemQuantity } = useCart();
  const minOrder = Math.max(1, product.min_order || 1);
  // Produk pre-order/catering tidak dibatasi stok
  const maxAllowed = !product.is_preorder && product.stock !== null ? product.stock : null;
  const isOutOfStock = maxAllowed !== null && maxAllowed <= 0;
  const cannotMeetMin = maxAllowed !== null && maxAllowed < minOrder;
  const categoryName = getProductCategoryName(product);

  const images = Array.from(
    new Set(
      [product.image_url, ...(product.gallery_urls ?? [])].filter(
        (u): u is string => Boolean(u && u.trim())
      )
    )
  );
  if (images.length === 0) {
    images.push('/images/products/nastar.svg');
  }

  const [activeImg, setActiveImg] = useState(0);
  const [quantity, setQuantity] = useState<number>(minOrder);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const inCartQty = getItemQuantity(product.id);
  const subtotal = product.price * quantity;

  const decrease = () => {
    setFeedback(null);
    if (quantity <= minOrder) {
      setFeedback({
        ok: false,
        message: `Minimal pemesanan produk ini adalah ${minOrder} ${product.unit}.`,
      });
      return;
    }
    setQuantity((q) => Math.max(minOrder, q - 1));
  };

  const increase = () => {
    setFeedback(null);
    if (maxAllowed !== null && quantity >= maxAllowed) {
      setFeedback({
        ok: false,
        message: `Stok tersisa ${maxAllowed} ${product.unit}.`,
      });
      return;
    }
    setQuantity((q) => q + 1);
  };

  const handleQtyInput = (value: string) => {
    setFeedback(null);
    const parsed = parseInt(value, 10);
    if (Number.isNaN(parsed)) {
      setQuantity(minOrder);
      return;
    }
    if (parsed < minOrder) {
      setQuantity(minOrder);
      setFeedback({
        ok: false,
        message: `Minimal pemesanan produk ini adalah ${minOrder} ${product.unit}.`,
      });
      return;
    }
    if (maxAllowed !== null && parsed > maxAllowed) {
      setQuantity(maxAllowed);
      setFeedback({
        ok: false,
        message: `Stok tersisa ${maxAllowed} ${product.unit}.`,
      });
      return;
    }
    setQuantity(parsed);
  };

  const handleAddToCart = () => {
    const result = addItem(product, quantity);
    setFeedback(result);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pb-16 sm:pt-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B584B] transition hover:text-[#7C3F23]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Katalog
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Gallery */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-[#EAE0D2] bg-[#F8F0E5]">
            <div className="aspect-square w-full">
              <img
                src={images[activeImg]}
                alt={`${product.name} - foto ${activeImg + 1}`}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {images.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImg(idx)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                    activeImg === idx
                      ? 'border-[#7C3F23] shadow-sm'
                      : 'border-[#EAE0D2] opacity-75 hover:opacity-100'
                  }`}
                  aria-label={`Lihat foto ${idx + 1}`}
                >
                  <img
                    src={url}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            {categoryName && (
              <span className="rounded-full bg-[#F3E8D9] px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#7C3F23]">
                {categoryName}
              </span>
            )}
            {product.is_preorder ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#F0D29F] bg-[#FDF3E3] px-3 py-1 text-xs font-semibold text-[#9A5A13]">
                <CalendarClock className="h-3.5 w-3.5" />
                Pre-Order
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#BDE0C8] bg-[#EBF5EE] px-3 py-1 text-xs font-semibold text-[#266041]">
                <Sparkles className="h-3.5 w-3.5" />
                Ready Stock
              </span>
            )}
          </div>

          <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#2B1D14] sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-3 text-3xl font-bold text-[#7C3F23]">
            {formatRupiah(product.price)}
            <span className="ml-2 text-base font-normal text-[#7B6656]">
              / {product.unit}
            </span>
          </p>

          <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-[#4F3E32] sm:text-base">
            {product.description || 'Dibuat segar dari dapur Garasikue dengan bahan pilihan terbaik.'}
          </p>

          {/* Info Grid */}
          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-[#EAE0D2] bg-[#FFF9F2] p-4 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#8C7563]">
                Satuan
              </p>
              <p className="mt-1 text-sm font-semibold capitalize text-[#2B1D14]">
                {product.unit}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#8C7563]">
                Min. Pemesanan
              </p>
              <p className="mt-1 text-sm font-semibold text-[#2B1D14]">
                {minOrder} {product.unit}
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#8C7563]">
                Ketersediaan
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#2B1D14]">
                <Package className="h-4 w-4 text-[#7C3F23]" />
                {product.is_preorder
                  ? 'Pre-order (tanpa batas)'
                  : maxAllowed === null
                    ? 'Tersedia sesuai pesanan'
                    : maxAllowed > 0
                      ? `${maxAllowed} ${product.unit}`
                      : 'Stok habis'}
              </p>
            </div>
          </div>

          {product.is_preorder && product.preorder_note && (
            <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-[#F0D5A8] bg-[#FDF3E3] px-4 py-3 text-xs leading-relaxed text-[#8A5010] sm:text-sm">
              <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{product.preorder_note}</span>
            </div>
          )}

          {/* Quantity & CTA (desktop) */}
          <div className="mt-7 hidden rounded-2xl border border-[#EAE0D2] bg-white p-5 shadow-xs sm:block">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#2B1D14]">Jumlah Pesanan</p>
                {minOrder > 1 && (
                  <p className="text-xs text-[#7B6656]">
                    Minimal {minOrder} {product.unit} per pesanan
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={decrease}
                  disabled={isOutOfStock || cannotMeetMin}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DDD0BF] bg-[#FFFBF5] text-[#2B1D14] transition hover:border-[#7C3F23] disabled:opacity-40"
                  aria-label="Kurangi jumlah"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  min={minOrder}
                  max={maxAllowed ?? undefined}
                  value={quantity}
                  onChange={(e) => handleQtyInput(e.target.value)}
                  disabled={isOutOfStock || cannotMeetMin}
                  className="h-10 w-20 rounded-xl border border-[#DDD0BF] text-center text-sm font-semibold text-[#2B1D14] focus:border-[#7C3F23] focus:outline-none disabled:bg-[#F5F0E9]"
                  aria-label="Jumlah"
                />
                <button
                  type="button"
                  onClick={increase}
                  disabled={isOutOfStock || cannotMeetMin}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DDD0BF] bg-[#FFFBF5] text-[#2B1D14] transition hover:border-[#7C3F23] disabled:opacity-40"
                  aria-label="Tambah jumlah"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#F0E7DB] pt-4">
              <span className="text-sm text-[#6B584B]">Estimasi Subtotal</span>
              <span className="text-xl font-bold text-[#7C3F23]">{formatRupiah(subtotal)}</span>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock || cannotMeetMin}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#7C3F23] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5E2E18] disabled:cursor-not-allowed disabled:bg-[#B8ABA0]"
            >
              <ShoppingBag className="h-4 w-4" />
              {isOutOfStock
                ? 'Stok Habis'
                : cannotMeetMin
                  ? 'Stok Kurang dari Min. Order'
                  : 'Tambah ke Keranjang'}
            </button>

            {inCartQty > 0 && (
              <p className="mt-3 text-center text-xs text-[#6B584B]">
                Sudah ada <strong>{inCartQty} {product.unit}</strong> di keranjang.{' '}
                <Link href="/keranjang" className="font-semibold text-[#7C3F23] underline">
                  Lihat Keranjang
                </Link>
              </p>
            )}
          </div>

          {feedback && (
            <div
              className={`mt-4 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
                feedback.ok
                  ? 'border-[#BFE0C9] bg-[#EBF5EE] text-[#266041]'
                  : 'border-[#F2C3BF] bg-[#FCECEB] text-[#9B2C24]'
              }`}
              role="status"
            >
              <span className="flex items-center gap-2">
                {feedback.ok && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                {feedback.message}
              </span>
              {feedback.ok && (
                <Link
                  href="/keranjang"
                  className="shrink-0 font-semibold underline"
                >
                  Buka Keranjang
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E6D9C7] bg-[#FFFBF5]/95 p-3 backdrop-blur-md sm:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2.5">
          <div className="flex items-center rounded-full border border-[#DDD0BF] bg-white p-0.5">
            <button
              type="button"
              onClick={decrease}
              disabled={isOutOfStock || cannotMeetMin}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#2B1D14] disabled:opacity-40"
              aria-label="Kurangi jumlah"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center text-sm font-semibold text-[#2B1D14]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={increase}
              disabled={isOutOfStock || cannotMeetMin}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#2B1D14] disabled:opacity-40"
              aria-label="Tambah jumlah"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock || cannotMeetMin}
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#7C3F23] px-4 text-sm font-semibold text-white shadow-sm disabled:bg-[#B8ABA0]"
          >
            <ShoppingBag className="h-4 w-4" />
            {isOutOfStock ? 'Stok Habis' : `Tambah · ${formatRupiah(subtotal)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
