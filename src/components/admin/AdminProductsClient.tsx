'use client';

import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { formatRupiah, getProductCategoryName, slugify } from '@/lib/format';
import { createClient } from '@/lib/supabase/client';
import type { Category, Product } from '@/lib/types';

interface AdminProductsClientProps {
  initialProducts: Product[];
  categories: Category[];
}

interface ProductFormState {
  id: string | null;
  name: string;
  slug: string;
  category_id: string;
  description: string;
  price: string;
  trackStock: boolean;
  stock: string;
  unit: string;
  min_order: string;
  is_preorder: boolean;
  preorder_note: string;
  image_url: string;
  gallery_urls: string[];
  is_active: boolean;
  is_featured: boolean;
}

const EMPTY_FORM: ProductFormState = {
  id: null,
  name: '',
  slug: '',
  category_id: '',
  description: '',
  price: '',
  trackStock: false,
  stock: '',
  unit: 'toples',
  min_order: '1',
  is_preorder: true,
  preorder_note: '',
  image_url: '',
  gallery_urls: [],
  is_active: true,
  is_featured: false,
};

export function AdminProductsClient({
  initialProducts,
  categories,
}: AdminProductsClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = categoryFilter === 'all' || p.category_id === categoryFilter;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, search, categoryFilter]);

  const openCreateModal = () => {
    setError(null);
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id ?? '',
    });
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setError(null);
    setForm({
      id: product.id,
      name: product.name,
      slug: product.slug,
      category_id: product.category_id ?? '',
      description: product.description ?? '',
      price: String(product.price),
      trackStock: product.stock !== null,
      stock: product.stock !== null ? String(product.stock) : '',
      unit: product.unit,
      min_order: String(product.min_order),
      is_preorder: product.is_preorder,
      preorder_note: product.preorder_note ?? '',
      image_url: product.image_url ?? '',
      gallery_urls: product.gallery_urls ?? [],
      is_active: product.is_active,
      is_featured: product.is_featured,
    });
    setModalOpen(true);
  };

  const handleUploadImages = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);

    const supabase = createClient();
    if (!supabase) {
      setError('Supabase belum terhubung.');
      return;
    }

    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) {
          throw new Error(`File "${file.name}" bukan gambar yang valid.`);
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error(`Ukuran gambar "${file.name}" melebihi batas 5 MB.`);
        }

        const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
        const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const filePath = `products/${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, file, { cacheControl: '3600', upsert: false });

        if (uploadError) {
          throw new Error(`Gagal upload foto: ${uploadError.message}`);
        }

        const { data: pub } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);
        uploadedUrls.push(pub.publicUrl);
      }

      setForm((prev) => {
        const nextPrimary = prev.image_url || uploadedUrls[0] || '';
        const mergedGallery = Array.from(
          new Set([nextPrimary, ...prev.gallery_urls, ...uploadedUrls].filter(Boolean))
        );
        return {
          ...prev,
          image_url: nextPrimary,
          gallery_urls: mergedGallery,
        };
      });
      showToast(`${uploadedUrls.length} foto berhasil diunggah.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload foto gagal.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeGalleryImage = (url: string) => {
    setForm((prev) => {
      const nextGallery = prev.gallery_urls.filter((u) => u !== url);
      const nextPrimary = prev.image_url === url ? (nextGallery[0] ?? '') : prev.image_url;
      return { ...prev, image_url: nextPrimary, gallery_urls: nextGallery };
    });
  };

  const setPrimaryImage = (url: string) => {
    setForm((prev) => ({
      ...prev,
      image_url: url,
      gallery_urls: Array.from(new Set([url, ...prev.gallery_urls])),
    }));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const name = form.name.trim();
    if (name.length < 2) {
      setError('Nama produk wajib diisi.');
      return;
    }

    const priceNum = parseInt(form.price.replace(/\D/g, ''), 10);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      setError('Harga produk harus berupa angka Rupiah yang valid.');
      return;
    }

    const minOrderNum = Math.max(1, parseInt(form.min_order, 10) || 1);
    let stockNum: number | null = null;
    if (!form.is_preorder && form.trackStock) {
      const parsedStock = parseInt(form.stock, 10);
      if (Number.isNaN(parsedStock) || parsedStock < 0) {
        setError('Stok harus berupa angka 0 atau lebih.');
        return;
      }
      stockNum = parsedStock;
    }

    const finalSlug = slugify(form.slug.trim() || name);
    if (!finalSlug) {
      setError('Slug URL produk tidak valid.');
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setError('Supabase belum terhubung.');
      return;
    }

    const selectedCategory = categories.find((c) => c.id === form.category_id);

    const payload = {
      name,
      slug: finalSlug,
      category_id: form.category_id || null,
      category: selectedCategory?.name ?? null,
      description: form.description.trim() || null,
      price: priceNum,
      stock: stockNum,
      unit: form.unit.trim() || 'pcs',
      min_order: minOrderNum,
      is_preorder: form.is_preorder,
      preorder_note: form.is_preorder ? form.preorder_note.trim() || null : null,
      image_url: form.image_url.trim() || null,
      gallery_urls: form.gallery_urls,
      is_active: form.is_active,
      is_featured: form.is_featured,
    };

    setSaving(true);
    try {
      if (form.id) {
        const { data, error: updateError } = await supabase
          .from('products')
          .update(payload)
          .eq('id', form.id)
          .select('*, category:categories(id, name, slug)')
          .single();

        if (updateError) throw new Error(updateError.message);
        const updated = data as unknown as Product;
        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        showToast('Produk berhasil diperbarui.');
      } else {
        const { data, error: insertError } = await supabase
          .from('products')
          .insert(payload)
          .select('*, category:categories(id, name, slug)')
          .single();

        if (insertError) throw new Error(insertError.message);
        const created = data as unknown as Product;
        setProducts((prev) => [created, ...prev]);
        showToast('Produk baru berhasil ditambahkan.');
      }

      setModalOpen(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan produk.';
      setError(
        message.includes('duplicate key')
          ? 'Slug/nama produk sudah digunakan. Silakan ubah slug produk.'
          : message
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Hapus produk "${product.name}"? Tindakan ini tidak dapat dibatalkan.`)) {
      return;
    }

    const supabase = createClient();
    if (!supabase) return;

    setDeletingId(product.id);
    const { error: delError } = await supabase.from('products').delete().eq('id', product.id);
    setDeletingId(null);

    if (delError) {
      alert(`Gagal menghapus produk: ${delError.message}`);
      return;
    }

    setProducts((prev) => prev.filter((p) => p.id !== product.id));
    showToast(`Produk "${product.name}" dihapus.`);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#2B1D14] sm:text-3xl">
            Kelola Produk
          </h1>
          <p className="mt-0.5 text-sm text-[#6B584B]">
            Tambah, ubah harga, stok, pre-order, minimal order, dan foto produk.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#7C3F23] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5E2E18]"
        >
          <Plus className="h-4 w-4" />
          Tambah Produk
        </button>
      </div>

      {toast && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#BFE0C9] bg-[#EBF5EE] px-4 py-3 text-sm text-[#266041]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {toast}
        </div>
      )}

      {/* Filters */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7563]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama produk..."
            className="h-10 w-full rounded-xl border border-[#DFD2C0] bg-white pl-10 pr-3 text-sm focus:border-[#7C3F23] focus:outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-10 rounded-xl border border-[#DFD2C0] bg-white px-3 text-sm text-[#2B1D14] focus:border-[#7C3F23] focus:outline-none"
        >
          <option value="all">Semua Kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Product List */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-[#E5D9C9] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-[#EFE6DA] bg-[#FFFBF5] text-xs font-semibold uppercase tracking-wider text-[#7B6656]">
              <tr>
                <th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3">Harga</th>
                <th className="px-4 py-3">Stok &amp; Min. Order</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3ECE2]">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-[#7B6656]">
                    Belum ada produk sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-[#FFFDF9]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image_url || '/images/products/nastar.svg'}
                          alt={product.name}
                          className="h-12 w-12 shrink-0 rounded-xl border border-[#EAE0D2] object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#2B1D14]">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#7B6656]">
                            {getProductCategoryName(product) ?? 'Tanpa kategori'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#7C3F23]">
                      {formatRupiah(product.price)}
                      <span className="ml-1 text-xs font-normal text-[#7B6656]">
                        / {product.unit}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4F3E32]">
                      <p>
                        Stok:{' '}
                        <strong>
                          {product.is_preorder
                            ? 'Tidak dibatasi (PO)'
                            : product.stock === null
                              ? 'Sesuai pesanan'
                              : `${product.stock} ${product.unit}`}
                        </strong>
                      </p>
                      <p className="text-[#7B6656]">
                        Min. order: {product.min_order} {product.unit}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {product.is_preorder && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF3E3] px-2 py-0.5 text-[11px] font-semibold text-[#9A5A13]">
                            <CalendarClock className="h-3 w-3" />
                            Pre-Order
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            product.is_active
                              ? 'bg-[#EBF5EE] text-[#266041]'
                              : 'bg-[#ECEAE5] text-[#6B584B]'
                          }`}
                        >
                          {product.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2D5C4] bg-white text-[#544235] hover:border-[#7C3F23] hover:text-[#7C3F23]"
                          aria-label={`Ubah ${product.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          disabled={deletingId === product.id}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2D5C4] bg-white text-[#9B2C24] hover:border-[#9B2C24] hover:bg-[#FCECEB] disabled:opacity-50"
                          aria-label={`Hapus ${product.name}`}
                        >
                          {deletingId === product.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Create / Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#2B1D14]/45 p-0 backdrop-blur-xs sm:items-center sm:p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
            <div className="flex items-center justify-between border-b border-[#EFE6DA] pb-3">
              <h2 className="font-serif text-xl font-semibold text-[#2B1D14]">
                {form.id ? 'Ubah Produk' : 'Tambah Produk Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 text-[#6B584B] hover:bg-[#F3E8D9]"
                aria-label="Tutup"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-2xl border border-[#F2C3BF] bg-[#FCECEB] px-4 py-3 text-sm text-[#9B2C24]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-[#3C2B20]">
                    Nama Produk *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        name,
                        slug: prev.id ? prev.slug : slugify(name),
                      }));
                    }}
                    placeholder="Contoh: Nastar Wisman Premium"
                    className="h-10 w-full rounded-xl border border-[#DDD0BF] px-3 text-sm focus:border-[#7C3F23] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#3C2B20]">
                    Slug URL
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                    placeholder="nastar-wisman-premium"
                    className="h-10 w-full rounded-xl border border-[#DDD0BF] px-3 font-mono text-xs focus:border-[#7C3F23] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#3C2B20]">
                    Kategori
                  </label>
                  <select
                    value={form.category_id}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, category_id: e.target.value }))
                    }
                    className="h-10 w-full rounded-xl border border-[#DDD0BF] bg-white px-3 text-sm focus:border-[#7C3F23] focus:outline-none"
                  >
                    <option value="">-- Pilih Kategori --</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#3C2B20]">
                    Harga (Rupiah) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
                    placeholder="115000"
                    className="h-10 w-full rounded-xl border border-[#DDD0BF] px-3 text-sm focus:border-[#7C3F23] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#3C2B20]">
                    Satuan *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.unit}
                    onChange={(e) => setForm((prev) => ({ ...prev, unit: e.target.value }))}
                    placeholder="toples, box, porsi, loyang"
                    className="h-10 w-full rounded-xl border border-[#DDD0BF] px-3 text-sm focus:border-[#7C3F23] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#3C2B20]">
                    Minimal Pemesanan *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.min_order}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, min_order: e.target.value }))
                    }
                    className="h-10 w-full rounded-xl border border-[#DDD0BF] px-3 text-sm focus:border-[#7C3F23] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 flex items-center gap-2 text-sm font-medium text-[#3C2B20]">
                    <input
                      type="checkbox"
                      disabled={form.is_preorder}
                      checked={!form.is_preorder && form.trackStock}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, trackStock: e.target.checked }))
                      }
                      className="rounded accent-[#7C3F23] disabled:opacity-40"
                    />
                    Batasi Stok (Ready Stock)
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={form.is_preorder || !form.trackStock}
                    value={form.is_preorder ? '' : form.stock}
                    onChange={(e) => setForm((prev) => ({ ...prev, stock: e.target.value }))}
                    placeholder={
                      form.is_preorder
                        ? 'Tidak dibatasi untuk pre-order'
                        : form.trackStock
                          ? 'Jumlah stok tersedia'
                          : 'Tidak dibatasi'
                    }
                    className="h-10 w-full rounded-xl border border-[#DDD0BF] px-3 text-sm focus:border-[#7C3F23] focus:outline-none disabled:bg-[#F5EFE6] disabled:text-[#9A8574]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-[#3C2B20]">
                    Deskripsi Produk
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="Ceritakan bahan, berat, isi paket, dan estimasi daya tahan produk..."
                    className="w-full rounded-xl border border-[#DDD0BF] p-3 text-sm focus:border-[#7C3F23] focus:outline-none"
                  />
                </div>

                {/* Pre-order & Visibility Toggles */}
                <div className="space-y-3 rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] p-4 sm:col-span-2">
                  <div className="flex flex-wrap gap-5">
                    <label className="flex items-center gap-2 text-sm font-medium text-[#2B1D14]">
                      <input
                        type="checkbox"
                        checked={form.is_preorder}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            is_preorder: e.target.checked,
                            trackStock: e.target.checked ? false : prev.trackStock,
                          }))
                        }
                        className="h-4 w-4 rounded accent-[#7C3F23]"
                      />
                      Status Pre-Order
                    </label>
                    <label className="flex items-center gap-2 text-sm font-medium text-[#2B1D14]">
                      <input
                        type="checkbox"
                        checked={form.is_active}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, is_active: e.target.checked }))
                        }
                        className="h-4 w-4 rounded accent-[#7C3F23]"
                      />
                      Tampilkan di Katalog
                    </label>
                    <label className="flex items-center gap-2 text-sm font-medium text-[#2B1D14]">
                      <input
                        type="checkbox"
                        checked={form.is_featured}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, is_featured: e.target.checked }))
                        }
                        className="h-4 w-4 rounded accent-[#7C3F23]"
                      />
                      Produk Unggulan
                    </label>
                  </div>

                  {form.is_preorder && (
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#6B584B]">
                        Catatan Pre-Order (opsional)
                      </label>
                      <input
                        type="text"
                        value={form.preorder_note}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, preorder_note: e.target.value }))
                        }
                        placeholder="Contoh: Pre-order H-3 sebelum tanggal pengiriman"
                        className="h-9 w-full rounded-xl border border-[#DDD0BF] bg-white px-3 text-xs focus:border-[#7C3F23] focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* Upload Foto */}
                <div className="sm:col-span-2">
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-sm font-medium text-[#3C2B20]">
                      Foto Produk &amp; Galeri
                    </label>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#C98A3E] bg-[#FDF3E3] px-3 text-xs font-semibold text-[#8F5310] hover:bg-[#FAE7C7] disabled:opacity-60"
                    >
                      {uploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5" />
                      )}
                      {uploading ? 'Mengunggah...' : 'Upload Foto'}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/svg+xml"
                      multiple
                      className="hidden"
                      onChange={(e) => handleUploadImages(e.target.files)}
                    />
                  </div>

                  {form.gallery_urls.length > 0 ? (
                    <div className="flex flex-wrap gap-3">
                      {form.gallery_urls.map((url) => {
                        const isMain = form.image_url === url;
                        return (
                          <div
                            key={url}
                            className={`group relative h-24 w-24 overflow-hidden rounded-xl border-2 ${
                              isMain ? 'border-[#7C3F23]' : 'border-[#E2D5C4]'
                            }`}
                          >
                            <img src={url} alt="Foto produk" className="h-full w-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removeGalleryImage(url)}
                              className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#2B1D14]/80 text-white"
                              aria-label="Hapus foto"
                            >
                              <X className="h-3 w-3" />
                            </button>
                            {isMain ? (
                              <span className="absolute inset-x-0 bottom-0 bg-[#7C3F23]/90 py-0.5 text-center text-[9px] font-semibold text-white">
                                Utama
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setPrimaryImage(url)}
                                className="absolute inset-x-0 bottom-0 bg-[#2B1D14]/70 py-0.5 text-center text-[9px] font-medium text-white opacity-0 transition group-hover:opacity-100"
                              >
                                Jadikan Utama
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="rounded-xl border border-dashed border-[#D8C9B5] bg-[#FFFBF5] px-4 py-4 text-center text-xs text-[#7B6656]">
                      Belum ada foto diunggah. Foto disimpan ke bucket{' '}
                      <code>product-images</code> di Supabase Storage (maks. 5 MB).
                    </p>
                  )}

                  <input
                    type="text"
                    value={form.image_url}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        image_url: val,
                        gallery_urls: val
                          ? Array.from(new Set([val, ...prev.gallery_urls]))
                          : prev.gallery_urls,
                      }));
                    }}
                    placeholder="Atau tempel URL foto langsung (opsional)"
                    className="mt-2 h-9 w-full rounded-xl border border-[#DDD0BF] px-3 text-xs focus:border-[#7C3F23] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#EFE6DA] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 rounded-full border border-[#D8C9B5] px-5 text-sm font-medium text-[#544235] hover:bg-[#F7EFE4]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#7C3F23] px-6 text-sm font-semibold text-white hover:bg-[#5E2E18] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {form.id ? 'Simpan Perubahan' : 'Simpan Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
