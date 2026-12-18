import type { Metadata, Viewport } from 'next';
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google';
import { CartProvider } from '@/components/cart/CartContext';
import { DemoBanner } from '@/components/layout/DemoBanner';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { getAuthSession } from '@/lib/auth';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-fraunces',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Garasikue — Kue Lebaran, Jajanan Pasar & Catering Pre-Order',
  description:
    'Katalog online dan pemesanan pre-order kue Lebaran, jajanan pasar segar, snack box, catering, dan hampers rumahan dari Garasikue.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#7C3F23',
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user, profile, isConfigured } = await getAuthSession();

  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${fraunces.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[#FFFBF5] text-[#2B1D14]">
        <CartProvider>
          {!isConfigured && <DemoBanner />}
          <SiteHeader userEmail={user?.email ?? null} profile={profile} />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </CartProvider>
      </body>
    </html>
  );
}
