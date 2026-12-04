"use client";

import Link from "next/link";
import { useLocale, type Locale } from "@/lib/i18n";

const COPY: Record<Locale, {
  tagline: string;
  note: string;
  explore: string;
  collection: string;
  custom: string;
  cart: string;
  orders: string;
  track: string;
  payment: string;
  admin: string;
  bottom: string;
}> = {
  en: {
    tagline: "Your story, crafted in wheat.",
    note: "Handcrafted wheat straw artwork, delivered worldwide.",
    explore: "Explore",
    collection: "Collection",
    custom: "Custom artwork",
    cart: "Cart",
    orders: "Orders",
    track: "Track order",
    payment: "Payment result",
    admin: "Studio admin",
    bottom: "Responsive website foundation · Step 04",
  },
  zh: {
    tagline: "你的故事，以麦秆成画。",
    note: "手工麦秆画艺术作品，全球配送。",
    explore: "探索",
    collection: "作品集",
    custom: "定制作品",
    cart: "购物车",
    orders: "订单",
    track: "订单查询",
    payment: "支付结果",
    admin: "工作室后台",
    bottom: "响应式网站基础 · 第 04 步",
  },
};

export function SiteFooter() {
  const locale = useLocale();
  const copy = COPY[locale];

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <span className="footer-name">麦语 MAIYU</span>
          <p>{copy.tagline}</p>
          <small>{copy.note}</small>
        </div>
        <div className="footer-column">
          <strong>{copy.explore}</strong>
          <Link href="/collection">{copy.collection}</Link>
          <Link href="/customize">{copy.custom}</Link>
          <Link href="/cart">{copy.cart}</Link>
        </div>
        <div className="footer-column">
          <strong>{copy.orders}</strong>
          <Link href="/track-order">{copy.track}</Link>
          <Link href="/order/result">{copy.payment}</Link>
          <Link href="/admin/login">{copy.admin}</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 MAIYU</span>
        <span>{copy.bottom}</span>
      </div>
    </footer>
  );
}
