import type { Metadata } from 'next';
import { AdminProductsClient } from '@/components/admin/AdminProductsClient';
import { createClient } from '@/lib/supabase/server';
import type { Category, Product } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Kelola Produk | Admin Garasikue',
};

export default async function AdminProductsPage() {
  const supabase = await createClient();

  const [{ data: productsData }, { data: categoriesData }] = await Promise.all([
    supabase!
      .from('products')
      .select('*, category:categories(id, name, slug)')
      .order('created_at', { ascending: false }),
    supabase!
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
  ]);

  return (
    <AdminProductsClient
      initialProducts={(productsData ?? []) as unknown as Product[]}
      categories={(categoriesData ?? []) as Category[]}
    />
  );
}
