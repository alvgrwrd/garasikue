'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ClipboardList,
  LogOut,
  Menu,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useCart } from '@/components/cart/CartContext';
import { createClient } from '@/lib/supabase/client';
import type { Profile } from '@/lib/types';

interface SiteHeaderProps {
  userEmail: string | null;
  profile: Profile | null;
}

export function SiteHeader({ userEmail, profile }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems, hydrated } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const isAdmin = profile?.role === 'admin';
  const displayName =
    profile?.full_name?.trim() || userEmail?.split('@')[0] || 'Akun Saya';

  const handleSignOut = async () => {
    setSigningOut(true);
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setMenuOpen(false);
    router.push('/');
    router.refresh();
    setSigningOut(false);
  };

  // Jangan tampilkan header toko pada sub-halaman panel admin
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAE0D2] bg-[#FFFBF5]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 focus:outline-none"
          aria-label="Garasikue Beranda"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7C3F23] text-[#FFFBF5] shadow-sm">
            <span className="font-serif text-lg font-semibold leading-none">G</span>
          </span>
          <div className="flex flex-col leading-tight">
            <span className="font-serif text-xl font-semibold tracking-tight text-[#2B1D14]">
              Garasikue
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#8C6D56]">
              Kue &amp; Catering
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          <Link
            href="/"
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              pathname === '/' || pathname.startsWith('/produk')
                ? 'bg-[#F3E8D9] text-[#5E2E18]'
                : 'text-[#5C4A3D] hover:bg-[#F7EFE4] hover:text-[#2B1D14]'
            }`}
          >
            Katalog
          </Link>
          <Link
            href="/pesanan"
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              pathname.startsWith('/pesanan')
                ? 'bg-[#F3E8D9] text-[#5E2E18]'
                : 'text-[#5C4A3D] hover:bg-[#F7EFE4] hover:text-[#2B1D14]'
            }`}
          >
            Pesanan Saya
          </Link>
          {isAdmin && (
            <Link
              href="/admin"
              className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-[#7C3F23] transition hover:bg-[#F3E8D9]"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
          )}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/keranjang"
            className="relative flex h-10 items-center gap-2 rounded-full border border-[#E2D5C4] bg-white px-3.5 text-sm font-medium text-[#2B1D14] shadow-xs transition hover:border-[#C98A3E] hover:bg-[#FFF9F0]"
            aria-label={`Keranjang belanja${hydrated && totalItems > 0 ? `, ${totalItems} jenis produk` : ''}`}
          >
            <ShoppingBag className="h-4 w-4 text-[#7C3F23]" />
            <span className="hidden sm:inline">Keranjang</span>
            {hydrated && totalItems > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#7C3F23] px-1.5 text-[11px] font-semibold text-white">
                {totalItems}
              </span>
            )}
          </Link>

          {/* Desktop Auth */}
          <div className="hidden items-center gap-2 md:flex">
            {userEmail ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/pesanan"
                  className="flex h-10 max-w-44 items-center gap-2 rounded-full border border-[#E2D5C4] bg-white px-3.5 text-sm font-medium text-[#3C2B20] transition hover:border-[#C98A3E]"
                  title={userEmail}
                >
                  <User className="h-4 w-4 shrink-0 text-[#7C3F23]" />
                  <span className="truncate">{displayName}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E2D5C4] bg-white text-[#6B584B] transition hover:border-[#9B2C24] hover:text-[#9B2C24] disabled:opacity-50"
                  aria-label="Keluar"
                  title="Keluar"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/masuk"
                className="flex h-10 items-center rounded-full bg-[#7C3F23] px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#5E2E18]"
              >
                Masuk
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E2D5C4] bg-white text-[#2B1D14] md:hidden"
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-[#EAE0D2] bg-[#FFFBF5] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#2B1D14] hover:bg-[#F3E8D9]"
            >
              <ShoppingBag className="h-4 w-4 text-[#7C3F23]" />
              Katalog Produk
            </Link>
            <Link
              href="/pesanan"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#2B1D14] hover:bg-[#F3E8D9]"
            >
              <ClipboardList className="h-4 w-4 text-[#7C3F23]" />
              Pesanan Saya
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#7C3F23] hover:bg-[#F3E8D9]"
              >
                <ShieldCheck className="h-4 w-4" />
                Panel Admin
              </Link>
            )}
            <div className="my-2 h-px bg-[#EAE0D2]" />
            {userEmail ? (
              <>
                <div className="px-3 py-1.5 text-xs text-[#6B584B]">
                  Masuk sebagai <span className="font-semibold text-[#2B1D14]">{displayName}</span>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-[#9B2C24] hover:bg-[#FCECEB] disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" />
                  {signingOut ? 'Keluar...' : 'Keluar Akun'}
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href="/masuk"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-11 items-center justify-center rounded-xl bg-[#7C3F23] text-sm font-semibold text-white"
                >
                  Masuk
                </Link>
                <Link
                  href="/daftar"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-11 items-center justify-center rounded-xl border border-[#D8C9B5] bg-white text-sm font-semibold text-[#2B1D14]"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
