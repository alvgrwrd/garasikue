import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/auth/AuthForm';
import { getAuthSession } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Login Admin | Garasikue',
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const { user, profile, isConfigured } = await getAuthSession();

  const safeNext =
    next && next.startsWith('/admin') && !next.startsWith('//') ? next : '/admin';

  if (user && profile?.role === 'admin') {
    redirect(safeNext);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <AuthForm
        mode="login"
        nextPath={safeNext}
        isConfigured={isConfigured}
        adminOnly
        initialError={
          user && profile?.role !== 'admin'
            ? 'Akun yang sedang login bukan akun admin. Silakan masuk dengan akun yang memiliki role "admin" di tabel profiles.'
            : null
        }
      />
    </div>
  );
}
