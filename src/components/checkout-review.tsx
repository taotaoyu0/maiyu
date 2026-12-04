"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useCart } from "@/components/cart-provider";
import { ProductIcon } from "@/components/product-icon";
import { useLocale, type Locale } from "@/lib/i18n";
import { countries, getShippingServerSnapshot, getShippingSnapshot } from "@/lib/checkout";
import { sizeOptions, type SizeId } from "@/lib/pricing";
import type { ProductCategory } from "@/lib/products";
import { deliveryEstimate, shippingFor } from "@/lib/shipping";

const noopSubscribe = () => () => {};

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

const BACKGROUND_ZH: Record<string, string> = {
  "Simplify the background": "简化背景",
  "Keep the original background": "保留原背景",
};

const COPY: Record<Locale, {
  eyebrow: string;
  title: string;
  intro: string;
  loading: string;
  emptyTitle: string;
  emptyText: string;
  start: string;
  viewCart: string;
  missingTitle: string;
  missingText: string;
  enterDetails: string;
  backCart: string;
  deliveryAddress: string;
  edit: string;
  yourArtworks: string;
  category: string;
  size: string;
  orientation: string;
  portrait: string;
  landscape: string;
  frame: string;
  subjects: string;
  background: string;
  inscription: string;
  quantity: string;
  photos: string;
  attached: (count: number) => string;
  requests: string;
  none: string;
  totalEyebrow: string;
  artworksTitle: (count: number) => string;
  subtotal: string;
  shipping: string;
  total: string;
  note: string;
  estimateEyebrow: string;
  designProof: string;
  designProofValue: string;
  handcrafted: string;
  businessDays: (min: number, max: number) => string;
  shippingTo: (country: string) => string;
  days: (min: number, max: number) => string;
  estimatedArrival: string;
  weeks: (min: number, max: number) => string;
  continueToPayment: (total: number) => string;
  proofNote: string;
  referenceFor: (title: string) => string;
  yourCountry: string;
}> = {
  en: {
    eyebrow: "CHECKOUT · STEP 2 OF 2",
    title: "Review your order",
    intro: "Check the artwork details, delivery address and total before payment. Everything can still be edited.",
    loading: "Loading your order…",
    emptyTitle: "Your cart is empty.",
    emptyText: "Add a custom artwork before reviewing your order.",
    start: "Start a custom artwork",
    viewCart: "View cart",
    missingTitle: "Delivery details are missing.",
    missingText: "Enter your delivery address so we can calculate shipping before payment.",
    enterDetails: "Enter delivery details",
    backCart: "Back to cart",
    deliveryAddress: "Delivery address",
    edit: "Edit",
    yourArtworks: "Your artworks",
    category: "CUSTOM WHEAT STRAW",
    size: "Size",
    orientation: "Orientation",
    portrait: "Portrait",
    landscape: "Landscape",
    frame: "Frame",
    subjects: "People or pets",
    background: "Background",
    inscription: "Inscription",
    quantity: "Quantity",
    photos: "Reference photos",
    attached: (count) => `${count} attached`,
    requests: "Special requests",
    none: "None",
    totalEyebrow: "ORDER TOTAL",
    artworksTitle: (count) => `${count} ${count === 1 ? "artwork" : "artworks"}`,
    subtotal: "Subtotal",
    shipping: "Shipping",
    total: "Total",
    note: "USD. Duties and taxes are not included and may be collected on delivery.",
    estimateEyebrow: "DELIVERY ESTIMATE",
    designProof: "Design proof",
    designProofValue: "2–3 business days",
    handcrafted: "Handcrafted",
    businessDays: (min, max) => `${min}–${max} business days`,
    shippingTo: (country) => `Shipping to ${country}`,
    days: (min, max) => `${min}–${max} days`,
    estimatedArrival: "Estimated arrival",
    weeks: (min, max) => `${min}–${max} weeks`,
    continueToPayment: (total) => `Continue to payment · $${total}`,
    proofNote: "You will receive a design proof by email before we start crafting. Nothing is charged until payment is completed.",
    referenceFor: (title) => `Reference for ${title}`,
    yourCountry: "your country",
  },
  zh: {
    eyebrow: "结算 · 第 2 步，共 2 步",
    title: "确认订单",
    intro: "支付前请确认作品细节、收货地址与总额。所有内容仍可修改。",
    loading: "正在加载订单…",
    emptyTitle: "购物车是空的。",
    emptyText: "请先添加定制作品，再确认订单。",
    start: "开始定制作品",
    viewCart: "查看购物车",
    missingTitle: "缺少配送信息。",
    missingText: "请填写收货地址，以便在支付前计算运费。",
    enterDetails: "填写配送信息",
    backCart: "返回购物车",
    deliveryAddress: "收货地址",
    edit: "编辑",
    yourArtworks: "您的作品",
    category: "定制麦秆画",
    size: "尺寸",
    orientation: "方向",
    portrait: "竖版",
    landscape: "横版",
    frame: "画框",
    subjects: "人物或宠物",
    background: "背景",
    inscription: "题字",
    quantity: "数量",
    photos: "参考照片",
    attached: (count) => `已附 ${count} 张`,
    requests: "特殊要求",
    none: "无",
    totalEyebrow: "订单总额",
    artworksTitle: (count) => `共 ${count} 件作品`,
    subtotal: "小计",
    shipping: "运费",
    total: "总计",
    note: "USD。关税与税费不包含在内，可能在送达时收取。",
    estimateEyebrow: "预计送达时间",
    designProof: "设计稿",
    designProofValue: "2–3 个工作日",
    handcrafted: "手工制作",
    businessDays: (min, max) => `${min}–${max} 个工作日`,
    shippingTo: (country) => `配送至 ${country}`,
    days: (min, max) => `${min}–${max} 天`,
    estimatedArrival: "预计送达",
    weeks: (min, max) => `${min}–${max} 周`,
    continueToPayment: (total) => `继续：支付 · $${total}`,
    proofNote: "开始制作前，您将通过邮件收到设计稿。完成支付前不会扣款。",
    referenceFor: (title) => `「${title}」的参考照片`,
    yourCountry: "您的国家",
  },
};

export function CheckoutReview() {
  const { items, count, subtotal, hydrated } = useCart();
  const values = useSyncExternalStore(noopSubscribe, getShippingSnapshot, getShippingServerSnapshot);
  const locale = useLocale();
  const copy = COPY[locale];

  const displayTitle = (theme: ProductCategory, fallback: string) => (locale === "zh" ? PRODUCT_ZH[theme] : fallback);
  const displaySize = (sizeId: SizeId, fallback: string) => {
    if (locale !== "zh") return fallback;
    const size = sizeOptions.find((option) => option.id === sizeId);
    return size ? `${SIZE_ZH[sizeId]} · ${size.dimensions}` : fallback;
  };
  const displayFrame = (frameLabel: string) => (locale === "zh" ? FRAME_ZH[frameLabel] ?? frameLabel : frameLabel);
  const displayBackground = (background: string) => (locale === "zh" ? BACKGROUND_ZH[background] ?? background : background);

  const header = (
    <header className="checkout-heading">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h1>{copy.title}</h1>
      <p>{copy.intro}</p>
    </header>
  );

  if (!hydrated) {
    return <>{header}<p className="cart-loading">{copy.loading}</p></>;
  }

  if (items.length === 0) {
    return (
      <>
        {header}
        <div className="cart-empty">
          <h2>{copy.emptyTitle}</h2>
          <p>{copy.emptyText}</p>
          <div className="cart-empty-actions">
            <Link className="button button-primary" href="/customize">{copy.start}</Link>
            <Link className="button button-secondary" href="/cart">{copy.viewCart}</Link>
          </div>
        </div>
      </>
    );
  }

  if (!values) {
    return (
      <>
        {header}
        <div className="cart-empty">
          <h2>{copy.missingTitle}</h2>
          <p>{copy.missingText}</p>
          <div className="cart-empty-actions">
            <Link className="button button-primary" href="/checkout/shipping">{copy.enterDetails}</Link>
            <Link className="button button-secondary" href="/cart">{copy.backCart}</Link>
          </div>
        </div>
      </>
    );
  }

  const countryName = countries.find((country) => country.code === values.country)?.name ?? copy.yourCountry;
  const shipping = shippingFor(values.country, count);
  const productionMin = Math.max(...items.map((item) => sizeOptions.find((size) => size.id === item.sizeId)?.productionMin ?? 10));
  const productionMax = Math.max(...items.map((item) => sizeOptions.find((size) => size.id === item.sizeId)?.productionMax ?? 14));
  const estimate = deliveryEstimate(values.country, count, productionMin, productionMax);
  const total = subtotal + shipping.fee;

  return (
    <>
      {header}
      <div className="checkout-layout">
        <div className="review-main">
          <section className="review-section">
            <header className="review-section-head">
              <h2>{copy.deliveryAddress}</h2>
              <Link className="text-link" href="/checkout/shipping">{copy.edit}</Link>
            </header>
            <address className="review-address">
              <strong>{values.fullName}</strong>
              <span>{values.address1}</span>
              {values.address2 && <span>{values.address2}</span>}
              <span>{values.city}{values.region ? `, ${values.region}` : ""} {values.postalCode}</span>
              <span>{countryName}</span>
              <span className="review-contact">{values.email} · {values.phone}</span>
            </address>
          </section>

          <section className="review-section">
            <header className="review-section-head">
              <h2>{copy.yourArtworks}</h2>
              <Link className="text-link" href="/cart">{copy.edit}</Link>
            </header>
            <ul className="review-items">
              {items.map((item) => {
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
                        <div>
                          <p className="product-category">{copy.category}</p>
                          <h3>{title}</h3>
                        </div>
                        <p className="review-price">${item.unitPrice * item.quantity}</p>
                      </div>
                      <dl className="cart-item-specs">
                        <div><dt>{copy.size}</dt><dd>{displaySize(item.sizeId, item.sizeLabel)}</dd></div>
                        <div><dt>{copy.orientation}</dt><dd>{item.orientation === "portrait" ? copy.portrait : copy.landscape}</dd></div>
                        <div><dt>{copy.frame}</dt><dd>{displayFrame(item.frameLabel)}</dd></div>
                        {item.subjects !== null && <div><dt>{copy.subjects}</dt><dd>{item.subjects}</dd></div>}
                        <div><dt>{copy.background}</dt><dd>{displayBackground(item.background)}</dd></div>
                        <div><dt>{copy.inscription}</dt><dd>{item.inscription || copy.none}</dd></div>
                        <div><dt>{copy.quantity}</dt><dd>{item.quantity}</dd></div>
                        <div><dt>{copy.photos}</dt><dd>{copy.attached(item.photoCount)}</dd></div>
                        {item.requests && <div className="review-spec-full"><dt>{copy.requests}</dt><dd>{item.requests}</dd></div>}
                      </dl>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <aside className="checkout-summary" aria-labelledby="review-summary-title">
          <p className="eyebrow">{copy.totalEyebrow}</p>
          <h2 id="review-summary-title">{copy.artworksTitle(count)}</h2>
          <dl className="cart-totals">
            <div><dt>{copy.subtotal}</dt><dd>${subtotal}</dd></div>
            <div><dt>{copy.shipping} · {countryName}</dt><dd>${shipping.fee}</dd></div>
            <div className="cart-total-row"><dt>{copy.total}</dt><dd>${total}</dd></div>
          </dl>
          <p className="cart-note">{copy.note}</p>

          <div className="delivery-estimate">
            <p className="eyebrow">{copy.estimateEyebrow}</p>
            <dl>
              <div><dt>{copy.designProof}</dt><dd>{copy.designProofValue}</dd></div>
              <div><dt>{copy.handcrafted}</dt><dd>{copy.businessDays(productionMin, productionMax)}</dd></div>
              <div><dt>{copy.shippingTo(countryName)}</dt><dd>{copy.days(estimate.transitMin, estimate.transitMax)}</dd></div>
              <div className="delivery-total"><dt>{copy.estimatedArrival}</dt><dd>{copy.weeks(estimate.weeksMin, estimate.weeksMax)}</dd></div>
            </dl>
          </div>

          <Link className="button button-primary cart-checkout" href="/checkout/payment">{copy.continueToPayment(total)}</Link>
          <p className="cart-note">{copy.proofNote}</p>
        </aside>
      </div>
    </>
  );
}
