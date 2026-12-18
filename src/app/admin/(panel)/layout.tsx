import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/AdminShell';
import { getAuthSession } from '@/lib/auth';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const { user, profile, isConfigured } = await getAuthSession();

  if (!isConfigured) {
    return (
      <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDF3E3] text-[#9A5A13]">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-semibold text-[#2B1D14]">
          Panel Admin Memerlukan Supabase
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#6B584B]">
          Demi keamanan, akses <code>/admin</code> hanya aktif setelah Supabase terhubung
          di <code>.env.local</code> dan skema <code>supabase/schema.sql</code> dijalankan.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-[#7C3F23] px-6 text-sm font-semibold text-white"
        >
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  if (!user) {
    redirect('/admin/login?next=/admin');
  }

  if (profile?.role !== 'admin') {
    redirect('/?akses=ditolak');
  }

  return (
    <AdminShell
      adminName={profile.full_name || 'Admin Garasikue'}
      adminEmail={user.email ?? null}
    >
      {children}
    </AdminShell>
  );
}
