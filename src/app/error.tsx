'use client';

import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCECEB] text-[#9B2C24]">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h1 className="mt-4 font-serif text-2xl font-semibold text-[#2B1D14]">
        Terjadi kesalahan memuat halaman
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#6B584B]">
        {error.message || 'Mohon maaf, terjadi gangguan sementara. Silakan coba lagi.'}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#7C3F23] px-6 text-sm font-semibold text-white hover:bg-[#5E2E18]"
        >
          <RotateCcw className="h-4 w-4" />
          Coba Lagi
        </button>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full border border-[#D8C9B5] bg-white px-6 text-sm font-semibold text-[#2B1D14] hover:border-[#7C3F23]"
        >
          Kembali ke Katalog
        </Link>
      </div>
    </div>
  );
}
