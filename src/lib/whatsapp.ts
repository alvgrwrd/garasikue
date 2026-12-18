import { formatRupiah, formatTanggalIndonesia } from './format';
import type { Order } from './types';

export function getStoreWhatsAppNumber(): string {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '6281234567890';
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return digits || '6281234567890';
}

export function buildOrderWhatsAppUrl(order: Order): string {
  const phone = getStoreWhatsAppNumber();
  const items = order.order_items ?? [];
  const itemLines = items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.product_name} (${item.quantity} ${item.product_unit} × ${formatRupiah(item.unit_price)}) = ${formatRupiah(item.subtotal)}`
    )
    .join('\n');

  const deliveryLabel =
    order.delivery_method === 'pickup' ? 'Ambil sendiri' : 'Diantar (ongkir dikonfirmasi)';

  const lines = [
    `Halo Garasikue! Saya ingin mengonfirmasi pesanan saya:`,
    ``,
    `*No. Pesanan:* ${order.order_number}`,
    `*Nama:* ${order.customer_name}`,
    `*Metode:* ${deliveryLabel}`,
    `*Tanggal:* ${formatTanggalIndonesia(order.scheduled_date)}`,
    order.delivery_method === 'delivery' && order.delivery_address
      ? `*Alamat:* ${order.delivery_address}`
      : null,
    ``,
    `*Rincian Pesanan:*`,
    itemLines || '- (Lihat detail pada sistem)',
    ``,
    `*Subtotal Produk:* ${formatRupiah(order.subtotal)}`,
    order.delivery_method === 'delivery'
      ? `*(Belum termasuk ongkir, mohon info total ongkir & pembayaran)*`
      : `*(Mohon info detail lokasi pengambilan & pembayaran)*`,
    order.notes ? `\n*Catatan:* ${order.notes}` : null,
    ``,
    `Terima kasih!`,
  ].filter((line): line is string => line !== null);

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildGeneralWhatsAppUrl(message?: string): string {
  const phone = getStoreWhatsAppNumber();
  const text = message ?? 'Halo Garasikue! Saya ingin bertanya tentang menu dan pre-order.';
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
