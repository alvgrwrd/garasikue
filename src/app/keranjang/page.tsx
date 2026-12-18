import type { Metadata } from 'next';
import { CartPageClient } from '@/components/cart/CartPageClient';
import { getAuthSession } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Keranjang Belanja | Garasikue',
};

export default async function CartPage() {
  const { user } = await getAuthSession();
  return <CartPageClient isAuthenticated={Boolean(user)} />;
}
