'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, Product } from '@/lib/types';

const STORAGE_KEY = 'garasikue_cart_v1';

interface CartFeedback {
  ok: boolean;
  message: string;
}

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  totalItems: number;
  totalQuantity: number;
  subtotal: number;
  addItem: (product: Product, quantity: number) => CartFeedback;
  updateQuantity: (productId: string, quantity: number) => CartFeedback;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  getItemQuantity: (productId: string) => number;
}

const CartContext = createContext<CartContextValue | null>(null);

function sanitizeItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.productId === 'string' &&
        typeof item.name === 'string' &&
        typeof item.price === 'number' &&
        typeof item.quantity === 'number'
    )
    .map((item) => {
      const minOrder = Math.max(1, Number(item.minOrder) || 1);
      const qty = Math.max(minOrder, Math.floor(item.quantity));
      const stock = !item.isPreorder && typeof item.stock === 'number' ? item.stock : null;
      return {
        ...item,
        minOrder,
        stock,
        quantity: stock !== null ? Math.min(qty, Math.max(minOrder, stock)) : qty,
      };
    });
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Muat keranjang dari localStorage saat browser siap (tetap ada setelah login / Google OAuth)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setItems(sanitizeItems(JSON.parse(saved)));
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia atau corrupt
    } finally {
      setHydrated(true);
    }
  }, []);

  // Simpan setiap perubahan keranjang ke localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Abaikan jika kuota penyimpanan penuh
    }
  }, [items, hydrated]);

  // Sinkronisasi antar tab browser
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      try {
        setItems(event.newValue ? sanitizeItems(JSON.parse(event.newValue)) : []);
      } catch {
        // abaikan
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addItem = useCallback((product: Product, quantity: number): CartFeedback => {
    const minOrder = Math.max(1, product.min_order || 1);
    const requested = Math.floor(quantity);
    // Produk pre-order/catering tidak dibatasi stok; hanya ready stock yang dicek stoknya
    const effectiveStock = !product.is_preorder && product.stock !== null ? product.stock : null;

    if (effectiveStock !== null && effectiveStock <= 0) {
      return { ok: false, message: `Maaf, stok ${product.name} sedang habis.` };
    }

    if (effectiveStock !== null && effectiveStock < minOrder) {
      return {
        ok: false,
        message: `Stok tersisa (${effectiveStock} ${product.unit}) kurang dari minimal pemesanan (${minOrder} ${product.unit}).`,
      };
    }

    let feedback: CartFeedback = {
      ok: true,
      message: `${product.name} ditambahkan ke keranjang.`,
    };

    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        const nextQty = existing.quantity + Math.max(1, requested);
        if (effectiveStock !== null && nextQty > effectiveStock) {
          feedback = {
            ok: false,
            message: `Stok ${product.name} tersisa ${effectiveStock} ${product.unit}.`,
          };
          return prev;
        }
        return prev.map((i) =>
          i.productId === product.id
            ? {
                ...i,
                price: product.price,
                stock: effectiveStock,
                minOrder,
                unit: product.unit,
                isPreorder: product.is_preorder,
                imageUrl: product.image_url,
                quantity: Math.max(minOrder, nextQty),
              }
            : i
        );
      }

      const initialQty = Math.max(minOrder, requested);
      if (effectiveStock !== null && initialQty > effectiveStock) {
        feedback = {
          ok: false,
          message: `Stok ${product.name} hanya tersisa ${effectiveStock} ${product.unit}.`,
        };
        return prev;
      }

      if (requested < minOrder) {
        feedback = {
          ok: true,
          message: `Minimal pemesanan ${minOrder} ${product.unit}. Ditambahkan ${minOrder} ${product.unit} ke keranjang.`,
        };
      }

      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          unit: product.unit,
          minOrder,
          stock: effectiveStock,
          isPreorder: product.is_preorder,
          imageUrl: product.image_url,
          quantity: initialQty,
        },
      ];
    });

    return feedback;
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number): CartFeedback => {
    const nextQty = Math.floor(quantity);
    let feedback: CartFeedback = { ok: true, message: 'Jumlah diperbarui.' };

    setItems((prev) => {
      const target = prev.find((i) => i.productId === productId);
      if (!target) return prev;

      if (nextQty < target.minOrder) {
        feedback = {
          ok: false,
          message: `Minimal pemesanan ${target.name} adalah ${target.minOrder} ${target.unit}.`,
        };
        return prev;
      }

      if (!target.isPreorder && target.stock !== null && nextQty > target.stock) {
        feedback = {
          ok: false,
          message: `Stok ${target.name} tersisa ${target.stock} ${target.unit}.`,
        };
        return prev;
      }

      return prev.map((i) => (i.productId === productId ? { ...i, quantity: nextQty } : i));
    });

    return feedback;
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getItemQuantity = useCallback(
    (productId: string) => items.find((i) => i.productId === productId)?.quantity ?? 0,
    [items]
  );

  const value = useMemo<CartContextValue>(() => {
    const totalItems = items.length;
    const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return {
      items,
      hydrated,
      totalItems,
      totalQuantity,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemQuantity,
    };
  }, [items, hydrated, addItem, updateQuantity, removeItem, clearCart, getItemQuantity]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart harus digunakan di dalam CartProvider');
  }
  return ctx;
}
