import type { Metadata } from 'next';
import { AdminCategoriesClient } from '@/components/admin/AdminCategoriesClient';
import { createClient } from '@/lib/supabase/server';
import type { Category } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Kelola Kategori | Admin Garasikue',
};

export default async function AdminCategoriesPage() {
  const supabase = await createClient();
  const { data } = await supabase!
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  return <AdminCategoriesClient initialCategories={(data ?? []) as Category[]} />;
}
