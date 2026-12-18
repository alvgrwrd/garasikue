import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/auth/AuthForm';
import { getAuthSession } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Masuk | Garasikue',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const { user, isConfigured } = await getAuthSession();

  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : '/';
  if (user) {
    redirect(safeNext);
  }

  const initialError =
    error === 'auth_callback'
      ? 'Sesi login Google atau verifikasi email tidak dapat diproses. Silakan coba lagi.'
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <AuthForm
        mode="login"
        nextPath={safeNext}
        isConfigured={isConfigured}
        initialError={initialError}
      />
    </div>
  );
}
