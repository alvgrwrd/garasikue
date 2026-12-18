import type { Metadata } from 'next';
import { AuthForm } from '@/components/auth/AuthForm';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export const metadata: Metadata = {
  title: 'Reset Kata Sandi | Garasikue',
};

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <AuthForm mode="reset" isConfigured={isSupabaseConfigured()} />
    </div>
  );
}
