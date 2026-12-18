import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/auth/AuthForm';
import { getAuthSession } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Daftar Akun | Garasikue',
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const { user, isConfigured } = await getAuthSession();

  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : '/';
  if (user) {
    redirect(safeNext);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <AuthForm mode="register" nextPath={safeNext} isConfigured={isConfigured} />
    </div>
  );
}
