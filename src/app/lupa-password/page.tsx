import type { Metadata } from 'next';
import { AuthForm } from '@/components/auth/AuthForm';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export const metadata: Metadata = {
  title: 'Lupa Password | Garasikue',
};

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <AuthForm mode="forgot" isConfigured={isSupabaseConfigured()} />
    </div>
  );
}
