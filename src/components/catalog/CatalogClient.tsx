'use client';

import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { getProductCategoryName, getProductCategorySlug } from '@/lib/format';
import { ProductCard } from './ProductCard';
import type { Category, Product } from '@/lib/types';

interface CatalogClientProps {
  products: Product[];
  categories: Category[];
}

export function CatalogClient({ products, categories }: CatalogClientProps) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('semua');
  const [onlyPreorder, setOnlyPreorder] = useState<boolean>(false);

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchCategory =
        activeCategory === 'semua' || getProductCategorySlug(product) === activeCategory;
      const matchPreorder = !onlyPreorder || product.is_preorder;
      const matchSearch =
        !keyword ||
        product.name.toLowerCase().includes(keyword) ||
        (product.description ?? '').toLowerCase().includes(keyword) ||
        (getProductCategoryName(product) ?? '').toLowerCase().includes(keyword);
      return matchCategory && matchPreorder && matchSearch;
    });
  }, [products, activeCategory, onlyPreorder, search]);

  return (
    <section id="katalog" className="scroll-mt-20">
      {/* Header & Search */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A6329]">
            Menu Garasikue
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-[#2B1D14] sm:text-3xl">
            Katalog Produk Pilihan
          </h2>
        </div>

        <div className="relative w-full md:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7563]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nastar, catering, snack box..."
            className="h-11 w-full rounded-full border border-[#DFD2C0] bg-white pl-10 pr-10 text-sm text-[#2B1D14] placeholder:text-[#9A8574] focus:border-[#7C3F23] focus:outline-none focus:ring-2 focus:ring-[#7C3F23]/15"
            aria-label="Cari produk"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#8C7563] hover:bg-[#F3E8D9]"
              aria-label="Hapus pencarian"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills (scrollable horizontally on mobile) */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => setActiveCategory('semua')}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
            activeCategory === 'semua'
              ? 'bg-[#7C3F23] text-white shadow-xs'
              : 'border border-[#E1D4C3] bg-white text-[#544235] hover:border-[#C98A3E]'
          }`}
        >
          Semua Menu
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.slug)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
              activeCategory === cat.slug
                ? 'bg-[#7C3F23] text-white shadow-xs'
                : 'border border-[#E1D4C3] bg-white text-[#544235] hover:border-[#C98A3E]'
            }`}
          >
            {cat.name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setOnlyPreorder((v) => !v)}
          className={`ml-auto shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
            onlyPreorder
              ? 'border-[#C98A3E] bg-[#FDF3E3] text-[#8F5310]'
              : 'border-[#E1D4C3] bg-white text-[#6B584B] hover:border-[#C98A3E]'
          }`}
        >
          Khusus Pre-Order
        </button>
      </div>

      {/* Result Count */}
      <p className="mt-3 text-xs text-[#7B6656]">
        Menampilkan <strong className="font-semibold text-[#2B1D14]">{filteredProducts.length}</strong>{' '}
        produk
        {search.trim() ? ` untuk "${search.trim()}"` : ''}
      </p>

      {/* Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-[#DCCBB6] bg-white px-6 py-14 text-center">
          <p className="font-serif text-lg font-medium text-[#2B1D14]">
            Produk tidak ditemukan
          </p>
          <p className="mt-1 text-sm text-[#7B6656]">
            Coba gunakan kata kunci lain atau pilih kategori &ldquo;Semua Menu&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setActiveCategory('semua');
              setOnlyPreorder(false);
            }}
            className="mt-4 inline-flex h-10 items-center rounded-full bg-[#7C3F23] px-5 text-sm font-semibold text-white hover:bg-[#5E2E18]"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
