import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isSupabaseConfigured } from './config';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  if (!isSupabaseConfigured()) {
    return supabaseResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Wajib memanggil getUser() agar token sesi selalu terverifikasi & disegarkan
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Lindungi rute yang wajib login
  const requiresAuth =
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/pesanan') ||
    pathname.startsWith('/admin');

  if (requiresAuth && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = pathname.startsWith('/admin') ? '/admin/login' : '/masuk';
    loginUrl.searchParams.set('next', pathname + request.nextUrl.search);
    if (pathname === '/admin/login') {
      return supabaseResponse;
    }
    return NextResponse.redirect(loginUrl);
  }

  // Untuk semua halaman /admin selain /admin/login, cek role di tabel profiles
  if (pathname.startsWith('/admin') && pathname !== '/admin/login' && user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (profile?.role !== 'admin') {
      const deniedUrl = request.nextUrl.clone();
      deniedUrl.pathname = '/';
      deniedUrl.searchParams.set('akses', 'ditolak');
      return NextResponse.redirect(deniedUrl);
    }
  }

  return supabaseResponse;
}
