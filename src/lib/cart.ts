import type { ProductCategory } from "@/lib/products";
import type { SizeId } from "@/lib/pricing";

export type CartItem = {
  id: string;
  theme: ProductCategory;
  themeTitle: string;
  sizeId: SizeId;
  sizeLabel: string;
  orientation: "portrait" | "landscape";
  frameLabel: string;
  unitPrice: number;
  quantity: number;
  subjects: number | null;
  inscription: string;
  background: string;
  requests: string;
  photoCount: number;
  thumbnail: string | null;
};

export const CART_STORAGE_KEY = "maiyu-cart-v1";
export const MAX_CART_QUANTITY = 5;

export function cartTotals(items: CartItem[]) {
  return items.reduce(
    (totals, item) => ({
      count: totals.count + item.quantity,
      subtotal: totals.subtotal + item.unitPrice * item.quantity,
    }),
    { count: 0, subtotal: 0 },
  );
}
