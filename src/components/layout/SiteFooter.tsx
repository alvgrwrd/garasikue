'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { buildGeneralWhatsAppUrl } from '@/lib/whatsapp';

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    return null;
  }

  return (
    <footer className="mt-16 border-t border-[#E6D9C7] bg-[#F5ECE0]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7C3F23] text-white">
                <span className="font-serif text-lg font-semibold leading-none">G</span>
              </span>
              <span className="font-serif text-xl font-semibold text-[#2B1D14]">
                Garasikue
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#6B584B]">
              Dapur rumahan untuk kue Lebaran, jajanan pasar segar, catering box, dan
              hampers hantaran istimewa. Dibuat sesuai pesanan dengan bahan pilihan.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7C3F23]">
              Navigasi
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#544235]">
              <li>
                <Link href="/" className="hover:text-[#7C3F23]">
                  Katalog Produk
                </Link>
              </li>
              <li>
                <Link href="/keranjang" className="hover:text-[#7C3F23]">
                  Keranjang Belanja
                </Link>
              </li>
              <li>
                <Link href="/pesanan" className="hover:text-[#7C3F23]">
                  Pesanan Saya
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#7C3F23]">
                  Portal Admin
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7C3F23]">
              Informasi Pemesanan
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#544235]">
              Sebagian besar menu dibuat sistem <strong className="font-semibold">pre-order</strong>.
              Ongkir untuk pengiriman diantar akan dikonfirmasi admin melalui WhatsApp setelah
              pesanan tercatat.
            </p>
            <a
              href={buildGeneralWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#256D43] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1C5734]"
            >
              <MessageCircle className="h-4 w-4" />
              Chat WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[#E1D2BE] pt-6 text-xs text-[#7B6656] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Garasikue. Dibuat dengan hangat dari dapur kami.</p>
          <p>Pembayaran &amp; ongkir dikonfirmasi melalui WhatsApp resmi Garasikue.</p>
        </div>
      </div>
    </footer>
  );
}
