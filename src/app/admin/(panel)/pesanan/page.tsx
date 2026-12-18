import type { Metadata } from 'next';
import { AdminOrdersClient } from '@/components/admin/AdminOrdersClient';
import { createClient } from '@/lib/supabase/server';
import type { Order } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Kelola Pesanan | Admin Garasikue',
};

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  const { data } = await supabase!
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });

  return <AdminOrdersClient initialOrders={(data ?? []) as unknown as Order[]} />;
}
