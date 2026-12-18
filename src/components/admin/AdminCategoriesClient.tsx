'use client';

import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Plus, Trash2 } from 'lucide-react';
import { slugify } from '@/lib/format';
import { createClient } from '@/lib/supabase/client';
import type { Category } from '@/lib/types';

interface AdminCategoriesClientProps {
  initialCategories: Category[];
}

export function AdminCategoriesClient({ initialCategories }: AdminCategoriesClientProps) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanName = name.trim();
    if (cleanName.length < 2) {
      setError('Nama kategori wajib diisi.');
      return;
    }

    const supabase = createClient();
    if (!supabase) return;

    setSaving(true);
    const { data, error: insertError } = await supabase
      .from('categories')
      .insert({
        name: cleanName,
        slug: slugify(cleanName),
        description: description.trim() || null,
        sort_order: parseInt(sortOrder, 10) || 0,
      })
      .select('*')
      .single();
    setSaving(false);

    if (insertError) {
      setError(
        insertError.message.includes('duplicate')
          ? 'Kategori dengan nama tersebut sudah ada.'
          : insertError.message
      );
      return;
    }

    setCategories((prev) =>
      [...prev, data as Category].sort((a, b) => a.sort_order - b.sort_order)
    );
    setName('');
    setDescription('');
    setSortOrder('0');
    setToast('Kategori berhasil ditambahkan.');
    setTimeout(() => setToast(null), 3000);
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`Hapus kategori "${cat.name}"?`)) return;
    const supabase = createClient();
    if (!supabase) return;

    const { error: delError } = await supabase.from('categories').delete().eq('id', cat.id);
    if (delError) {
      setError(delError.message);
      return;
    }

    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    setToast(`Kategori "${cat.name}" dihapus.`);
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-[#2B1D14] sm:text-3xl">
          Kelola Kategori
        </h1>
        <p className="mt-0.5 text-sm text-[#6B584B]">
          Kategori tampil sebagai filter pada halaman katalog pembeli.
        </p>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#BFE0C9] bg-[#EBF5EE] px-4 py-3 text-sm text-[#266041]">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#F2C3BF] bg-[#FCECEB] px-4 py-3 text-sm text-[#9B2C24]">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      <form
        onSubmit={handleAdd}
        className="grid gap-3 rounded-2xl border border-[#E5D9C9] bg-white p-5 shadow-xs sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-4">
          <label className="mb-1 block text-xs font-medium text-[#544235]">
            Nama Kategori *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Kue Basah"
            className="h-10 w-full rounded-xl border border-[#DDD0BF] px-3 text-sm focus:border-[#7C3F23] focus:outline-none"
          />
        </div>
        <div className="sm:col-span-4">
          <label className="mb-1 block text-xs font-medium text-[#544235]">
            Deskripsi (opsional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Keterangan singkat kategori"
            className="h-10 w-full rounded-xl border border-[#DDD0BF] px-3 text-sm focus:border-[#7C3F23] focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-[#544235]">
            Urutan
          </label>
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="h-10 w-full rounded-xl border border-[#DDD0BF] px-3 text-sm focus:border-[#7C3F23] focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#7C3F23] text-sm font-semibold text-white hover:bg-[#5E2E18] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Tambah
          </button>
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-[#E5D9C9] bg-white shadow-xs">
        <ul className="divide-y divide-[#F3ECE2]">
          {categories.map((cat) => (
            <li
              key={cat.id}
              className="flex items-center justify-between gap-4 px-5 py-4"
            >
              <div>
                <p className="font-semibold text-[#2B1D14]">
                  {cat.name}{' '}
                  <span className="ml-1.5 font-mono text-xs font-normal text-[#8C7563]">
                    /{cat.slug}
                  </span>
                </p>
                {cat.description && (
                  <p className="mt-0.5 text-xs text-[#6B584B]">{cat.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleDelete(cat)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2D5C4] text-[#9B2C24] hover:border-[#9B2C24] hover:bg-[#FCECEB]"
                aria-label={`Hapus ${cat.name}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
