import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";

export const metadata: Metadata = { title: "Shopping Cart" };

export default function CartPage() {
  return (
    <main className="container cart-main">
      <CartView />
    </main>
  );
}
