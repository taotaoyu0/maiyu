"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { ProductIcon } from "@/components/product-icon";
import { useLocale, type Locale } from "@/lib/i18n";
import { MAX_CART_QUANTITY } from "@/lib/cart";
import { sizeOptions, type SizeId } from "@/lib/pricing";
import type { ProductCategory } from "@/lib/products";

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
  loading: string;
  emptyTitle: string;
  emptyText: string;
  start: string;
  browse: string;
  category: string;
  remove: string;
  size: string;
  orientation: string;
  portrait: string;
  landscape: string;
  frame: string;
  subjects: string;
  inscription: string;
  photos: string;
  referenceFor: (title: string) => string;
  attached: (count: number) => string;
  none: string;
  decrease: (title: string) => string;
  increase: (title: string) => string;
  each: (price: number) => string;
  summaryEyebrow: string;
  summaryTitle: string;
  artworks: string;
  subtotal: string;
  shipping: string;
  nextStep: string;
  total: string;
  note: string;
  checkout: string;
  addAnother: string;
}> = {
  en: {
    eyebrow: "YOUR SELECTION",
    title: "Shopping cart",
    intro: "Review your custom artwork before adding delivery details.",
    loading: "Loading your cart…",
    emptyTitle: "Your cart is empty.",
    emptyText: "Start with a theme, choose a size and upload a photo. Every piece is made to order.",
    start: "Start a custom artwork",
    browse: "Browse the collection",
    category: "CUSTOM WHEAT STRAW",
    remove: "Remove",
    size: "Size",
    orientation: "Orientation",
    portrait: "Portrait",
    landscape: "Landscape",
    frame: "Frame",
    subjects: "People or pets",
    inscription: "Inscription",
    photos: "Reference photos",
    referenceFor: (title) => `Reference for ${title}`,
    attached: (count) => `${count} attached`,
    none: "None",
    decrease: (title) => `Decrease quantity of ${title}`,
    increase: (title) => `Increase quantity of ${title}`,
    each: (price) => `$${price} each`,
    summaryEyebrow: "ORDER SUMMARY",
    summaryTitle: "Your selection",
    artworks: "Artworks",
    subtotal: "Subtotal",
    shipping: "International shipping",
    nextStep: "Next step",
    total: "Total",
    note: "USD. Shipping is calculated from your delivery country in the next step. Duties and taxes are not included.",
    checkout: "Continue to shipping",
    addAnother: "Add another artwork",
  },
  zh: {
    eyebrow: "您的选择",
    title: "购物车",
    intro: "在填写配送信息前，请确认您的定制作品。",
    loading: "正在加载购物车…",
    emptyTitle: "购物车是空的。",
    emptyText: "从一个主题开始，选择尺寸并上传照片。每件作品均为按需定制。",
    start: "开始定制作品",
    browse: "浏览作品集",
    category: "定制麦秆画",
    remove: "移除",
    size: "尺寸",
    orientation: "方向",
    portrait: "竖版",
    landscape: "横版",
    frame: "画框",
    subjects: "人物或宠物",
    inscription: "题字",
    photos: "参考照片",
    referenceFor: (title) => `「${title}」的参考照片`,
    attached: (count) => `已附 ${count} 张`,
    none: "无",
    decrease: (title) => `减少「${title}」的数量`,
    increase: (title) => `增加「${title}」的数量`,
    each: (price) => `单价 $${price}`,
    summaryEyebrow: "订单摘要",
    summaryTitle: "您的选择",
    artworks: "作品数",
    subtotal: "小计",
    shipping: "国际运费",
    nextStep: "下一步",
    total: "总计",
    note: "USD。运费将在下一步根据配送国家计算。关税与税费不包含在内。",
    checkout: "继续：配送信息",
    addAnother: "再加一件作品",
  },
};

export function CartView() {
  const { items, count, subtotal, hydrated, updateQuantity, removeItem } = useCart();
  const locale = useLocale();
  const copy = COPY[locale];

  const displayTitle = (theme: ProductCategory, fallback: string) => (locale === "zh" ? PRODUCT_ZH[theme] : fallback);
  const displaySize = (sizeId: SizeId, fallback: string) => {
    if (locale !== "zh") return fallback;
    const size = sizeOptions.find((option) => option.id === sizeId);
    return size ? `${SIZE_ZH[sizeId]} · ${size.dimensions}` : fallback;
  };
  const displayFrame = (frameLabel: string) => (locale === "zh" ? FRAME_ZH[frameLabel] ?? frameLabel : frameLabel);

  const header = (
    <header className="cart-heading">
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
            <Link className="button button-secondary" href="/collection">{copy.browse}</Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {header}
      <div className="cart-layout">
        <ul className="cart-list">
          {items.map((item) => {
            const title = displayTitle(item.theme, item.themeTitle);
            return (
              <li className="cart-item" key={item.id}>
                <div className="cart-item-thumb">
                  {item.thumbnail
                    ? <img src={item.thumbnail} alt={copy.referenceFor(title)} />
                    : <ProductIcon category={item.theme} size={56} />}
                </div>

                <div className="cart-item-body">
                  <div className="cart-item-head">
                    <div>
                      <p className="product-category">{copy.category}</p>
                      <h2>{title}</h2>
                    </div>
                    <button className="cart-remove" type="button" onClick={() => removeItem(item.id)}>{copy.remove}</button>
                  </div>

                  <dl className="cart-item-specs">
                    <div><dt>{copy.size}</dt><dd>{displaySize(item.sizeId, item.sizeLabel)}</dd></div>
                    <div><dt>{copy.orientation}</dt><dd>{item.orientation === "portrait" ? copy.portrait : copy.landscape}</dd></div>
                    <div><dt>{copy.frame}</dt><dd>{displayFrame(item.frameLabel)}</dd></div>
                    {item.subjects !== null && (
                      <div><dt>{copy.subjects}</dt><dd>{item.subjects}</dd></div>
                    )}
                    <div><dt>{copy.inscription}</dt><dd>{item.inscription || copy.none}</dd></div>
                    <div><dt>{copy.photos}</dt><dd>{copy.attached(item.photoCount)}</dd></div>
                  </dl>

                  <div className="cart-item-foot">
                    <div className="quantity-control">
                      <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1} aria-label={copy.decrease(title)}>−</button>
                      <span aria-live="polite">{item.quantity}</span>
                      <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= MAX_CART_QUANTITY} aria-label={copy.increase(title)}>+</button>
                    </div>
                    <p className="cart-line-total">
                      <span>{copy.each(item.unitPrice)}</span>
                      <strong>${item.unitPrice * item.quantity}</strong>
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="cart-summary" aria-labelledby="cart-summary-title">
          <p className="eyebrow">{copy.summaryEyebrow}</p>
          <h2 id="cart-summary-title">{copy.summaryTitle}</h2>
          <dl className="cart-totals">
            <div><dt>{copy.artworks}</dt><dd>{count}</dd></div>
            <div><dt>{copy.subtotal}</dt><dd>${subtotal}</dd></div>
            <div><dt>{copy.shipping}</dt><dd>{copy.nextStep}</dd></div>
            <div className="cart-total-row"><dt>{copy.total}</dt><dd>${subtotal}</dd></div>
          </dl>
          <p className="cart-note">{copy.note}</p>
          <Link className="button button-primary cart-checkout" href="/checkout/shipping">{copy.checkout}</Link>
          <Link className="text-link cart-continue" href="/customize">{copy.addAnother}</Link>
        </aside>
      </div>
    </>
  );
}
