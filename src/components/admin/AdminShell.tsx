'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import {
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Tags,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface AdminShellProps {
  adminName: string;
  adminEmail: string | null;
  children: ReactNode;
}

const NAV_ITEMS = [
  { href: '/admin', label: 'Ringkasan', icon: LayoutDashboard, exact: true },
  { href: '/admin/produk', label: 'Produk', icon: Package, exact: false },
  { href: '/admin/pesanan', label: 'Pesanan', icon: ClipboardList, exact: false },
  { href: '/admin/kategori', label: 'Kategori', icon: Tags, exact: false },
];

export function AdminShell({ adminName, adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#F8F3EC] text-[#2B1D14]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-[#E5D9C9] bg-[#FFFBF5] px-4 lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFD2C0] bg-white"
            aria-label="Buka menu admin"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-serif text-lg font-semibold">Admin Garasikue</span>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#7C3F23]"
        >
          Toko <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </header>

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#2B1D14]/40 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#E5D9C9] bg-[#FFFBF5] transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#EFE6DA] px-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7C3F23] font-serif text-lg font-semibold text-white">
              G
            </span>
            <div className="leading-tight">
              <p className="font-serif text-lg font-semibold text-[#2B1D14]">Garasikue</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A6329]">
                Panel Admin
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-[#6B584B] lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-[#7C3F23] text-white shadow-xs'
                    : 'text-[#544235] hover:bg-[#F3E8D9] hover:text-[#2B1D14]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}

          <div className="my-3 h-px bg-[#EFE6DA]" />

          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#544235] hover:bg-[#F3E8D9]"
          >
            <ExternalLink className="h-4 w-4" />
            Lihat Katalog Toko
          </Link>
        </nav>

        <div className="border-t border-[#EFE6DA] p-4">
          <p className="truncate text-sm font-semibold text-[#2B1D14]">{adminName}</p>
          {adminEmail && (
            <p className="truncate text-xs text-[#7B6656]">{adminEmail}</p>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-[#DFD2C0] bg-white text-xs font-semibold text-[#9B2C24] transition hover:border-[#9B2C24] hover:bg-[#FCECEB]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar Admin
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</div>
      </main>
    </div>
  );
}
