import type { Metadata } from "next";
import { CheckoutPayment } from "@/components/checkout-payment";

export const metadata: Metadata = { title: "Payment" };

export default function PaymentPage() {
  return (
    <main className="container checkout-main">
      <CheckoutPayment />
    </main>
  );
}
