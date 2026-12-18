import { Info } from 'lucide-react';

export function DemoBanner() {
  return (
    <div className="border-b border-[#EED3A1] bg-[#FDF3E3] px-4 py-2.5 text-xs text-[#7E4910]">
      <div className="mx-auto flex max-w-6xl items-start gap-2 sm:items-center sm:justify-center">
        <Info className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
        <p className="leading-snug">
          <strong>Mode Pratinjau:</strong> Katalog menampilkan data contoh karena{' '}
          <code className="rounded bg-[#F5E1BE] px-1 py-0.5 font-mono text-[11px]">
            .env.local
          </code>{' '}
          Supabase belum diatur. Hubungkan Supabase &amp; jalankan{' '}
          <code className="rounded bg-[#F5E1BE] px-1 py-0.5 font-mono text-[11px]">
            supabase/schema.sql
          </code>{' '}
          untuk mengaktifkan login, checkout ke database, dan panel admin.
        </p>
      </div>
    </div>
  );
}
