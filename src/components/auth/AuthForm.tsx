'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, Mail } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getSiteUrl } from '@/lib/supabase/config';

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

interface AuthFormProps {
  mode: AuthMode;
  nextPath?: string;
  isConfigured: boolean;
  adminOnly?: boolean;
  initialError?: string | null;
}

export function AuthForm({
  mode,
  nextPath = '/',
  isConfigured,
  adminOnly = false,
  initialError = null,
}: AuthFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [success, setSuccess] = useState<string | null>(null);

  // Pastikan redirect URL hanya path internal yang aman
  const safeNext =
    nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//')
      ? nextPath
      : adminOnly
        ? '/admin'
        : '/';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!isConfigured) {
      setError(
        'Supabase belum terhubung. Lengkapi file .env.local terlebih dahulu untuk mengaktifkan autentikasi.'
      );
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setError('Konfigurasi Supabase tidak valid.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          throw new Error(
            signInError.message.toLowerCase().includes('invalid')
              ? 'Email atau kata sandi salah. Silakan periksa kembali.'
              : signInError.message
          );
        }

        if (adminOnly && data.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', data.user.id)
            .maybeSingle();

          if (profile?.role !== 'admin') {
            await supabase.auth.signOut();
            throw new Error(
              'Akun ini tidak memiliki akses admin. Pastikan kolom role pada tabel profiles bernilai "admin".'
            );
          }
        }

        router.push(safeNext);
        router.refresh();
        return;
      }

      if (mode === 'register') {
        if (fullName.trim().length < 2) {
          throw new Error('Nama lengkap wajib diisi minimal 2 karakter.');
        }
        if (password.length < 6) {
          throw new Error('Kata sandi minimal 6 karakter.');
        }
        if (password !== confirmPassword) {
          throw new Error('Konfirmasi kata sandi tidak cocok.');
        }

        const redirectTo = `${getSiteUrl()}/auth/callback?next=${encodeURIComponent(safeNext)}`;
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: redirectTo,
            data: { full_name: fullName.trim() },
          },
        });

        if (signUpError) {
          throw new Error(
            signUpError.message.toLowerCase().includes('already')
              ? 'Email ini sudah terdaftar. Silakan masuk atau gunakan Lupa Password.'
              : signUpError.message
          );
        }

        if (data.session) {
          router.push(safeNext);
          router.refresh();
          return;
        }

        setSuccess(
          'Pendaftaran berhasil! Silakan periksa kotak masuk email Anda untuk konfirmasi akun sebelum masuk.'
        );
        return;
      }

      if (mode === 'forgot') {
        const redirectTo = `${getSiteUrl()}/auth/callback?next=/reset-password`;
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo }
        );
        if (resetError) {
          throw new Error(resetError.message);
        }
        setSuccess(
          'Link reset kata sandi telah dikirim ke email Anda. Silakan cek kotak masuk atau folder spam.'
        );
        return;
      }

      if (mode === 'reset') {
        if (password.length < 6) {
          throw new Error('Kata sandi baru minimal 6 karakter.');
        }
        if (password !== confirmPassword) {
          throw new Error('Konfirmasi kata sandi baru tidak cocok.');
        }
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) {
          throw new Error(updateError.message);
        }
        setSuccess('Kata sandi berhasil diperbarui! Mengarahkan ke beranda...');
        setTimeout(() => {
          router.push('/');
          router.refresh();
        }, 1200);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    if (!isConfigured) {
      setError(
        'Supabase belum terhubung. Lengkapi file .env.local untuk mengaktifkan Login dengan Google.'
      );
      return;
    }

    const supabase = createClient();
    if (!supabase) return;

    setGoogleLoading(true);
    const redirectTo = `${getSiteUrl()}/auth/callback?next=${encodeURIComponent(safeNext)}`;
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
      },
    });

    if (oauthError) {
      setError(oauthError.message);
      setGoogleLoading(false);
    }
  };

  const headings: Record<AuthMode, { title: string; subtitle: string }> = {
    login: {
      title: adminOnly ? 'Masuk Panel Admin' : 'Masuk ke Garasikue',
      subtitle: adminOnly
        ? 'Akses khusus pengelola Garasikue berdasarkan role admin.'
        : 'Masuk untuk melanjutkan checkout dan memantau status pesanan Anda.',
    },
    register: {
      title: 'Daftar Akun Pembeli',
      subtitle: 'Buat akun agar pesanan tersimpan rapi dan mudah dikonfirmasi.',
    },
    forgot: {
      title: 'Lupa Kata Sandi',
      subtitle: 'Masukkan email terdaftar, kami akan mengirimkan tautan reset.',
    },
    reset: {
      title: 'Buat Kata Sandi Baru',
      subtitle: 'Masukkan kata sandi baru minimal 6 karakter.',
    },
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-[#EAE0D2] bg-white p-6 shadow-[0_12px_40px_rgba(68,42,20,0.06)] sm:p-8">
      <div className="text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7C3F23] font-serif text-2xl font-semibold text-white shadow-sm">
          G
        </span>
        <h1 className="mt-4 font-serif text-2xl font-semibold text-[#2B1D14]">
          {headings[mode].title}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#6B584B]">
          {headings[mode].subtitle}
        </p>
      </div>

      {!isConfigured && (
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#F0D5A8] bg-[#FDF3E3] px-4 py-3 text-xs leading-relaxed text-[#8A5010]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Supabase belum dikonfigurasi. Salin <code>.env.example</code> menjadi{' '}
            <code>.env.local</code> dan isi URL serta Anon Key Supabase Anda.
          </span>
        </div>
      )}

      {error && (
        <div
          className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#F2C3BF] bg-[#FCECEB] px-4 py-3 text-sm text-[#9B2C24]"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#BFE0C9] bg-[#EBF5EE] px-4 py-3 text-sm text-[#266041]"
          role="status"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Tombol Google OAuth untuk pembeli */}
      {!adminOnly && (mode === 'login' || mode === 'register') && (
        <>
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading || loading}
            className="mt-6 flex h-11 w-full items-center justify-center gap-3 rounded-full border border-[#DFD2C0] bg-[#FFFDF9] px-4 text-sm font-semibold text-[#2B1D14] transition hover:border-[#C98A3E] hover:bg-[#FFF8EE] disabled:opacity-60"
          >
            {googleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#7C3F23]" />
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
                />
                <path
                  fill="#34A853"
                  d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09Z"
                />
                <path
                  fill="#EA4335"
                  d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
                />
              </svg>
            )}
            {mode === 'login' ? 'Masuk dengan Google' : 'Daftar dengan Google'}
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#EAE0D2]" />
            <span className="text-xs font-medium uppercase tracking-wider text-[#9A8574]">
              atau email
            </span>
            <div className="h-px flex-1 bg-[#EAE0D2]" />
          </div>
        </>
      )}

      <form onSubmit={handleSubmit} className={`space-y-4 ${adminOnly || mode === 'forgot' || mode === 'reset' ? 'mt-6' : ''}`}>
        {mode === 'register' && (
          <div>
            <label htmlFor="fullName" className="mb-1.5 block text-sm font-medium text-[#3C2B20]">
              Nama Lengkap
            </label>
            <input
              id="fullName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Contoh: Siti Rahmawati"
              className="h-11 w-full rounded-xl border border-[#DDD0BF] bg-[#FFFDF9] px-3.5 text-sm text-[#2B1D14] focus:border-[#7C3F23] focus:outline-none focus:ring-2 focus:ring-[#7C3F23]/15"
            />
          </div>
        )}

        {mode !== 'reset' && (
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[#3C2B20]">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8574]" />
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="h-11 w-full rounded-xl border border-[#DDD0BF] bg-[#FFFDF9] pl-10 pr-3.5 text-sm text-[#2B1D14] focus:border-[#7C3F23] focus:outline-none focus:ring-2 focus:ring-[#7C3F23]/15"
              />
            </div>
          </div>
        )}

        {mode !== 'forgot' && (
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="password" className="block text-sm font-medium text-[#3C2B20]">
                {mode === 'reset' ? 'Kata Sandi Baru' : 'Kata Sandi'}
              </label>
              {mode === 'login' && !adminOnly && (
                <Link
                  href="/lupa-password"
                  className="text-xs font-medium text-[#7C3F23] hover:underline"
                >
                  Lupa password?
                </Link>
              )}
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="h-11 w-full rounded-xl border border-[#DDD0BF] bg-[#FFFDF9] pl-3.5 pr-11 text-sm text-[#2B1D14] focus:border-[#7C3F23] focus:outline-none focus:ring-2 focus:ring-[#7C3F23]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C7563] hover:text-[#2B1D14]"
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        )}

        {(mode === 'register' || mode === 'reset') && (
          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-1.5 block text-sm font-medium text-[#3C2B20]"
            >
              Konfirmasi Kata Sandi
            </label>
            <input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi"
              className="h-11 w-full rounded-xl border border-[#DDD0BF] bg-[#FFFDF9] px-3.5 text-sm text-[#2B1D14] focus:border-[#7C3F23] focus:outline-none focus:ring-2 focus:ring-[#7C3F23]/15"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading || googleLoading}
          className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#7C3F23] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5E2E18] disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {mode === 'login'
            ? 'Masuk'
            : mode === 'register'
              ? 'Buat Akun'
              : mode === 'forgot'
                ? 'Kirim Link Reset'
                : 'Simpan Kata Sandi Baru'}
        </button>
      </form>

      {/* Footer links */}
      {!adminOnly && (
        <div className="mt-6 text-center text-sm text-[#6B584B]">
          {mode === 'login' && (
            <p>
              Belum punya akun?{' '}
              <Link
                href={`/daftar${safeNext !== '/' ? `?next=${encodeURIComponent(safeNext)}` : ''}`}
                className="font-semibold text-[#7C3F23] hover:underline"
              >
                Daftar sekarang
              </Link>
            </p>
          )}
          {mode === 'register' && (
            <p>
              Sudah punya akun?{' '}
              <Link
                href={`/masuk${safeNext !== '/' ? `?next=${encodeURIComponent(safeNext)}` : ''}`}
                className="font-semibold text-[#7C3F23] hover:underline"
              >
                Masuk di sini
              </Link>
            </p>
          )}
          {mode === 'forgot' && (
            <p>
              Ingat kata sandi?{' '}
              <Link href="/masuk" className="font-semibold text-[#7C3F23] hover:underline">
                Kembali ke halaman masuk
              </Link>
            </p>
          )}
        </div>
      )}

      {adminOnly && (
        <p className="mt-6 text-center text-xs text-[#7B6656]">
          Bukan admin?{' '}
          <Link href="/" className="font-semibold text-[#7C3F23] hover:underline">
            Kembali ke katalog
          </Link>
        </p>
      )}
    </div>
  );
}
