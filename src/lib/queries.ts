import { getProductCategoryName, getProductCategorySlug } from './format';
import { SAMPLE_CATEGORIES, SAMPLE_PRODUCTS } from './sample-data';
import { createClient } from './supabase/server';
import type { Category, Order, Product } from './types';

export async function getCategories(): Promise<{ categories: Category[]; isDemo: boolean }> {
  const supabase = await createClient();
  if (!supabase) {
    return { categories: SAMPLE_CATEGORIES, isDemo: true };
  }

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (error || !data) {
    return { categories: [], isDemo: false };
  }

  return { categories: data as Category[], isDemo: false };
}

export async function getActiveProducts(options?: {
  categorySlug?: string;
  search?: string;
}): Promise<{ products: Product[]; isDemo: boolean }> {
  const supabase = await createClient();
  const categorySlug = options?.categorySlug?.trim() || '';
  const search = options?.search?.trim().toLowerCase() || '';

  if (!supabase) {
    let list = SAMPLE_PRODUCTS.filter((p) => p.is_active);
    if (categorySlug && categorySlug !== 'semua') {
      list = list.filter((p) => getProductCategorySlug(p) === categorySlug);
    }
    if (search) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          (p.description ?? '').toLowerCase().includes(search) ||
          (getProductCategoryName(p) ?? '').toLowerCase().includes(search)
      );
    }
    return { products: list, isDemo: true };
  }

  let query = supabase
    .from('products')
    .select('*, category:categories(id, name, slug)')
    .eq('is_active', true)
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false });

  if (search) {
    const safeTerm = search.replace(/[%_,]/g, ' ');
    query = query.or(`name.ilike.%${safeTerm}%,description.ilike.%${safeTerm}%`);
  }

  const { data, error } = await query;
  if (error || !data) {
    return { products: [], isDemo: false };
  }

  let products = data as unknown as Product[];
  if (categorySlug && categorySlug !== 'semua') {
    products = products.filter((p) => getProductCategorySlug(p) === categorySlug);
  }

  return { products, isDemo: false };
}

export async function getProductBySlug(
  slug: string
): Promise<{ product: Product | null; isDemo: boolean }> {
  const supabase = await createClient();

  if (!supabase) {
    const found = SAMPLE_PRODUCTS.find((p) => p.slug === slug && p.is_active) ?? null;
    return { product: found, isDemo: true };
  }

  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(id, name, slug)')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();

  if (error || !data) {
    return { product: null, isDemo: false };
  }

  return { product: data as unknown as Product, isDemo: false };
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data as unknown as Order[];
}

export async function getOrderByNumberForUser(
  orderNumber: string,
  userId: string
): Promise<Order | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('order_number', orderNumber)
    .eq('user_id', userId)
    .maybeSingle();

  if (error || !data) return null;
  return data as unknown as Order;
}
