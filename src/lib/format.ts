import type { OrderStatus, Product } from './types';

/**
 * Format angka menjadi Rupiah Indonesia: contoh 25000 -> "Rp 25.000"
 */
export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp ${safe.toLocaleString('id-ID')}`;
}

/**
 * Ambil label nama kategori dari object join atau kolom string category
 */
export function getProductCategoryName(product: Product): string | null {
  if (typeof product.category === 'string') return product.category || null;
  return product.category?.name ?? product.category_name ?? null;
}

/**
 * Ambil slug kategori dari object join
 */
export function getProductCategorySlug(product: Product): string | null {
  if (typeof product.category === 'object' && product.category !== null) {
    return product.category.slug;
  }
  return null;
}

/**
 * Format tanggal YYYY-MM-DD menjadi format Indonesia yang mudah dibaca
 */
export function formatTanggalIndonesia(dateInput: string | Date): string {
  const date =
    typeof dateInput === 'string'
      ? new Date(dateInput.length === 10 ? `${dateInput}T00:00:00` : dateInput)
      : dateInput;

  if (Number.isNaN(date.getTime())) return String(dateInput);

  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Format timestamp lengkap dengan jam WIB
 */
export function formatWaktuPesanan(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  return (
    new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta',
    }).format(date) + ' WIB'
  );
}

/**
 * Mendapatkan tanggal hari ini (YYYY-MM-DD) menurut zona waktu Asia/Jakarta
 */
export function getTodayJakartaISO(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

/**
 * Normalisasi & validasi nomor WhatsApp Indonesia (08xx atau 628xx -> 628xx)
 */
export function normalizeIndonesianWhatsApp(input: string): string | null {
  const digits = input.replace(/\D/g, '');
  let normalized = digits;

  if (normalized.startsWith('0')) {
    normalized = `62${normalized.slice(1)}`;
  }

  if (!/^628\d{7,12}$/.test(normalized)) {
    return null;
  }

  return normalized;
}

/**
 * Format tampilan nomor WhatsApp 628xxx -> 08xxx
 */
export function displayWhatsApp(wa: string | null | undefined): string {
  if (!wa) return '';
  if (wa.startsWith('62')) return `0${wa.slice(2)}`;
  return wa;
}

/**
 * Membuat slug URL yang aman dari nama produk atau kategori
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Label dan warna badge status pesanan
 * Status: baru | diproses | dikirim | selesai | dibatalkan
 */
export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; className: string }
> = {
  baru: {
    label: 'Baru',
    description: 'Pesanan baru masuk, menunggu konfirmasi & info ongkir via WhatsApp.',
    className: 'bg-[#FDF3E3] text-[#9A5A13] border-[#F0D5A8]',
  },
  diproses: {
    label: 'Diproses',
    description: 'Pesanan telah dikonfirmasi dan sedang dibuat di dapur Garasikue.',
    className: 'bg-[#F4ECFA] text-[#66338A] border-[#DEC6F0]',
  },
  dikirim: {
    label: 'Dikirim',
    description: 'Pesanan sedang diantar atau siap diambil sesuai jadwal.',
    className: 'bg-[#EAF2FA] text-[#1E5384] border-[#C3DAF0]',
  },
  selesai: {
    label: 'Selesai',
    description: 'Pesanan telah selesai diterima. Terima kasih telah memesan di Garasikue!',
    className: 'bg-[#EBF5EE] text-[#266041] border-[#BFE0C9]',
  },
  dibatalkan: {
    label: 'Dibatalkan',
    description: 'Pesanan dibatalkan.',
    className: 'bg-[#FCECEB] text-[#9B2C24] border-[#F2C3BF]',
  },
};

export const ORDER_STATUS_LIST: OrderStatus[] = [
  'baru',
  'diproses',
  'dikirim',
  'selesai',
  'dibatalkan',
];
