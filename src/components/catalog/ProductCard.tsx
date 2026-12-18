import Link from 'next/link';
import { CalendarClock, PackageCheck, PackageX } from 'lucide-react';
import { formatRupiah, getProductCategoryName } from '@/lib/format';
import type { Product } from '@/lib/types';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const effectiveStock = !product.is_preorder && product.stock !== null ? product.stock : null;
  const isOutOfStock = effectiveStock !== null && effectiveStock <= 0;
  const categoryName = getProductCategoryName(product);
  const imageSrc = product.image_url || '/images/products/nastar.svg';

  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAE0D2] bg-white shadow-[0_2px_10px_rgba(68,42,20,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#D3B998] hover:shadow-[0_10px_28px_rgba(68,42,20,0.09)]"
    >
      {/* Photo */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#F7EFE3]">
        <img
          src={imageSrc}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />

        {/* Top badges */}
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {isOutOfStock ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#2B1D14]/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
              <PackageX className="h-3 w-3" />
              Stok Habis
            </span>
          ) : product.is_preorder ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#F0D29F] bg-[#FFF8EA]/95 px-2.5 py-1 text-[11px] font-semibold text-[#9A5A13] shadow-xs backdrop-blur-xs">
              <CalendarClock className="h-3 w-3" />
              Pre-Order
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#BDE0C8] bg-[#EFF8F1]/95 px-2.5 py-1 text-[11px] font-semibold text-[#266041] shadow-xs backdrop-blur-xs">
              <PackageCheck className="h-3 w-3" />
              Ready
            </span>
          )}
        </div>

        {product.min_order > 1 && (
          <div className="absolute bottom-2.5 left-2.5">
            <span className="rounded-full bg-[#2B1D14]/80 px-2.5 py-1 text-[11px] font-medium text-[#FFFBF5] backdrop-blur-xs">
              Min. {product.min_order} {product.unit}
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        {categoryName && (
          <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#9B7250]">
            {categoryName}
          </span>
        )}
        <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-[#2B1D14] group-hover:text-[#7C3F23] sm:text-base">
          {product.name}
        </h3>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-base font-bold text-[#7C3F23] sm:text-lg">
              {formatRupiah(product.price)}
              <span className="ml-1 text-xs font-normal text-[#7B6656]">
                / {product.unit}
              </span>
            </p>
          </div>
          <p className="mt-1 text-xs text-[#7B6656]">
            {product.is_preorder
              ? product.preorder_note || 'Pre-order · Tanpa batas stok'
              : effectiveStock === null
                ? 'Ready stock sesuai pesanan'
                : effectiveStock > 0
                  ? `Tersisa ${effectiveStock} ${product.unit}`
                  : 'Sementara habis'}
          </p>
        </div>
      </div>
    </Link>
  );
}
