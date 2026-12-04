import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin-login";

export const metadata: Metadata = { title: "Studio Sign In" };

export default function AdminLoginPage() {
  return (
    <main className="container checkout-main">
      <header className="checkout-heading">
        <p className="eyebrow">STUDIO ADMIN</p>
        <h1>Studio sign in</h1>
        <p>Access the workspace to review custom orders, reference images and production status.</p>
      </header>
      <AdminLogin />
    </main>
  );
}
