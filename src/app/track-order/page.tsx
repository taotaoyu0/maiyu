import type { Metadata } from "next";
import { TrackOrder } from "@/components/track-order";

export const metadata: Metadata = { title: "Track Your Order" };

export default function TrackOrderPage() {
  return (
    <main className="container checkout-main">
      <TrackOrder />
    </main>
  );
}
