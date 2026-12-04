import type { Metadata } from "next";
import { CheckoutShipping } from "@/components/checkout-shipping";

export const metadata: Metadata = { title: "Delivery Details" };

export default function ShippingPage() {
  return (
    <main className="container checkout-main">
      <CheckoutShipping />
    </main>
  );
}
