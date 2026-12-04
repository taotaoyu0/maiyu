import type { Metadata } from "next";
import { AdminOrders } from "@/components/admin-orders";

export const metadata: Metadata = { title: "Orders · Studio" };

export default function AdminOrdersPage() {
  return (
    <main className="container checkout-main">
      <header className="checkout-heading">
        <p className="eyebrow">STUDIO WORKSPACE</p>
        <h1>Orders</h1>
        <p>Review new custom artwork orders, payment totals and production stage.</p>
      </header>
      <AdminOrders />
    </main>
  );
}
