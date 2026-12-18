import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { OrderConfirmationCard } from '@/components/orders/OrderConfirmationCard';
import { getAuthSession } from '@/lib/auth';
import { getOrderByNumberForUser } from '@/lib/queries';

export const metadata: Metadata = {
  title: 'Konfirmasi Pesanan | Garasikue',
};

export default async function OrderConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ nomor?: string }>;
}) {
  const { nomor } = await searchParams;
  const { user, isConfigured } = await getAuthSession();

  if (isConfigured && !user) {
    redirect(`/masuk?next=${encodeURIComponent(`/pesanan/konfirmasi?nomor=${nomor ?? ''}`)}`);
  }

  if (!nomor || !user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-serif text-2xl font-semibold text-[#2B1D14]">
          Pesanan tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-[#6B584B]">
          Periksa kembali nomor pesanan Anda di halaman Pesanan Saya.
        </p>
        <Link
          href="/pesanan"
          className="mt-5 inline-flex h-11 items-center rounded-full bg-[#7C3F23] px-6 text-sm font-semibold text-white"
        >
          Buka Pesanan Saya
        </Link>
      </div>
    );
  }

  const order = await getOrderByNumberForUser(nomor, user.id);

  if (!order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-serif text-2xl font-semibold text-[#2B1D14]">
          Pesanan tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-[#6B584B]">
          Nomor pesanan <strong>{nomor}</strong> tidak tersedia pada akun ini.
        </p>
        <Link
          href="/pesanan"
          className="mt-5 inline-flex h-11 items-center rounded-full bg-[#7C3F23] px-6 text-sm font-semibold text-white"
        >
          Lihat Pesanan Saya
        </Link>
      </div>
    );
  }

  return <OrderConfirmationCard order={order} />;
}
