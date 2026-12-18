export type UserRole = 'customer' | 'admin';

export type OrderStatus =
  | 'menunggu_konfirmasi'
  | 'dikonfirmasi'
  | 'diproses'
  | 'siap'
  | 'selesai'
  | 'dibatalkan';

export type DeliveryMethod = 'pickup' | 'delivery';

export interface Profile {
  id: string;
  full_name: string | null;
  whatsapp: string | null;
  address: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  created_at?: string;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number | null;
  unit: string;
  min_order: number;
  is_preorder: boolean;
  preorder_note: string | null;
  image_url: string | null;
  gallery_urls: string[];
  is_active: boolean;
  is_featured: boolean;
  created_at?: string;
  updated_at?: string;
  category?: Pick<Category, 'id' | 'name' | 'slug'> | null;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  unit: string;
  minOrder: number;
  stock: number | null;
  isPreorder: boolean;
  imageUrl: string | null;
  quantity: number;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_unit: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  customer_name: string;
  customer_whatsapp: string;
  delivery_method: DeliveryMethod;
  delivery_address: string | null;
  scheduled_date: string;
  notes: string | null;
  subtotal: number;
  status: OrderStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}
