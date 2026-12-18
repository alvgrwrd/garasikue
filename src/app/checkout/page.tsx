import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { CheckoutClient } from '@/components/checkout/CheckoutClient';
import { getAuthSession } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Checkout | Garasikue',
};

export default async function CheckoutPage() {
  const { user, profile, isConfigured } = await getAuthSession();

  if (isConfigured && !user) {
    redirect('/masuk?next=/checkout');
  }

  return (
    <CheckoutClient
      profile={profile}
      userEmail={user?.email ?? null}
      isConfigured={isConfigured}
    />
  );
}
