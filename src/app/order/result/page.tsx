import type { Metadata } from "next";
import { OrderResult } from "@/components/order-result";

export const metadata: Metadata = { title: "Order Result" };

export default function OrderResultPage() {
  return (
    <main className="container checkout-main">
      <OrderResult />
    </main>
  );
}
