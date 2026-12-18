import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <p className="font-serif text-5xl font-semibold text-[#C98A3E]">404</p>
      <h1 className="mt-3 font-serif text-2xl font-semibold text-[#2B1D14]">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-2 text-sm text-[#6B584B]">
        Menu atau halaman yang Anda cari mungkin sudah dipindahkan atau tidak tersedia.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex h-11 items-center rounded-full bg-[#7C3F23] px-6 text-sm font-semibold text-white hover:bg-[#5E2E18]"
      >
        Kembali ke Katalog Garasikue
      </Link>
    </div>
  );
}
