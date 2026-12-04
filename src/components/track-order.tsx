"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useState } from "react";
import { ProductIcon } from "@/components/product-icon";
import { useLocale, type Locale } from "@/lib/i18n";
import { countries } from "@/lib/checkout";
import { ORDER_STATUS_LABELS, findOrder, type Order, type OrderStatus } from "@/lib/orders";
import { sizeOptions, type SizeId } from "@/lib/pricing";
import type { ProductCategory } from "@/lib/products";

const FLOW: OrderStatus[] = ["pending", "designing", "crafting", "shipped", "completed"];
const FLOW_LABELS: Record<Locale, string[]> = {
  en: ["Placed", "Design", "Crafting", "Shipped", "Done"],
  zh: ["已下单", "设计", "制作", "已发货", "完成"],
};

const STATUS_ZH: Record<OrderStatus, string> = {
  pending: "待确认",
  designing: "设计确认",
  crafting: "手工制作中",
  shipped: "已发货",
  completed: "已完成",
  cancelled: "已取消",
};

const SIZE_ZH: Record<SizeId, string> = { small: "小号", medium: "中号", large: "大号" };

const PRODUCT_ZH: Record<ProductCategory, string> = {
  portrait: "定制人像",
  pet: "定制宠物画像",
  landscape: "定制风景或建筑",
};

const FRAME_ZH: Record<string, string> = {
  "Unframed artwork": "无框作品",
  "Natural wood frame": "原木色画框",
  "Walnut wood frame": "胡桃木色画框",
};

const COPY: Record<Locale, {
  eyebrow: string;
  title: string;
  intro: string;
  orderNumber: string;
  email: string;
  find: string;
  hint: string;
  errorOrderId: string;
  errorEmail: string;
  errorEmailInvalid: string;
  notFoundTitle: string;
  notFoundText: string;
  emailStudio: string;
  orderNumberLabel: string;
  placedOn: string;
  artworks: string;
  inTotal: (count: number) => string;
  deliveryAddress: string;
  payment: string;
  subtotal: string;
  shipping: string;
  total: string;
  paid: string;
  searchAnother: string;
  startNew: string;
  referenceFor: (title: string) => string;
}> = {
  en: {
    eyebrow: "ORDER STATUS",
    title: "Track your order",
    intro: "Enter your order number and email to see the current stage of your handmade artwork.",
    orderNumber: "Order number",
    email: "Email",
    find: "Find my order",
    hint: "Use the order number from your payment confirmation and the email you entered at checkout.",
    errorOrderId: "Enter your order number",
    errorEmail: "Enter the email used for the order",
    errorEmailInvalid: "Enter a valid email address",
    notFoundTitle: "No order found",
    notFoundText: "We could not match that order number and email. Check the order number in your confirmation, or contact the studio.",
    emailStudio: "Email the studio",
    orderNumberLabel: "ORDER NUMBER",
    placedOn: "Placed on",
    artworks: "Artworks",
    inTotal: (count) => `${count} in total`,
    deliveryAddress: "Delivery address",
    payment: "Payment",
    subtotal: "Subtotal",
    shipping: "Shipping",
    total: "Total",
    paid: "Paid",
    searchAnother: "Search another order",
    startNew: "Start a new artwork",
    referenceFor: (title) => `Reference for ${title}`,
  },
  zh: {
    eyebrow: "订单状态",
    title: "查询订单",
    intro: "输入订单号与邮箱，查看这件手工作品当前的进度。",
    orderNumber: "订单号",
    email: "邮箱",
    find: "查询订单",
    hint: "请使用支付确认中的订单号，以及结算时填写的邮箱。",
    errorOrderId: "请输入订单号",
    errorEmail: "请输入下单时使用的邮箱",
    errorEmailInvalid: "请输入有效的邮箱地址",
    notFoundTitle: "未找到订单",
    notFoundText: "订单号与邮箱不匹配。请核对确认信息中的订单号，或联系工作室。",
    emailStudio: "邮件联系工作室",
    orderNumberLabel: "订单号",
    placedOn: "下单于",
    artworks: "作品",
    inTotal: (count) => `共 ${count} 件`,
    deliveryAddress: "收货地址",
    payment: "支付",
    subtotal: "小计",
    shipping: "运费",
    total: "总计",
    paid: "已支付",
    searchAnother: "查询其他订单",
    startNew: "开始新的作品",
    referenceFor: (title) => `「${title}」的参考照片`,
  },
};

export function TrackOrder() {
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [order, setOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);
  const locale = useLocale();
  const copy = COPY[locale];

  const statusLabel = (status: OrderStatus) => (locale === "zh" ? STATUS_ZH[status] : ORDER_STATUS_LABELS[status]);
  const displayTitle = (theme: ProductCategory, fallback: string) => (locale === "zh" ? PRODUCT_ZH[theme] : fallback);
  const displaySize = (sizeId: SizeId, fallback: string) => {
    if (locale !== "zh") return fallback;
    const size = sizeOptions.find((option) => option.id === sizeId);
    return size ? `${SIZE_ZH[sizeId]} · ${size.dimensions}` : fallback;
  };
  const displayFrame = (frameLabel: string) => (locale === "zh" ? FRAME_ZH[frameLabel] ?? frameLabel : frameLabel);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!orderId.trim()) nextErrors.orderId = copy.errorOrderId;
    if (!email.trim()) nextErrors.email = copy.errorEmail;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) nextErrors.email = copy.errorEmailInvalid;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setSearched(false);
      setOrder(null);
      return;
    }

    setOrder(findOrder(orderId, email));
    setSearched(true);
  }

  function reset() {
    setOrder(null);
    setSearched(false);
    setErrors({});
    setOrderId("");
    setEmail("");
  }

  const currentStep = order ? FLOW.indexOf(order.status) : -1;

  return (
    <>
      <header className="checkout-heading">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
      </header>

      <section className="track-card">
        <form className="track-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className={`form-field${errors.orderId ? " has-error" : ""}`}>
              <label htmlFor="orderId">{copy.orderNumber}</label>
              <input
                id="orderId"
                name="orderId"
                className="text-input"
                type="text"
                placeholder="MY-20261204-1234"
                value={orderId}
                onChange={(event) => setOrderId(event.target.value)}
                aria-invalid={Boolean(errors.orderId)}
                aria-describedby={errors.orderId ? "orderId-error" : undefined}
              />
              {errors.orderId && <p className="form-error" id="orderId-error" role="alert">{errors.orderId}</p>}
            </div>

            <div className={`form-field${errors.email ? " has-error" : ""}`}>
              <label htmlFor="email">{copy.email}</label>
              <input
                id="email"
                name="email"
                className="text-input"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {errors.email && <p className="form-error" id="email-error" role="alert">{errors.email}</p>}
            </div>
          </div>

          <button className="button button-primary track-submit" type="submit">{copy.find}</button>
        </form>

        <p className="form-hint">{copy.hint}</p>
      </section>

      {searched && !order && (
        <div className="track-not-found" role="alert">
          <h2>{copy.notFoundTitle}</h2>
          <p>{copy.notFoundText}</p>
          <a className="text-link" href="mailto:studio@maiyu.art">{copy.emailStudio}</a>
        </div>
      )}

      {order && (
        <div className="track-result">
          <section className="track-head">
            <div>
              <p className="eyebrow">{copy.orderNumberLabel}</p>
              <p className="track-id">{order.id}</p>
              <p className="track-date">{copy.placedOn} {new Date(order.createdAt).toLocaleDateString(locale === "zh" ? "zh-CN" : "en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
            </div>
            <span className={`status-badge status-${order.status}`}>{statusLabel(order.status)}</span>
          </section>

          {order.status !== "cancelled" && (
            <ol className="track-steps">
              {FLOW.map((step, index) => (
                <li key={step} data-done={index < currentStep} data-current={index === currentStep}>
                  <span>{FLOW_LABELS[locale][index]}</span>
                  <small>{statusLabel(step)}</small>
                </li>
              ))}
            </ol>
          )}

          <section className="review-section">
            <header className="review-section-head">
              <h2>{copy.artworks}</h2>
              <span className="track-count">{copy.inTotal(order.items.reduce((sum, item) => sum + item.quantity, 0))}</span>
            </header>
            <ul className="review-items">
              {order.items.map((item) => {
                const title = displayTitle(item.theme, item.themeTitle);
                return (
                  <li className="review-item" key={item.id}>
                    <div className="review-thumb">
                      {item.thumbnail
                        ? <img src={item.thumbnail} alt={copy.referenceFor(title)} />
                        : <ProductIcon category={item.theme} size={48} />}
                    </div>
                    <div className="review-item-body">
                      <div className="review-item-head">
                        <h3>{title}</h3>
                        <p className="review-price">${item.unitPrice * item.quantity}</p>
                      </div>
                      <p className="track-item-meta">{displaySize(item.sizeId, item.sizeLabel)} · {displayFrame(item.frameLabel)} · ×{item.quantity}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="track-columns">
            <section className="review-section">
              <h2>{copy.deliveryAddress}</h2>
              <address className="review-address">
                <strong>{order.shipping.fullName}</strong>
                <span>{order.shipping.address1}</span>
                {order.shipping.address2 && <span>{order.shipping.address2}</span>}
                <span>{order.shipping.city}{order.shipping.region ? `, ${order.shipping.region}` : ""} {order.shipping.postalCode}</span>
                <span>{countries.find((country) => country.code === order.shipping.country)?.name ?? order.shipping.country}</span>
              </address>
            </section>

            <section className="review-section">
              <h2>{copy.payment}</h2>
              <dl className="cart-totals">
                <div><dt>{copy.subtotal}</dt><dd>${order.subtotal}</dd></div>
                <div><dt>{copy.shipping}</dt><dd>${order.shippingFee}</dd></div>
                <div className="cart-total-row"><dt>{copy.total}</dt><dd>${order.total}</dd></div>
              </dl>
              <p className="cart-note">{order.payment.brand} •••• {order.payment.last4} · {copy.paid}</p>
            </section>
          </div>

          <div className="track-actions">
            <button className="button button-secondary" type="button" onClick={reset}>{copy.searchAnother}</button>
            <Link className="text-link" href="/customize">{copy.startNew}</Link>
          </div>
        </div>
      )}
    </>
  );
}
