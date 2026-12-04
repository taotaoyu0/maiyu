import type { Metadata } from "next";
import { CheckoutReview } from "@/components/checkout-review";

export const metadata: Metadata = { title: "Review Your Order" };

export default function ReviewPage() {
  return (
    <main className="container checkout-main">
      <CheckoutReview />
    </main>
  );
}
