"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { useLocale } from "@/lib/i18n";

export function CartNavLink({ className }: { className?: string }) {
  const { count } = useCart();
  const locale = useLocale();
  const label = locale === "zh" ? "购物车" : "Cart";

  return (
    <Link className={className} href="/cart">
      {label}
      {count > 0 && <span className="cart-count" aria-label={locale === "zh" ? `${count} 件作品` : `${count} items`}>{count}</span>}
    </Link>
  );
}
