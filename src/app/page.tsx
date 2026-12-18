import Link from 'next/link';
import { AlertTriangle, CalendarClock, MessageCircle, Sparkles, Truck } from 'lucide-react';
import { CatalogClient } from '@/components/catalog/CatalogClient';
import { getActiveProducts, getCategories } from '@/lib/queries';
import { buildGeneralWhatsAppUrl } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ akses?: string }>;
}) {
  const { akses } = await searchParams;
  const [{ categories }, { products }] = await Promise.all([
    getCategories(),
    getActiveProducts(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-7">
      {akses === 'ditolak' && (
        <div
          className="mb-5 flex items-center gap-2.5 rounded-2xl border border-[#F2C3BF] bg-[#FCECEB] px-4 py-3 text-sm text-[#9B2C24]"
          role="alert"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            Akses ke halaman admin ditolak. Hanya akun dengan role <strong>admin</strong> pada
            tabel <code>profiles</code> yang dapat masuk ke <code>/admin</code>.
          </span>
        </div>
      )}

      {/* Hero Editorial Banner */}
      <section className="relative overflow-hidden rounded-[28px] border border-[#E6D7C3] bg-[#F6ECDD] shadow-[0_12px_36px_rgba(68,42,20,0.06)]">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="relative z-10 p-6 sm:p-10 md:col-span-6 lg:p-12">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6CCA2] bg-[#FFF8EB] px-3.5 py-1 text-xs font-semibold text-[#945614]">
              <Sparkles className="h-3.5 w-3.5" />
              Dapur Rumahan · Sistem Pre-Order
            </span>
            <h1 className="mt-4 font-serif text-3xl font-semibold leading-[1.15] tracking-tight text-[#2B1D14] sm:text-4xl lg:text-[2.75rem]">
              Kue Lebaran, Jajanan Pasar &amp; Catering Hangat dari Garasikue
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#5C4A3D] sm:text-base">
              Dipanggang dan dimasak segar sesuai pesanan. Pilih menu favorit Anda, atur
              jadwal pengambilan atau pengiriman, lalu konfirmasi mudah lewat WhatsApp.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#katalog"
                className="inline-flex h-11 items-center justify-center rounded-full bg-[#7C3F23] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5E2E18]"
              >
                Lihat Katalog
              </a>
              <a
                href={buildGeneralWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#D4C1A8] bg-white px-5 text-sm font-semibold text-[#2B1D14] transition hover:border-[#256D43] hover:text-[#256D43]"
              >
                <MessageCircle className="h-4 w-4 text-[#256D43]" />
                Tanya Pre-Order
              </a>
            </div>
          </div>

          <div className="relative h-56 w-full sm:h-72 md:col-span-6 md:h-full md:min-h-[360px]">
            <img
              src="/images/hero-bakery.svg"
              alt="Aneka kue Lebaran, hampers, dan jajanan pasar Garasikue"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Value Strip */}
      <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-start gap-3 rounded-2xl border border-[#EAE0D2] bg-white p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF3E3] text-[#9A5A13]">
            <CalendarClock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#2B1D14]">Jadwal Fleksibel</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-[#6B584B]">
              Pesan jauh hari untuk momen Lebaran, rapat kantor, atau arisan keluarga.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-[#EAE0D2] bg-white p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF5EE] text-[#266041]">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#2B1D14]">Ambil atau Diantar</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-[#6B584B]">
              Pilih ambil sendiri di dapur atau diantar ke lokasi (ongkir via WA).
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-[#EAE0D2] bg-white p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4E9DA] text-[#7C3F23]">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#2B1D14]">Konfirmasi Cepat</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-[#6B584B]">
              Pesanan tersimpan rapi di{' '}
              <Link href="/pesanan" className="font-medium text-[#7C3F23] underline">
                Pesanan Saya
              </Link>{' '}
              &amp; terhubung ke WhatsApp.
            </p>
          </div>
        </div>
      </section>

      {/* Main Catalog */}
      <div className="mt-10 sm:mt-12">
        <CatalogClient products={products} categories={categories} />
      </div>
    </div>
  );
}
