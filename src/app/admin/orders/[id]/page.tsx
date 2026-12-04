import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminOrderDetail } from "@/components/admin-order-detail";

export function generateStaticParams() {
  return [{ id: "demo" }];
}

export const metadata: Metadata = { title: "Order details · Studio" };

async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminOrderDetail orderId={id} />;
}

export default function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="container checkout-main">
      <header className="checkout-heading">
        <p className="eyebrow">STUDIO WORKSPACE</p>
        <h1>Order details</h1>
        <p>Reference photos, custom options, payment and delivery for this order.</p>
      </header>
      <Suspense fallback={<p className="cart-loading">Loading order…</p>}>
        <OrderDetail params={params} />
      </Suspense>
    </main>
  );
}
