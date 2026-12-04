"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useCart } from "@/components/cart-provider";
import { useLocale, type Locale } from "@/lib/i18n";
import { countries, getShippingServerSnapshot, getShippingSnapshot } from "@/lib/checkout";
import { createOrder } from "@/lib/orders";
import { recordNotification } from "@/lib/notifications";
import { shippingFor } from "@/lib/shipping";
import { sizeOptions, type SizeId } from "@/lib/pricing";
import type { ProductCategory } from "@/lib/products";
import {
  TEST_CARDS,
  formatCardNumber,
  formatExpiry,
  processTestPayment,
  savePaymentRecord,
  validateCard,
  type CardInput,
} from "@/lib/payment";

const noopSubscribe = () => () => {};

const EMPTY_CARD: CardInput = { cardNumber: "", expiry: "", cvc: "", cardName: "" };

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

const ZH_ERRORS: Record<string, string> = {
  "Enter the name shown on the card": "请输入卡片上的姓名",
  "Enter your card number": "请输入卡号",
  "This card number is not valid": "卡号无效",
  "Enter the expiry date": "请输入有效期",
  "Use MM/YY format": "请使用 MM/YY 格式",
  "Enter a month between 01 and 12": "请输入 01 至 12 之间的月份",
  "This card has expired": "该卡已过期",
  "Enter the 3 or 4 digit security code": "请输入 3 或 4 位安全码",
};

const TEST_CARD_ZH: Record<string, string> = {
  Succeeds: "支付成功",
  Declined: "被拒付",
  "Insufficient funds": "余额不足",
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
  cardLegend: string;
  testModeStrong: string;
  testModeText: string;
  cardName: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
  backReview: string;
  processing: string;
  pay: (total: number) => string;
  summaryEyebrow: string;
  artworksTitle: (count: number) => string;
  subtotal: string;
  shipping: string;
  total: string;
  note: string;
  yourCountry: string;
}> = {
  en: {
    eyebrow: "CHECKOUT · SECURE PAYMENT",
    title: "Payment",
    intro: "Your artwork is handmade to order. Payment reserves your place in the studio queue.",
    loading: "Loading checkout…",
    emptyTitle: "Your cart is empty.",
    emptyText: "Add a custom artwork before paying.",
    start: "Start a custom artwork",
    viewCart: "View cart",
    missingTitle: "Delivery details are missing.",
    missingText: "Enter your delivery address so we can calculate the total before payment.",
    enterDetails: "Enter delivery details",
    cardLegend: "Card details",
    testModeStrong: "Test mode.",
    testModeText: " No real money is charged. Use one of the test cards below.",
    cardName: "Name on card",
    cardNumber: "Card number",
    expiry: "Expiry date",
    cvc: "Security code",
    backReview: "← Back to review",
    processing: "Processing payment…",
    pay: (total) => `Pay $${total} USD`,
    summaryEyebrow: "ORDER SUMMARY",
    artworksTitle: (count) => `${count} ${count === 1 ? "artwork" : "artworks"}`,
    subtotal: "Subtotal",
    shipping: "Shipping",
    total: "Total",
    note: "USD. You will receive the order confirmation and design proof by email.",
    yourCountry: "your country",
  },
  zh: {
    eyebrow: "结算 · 安全支付",
    title: "支付",
    intro: "作品按需手工制作。完成支付后，即为您在工作室排定制作顺序。",
    loading: "正在加载结算…",
    emptyTitle: "购物车是空的。",
    emptyText: "请先添加定制作品，再进行支付。",
    start: "开始定制作品",
    viewCart: "查看购物车",
    missingTitle: "缺少配送信息。",
    missingText: "请填写收货地址，以便在支付前计算总额。",
    enterDetails: "填写配送信息",
    cardLegend: "银行卡信息",
    testModeStrong: "测试模式。",
    testModeText: "不会产生真实扣款，请使用下方任一测试卡。",
    cardName: "持卡人姓名",
    cardNumber: "卡号",
    expiry: "有效期",
    cvc: "安全码",
    backReview: "← 返回订单确认",
    processing: "正在处理支付…",
    pay: (total) => `支付 $${total} USD`,
    summaryEyebrow: "订单摘要",
    artworksTitle: (count) => `共 ${count} 件作品`,
    subtotal: "小计",
    shipping: "运费",
    total: "总计",
    note: "USD。订单确认与设计稿将通过邮件发送给您。",
    yourCountry: "您的国家",
  },
};

export function CheckoutPayment() {
  const router = useRouter();
  const { items, count, subtotal, hydrated, clearCart } = useCart();
  const shippingDetails = useSyncExternalStore(noopSubscribe, getShippingSnapshot, getShippingServerSnapshot);
  const [card, setCard] = useState<CardInput>(EMPTY_CARD);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState(false);
  const locale = useLocale();
  const copy = COPY[locale];

  const localize = (message?: string) => (message && locale === "zh" ? ZH_ERRORS[message] ?? message : message);
  const displayTitle = (theme: ProductCategory, fallback: string) => (locale === "zh" ? PRODUCT_ZH[theme] : fallback);
  const displaySize = (sizeId: SizeId, fallback: string) => {
    if (locale !== "zh") return fallback;
    const size = sizeOptions.find((option) => option.id === sizeId);
    return size ? `${SIZE_ZH[sizeId]} · ${size.dimensions}` : fallback;
  };
  const displayFrame = (frameLabel: string) => (locale === "zh" ? FRAME_ZH[frameLabel] ?? frameLabel : frameLabel);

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

  if (!shippingDetails) {
    return (
      <>
        {header}
        <div className="cart-empty">
          <h2>{copy.missingTitle}</h2>
          <p>{copy.missingText}</p>
          <div className="cart-empty-actions">
            <Link className="button button-primary" href="/checkout/shipping">{copy.enterDetails}</Link>
          </div>
        </div>
      </>
    );
  }

  const countryName = countries.find((country) => country.code === shippingDetails.country)?.name ?? copy.yourCountry;
  const shipping = shippingFor(shippingDetails.country, count);
  const total = subtotal + shipping.fee;

  function updateCard(field: keyof CardInput, value: string) {
    setCard((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[field];
        return next;
      });
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (processing || !shippingDetails) return;
    const nextErrors = validateCard(card);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setProcessing(true);
    const record = await processTestPayment(card, total);

    if (record.status === "success") {
      const order = createOrder({
        items,
        shipping: shippingDetails,
        subtotal,
        shippingFee: shipping.fee,
        total,
        payment: { brand: record.brand, last4: record.last4 },
      });
      clearCart();
      recordNotification(order, "order-confirmation");
      savePaymentRecord({ ...record, orderId: order.id, email: shippingDetails.email });
    } else {
      savePaymentRecord(record);
    }

    router.push("/order/result");
  }

  function fillTestCard(number: string) {
    setCard({ cardNumber: formatCardNumber(number), expiry: "12/30", cvc: "123", cardName: "Test Buyer" });
    setErrors({});
  }

  return (
    <>
      {header}
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <fieldset className="checkout-fieldset">
            <legend>{copy.cardLegend}</legend>
            <p className="test-mode-note">
              <strong>{copy.testModeStrong}</strong>{copy.testModeText}
            </p>

            <div className="test-cards">
              {TEST_CARDS.map((testCard) => (
                <button className="test-card" type="button" key={testCard.number} onClick={() => fillTestCard(testCard.number)}>
                  <span>{testCard.number}</span>
                  <small>{locale === "zh" ? TEST_CARD_ZH[testCard.outcome] ?? testCard.outcome : testCard.outcome}</small>
                </button>
              ))}
            </div>

            <div className="form-grid">
              <div className={`form-field form-field-full${errors.cardName ? " has-error" : ""}`}>
                <label htmlFor="cardName">{copy.cardName}</label>
                <input
                  id="cardName"
                  name="cardName"
                  className="text-input"
                  type="text"
                  autoComplete="cc-name"
                  value={card.cardName}
                  onChange={(event) => updateCard("cardName", event.target.value)}
                  aria-invalid={Boolean(errors.cardName)}
                  aria-describedby={errors.cardName ? "cardName-error" : undefined}
                />
                {errors.cardName && <p className="form-error" id="cardName-error" role="alert">{localize(errors.cardName)}</p>}
              </div>

              <div className={`form-field form-field-full${errors.cardNumber ? " has-error" : ""}`}>
                <label htmlFor="cardNumber">{copy.cardNumber}</label>
                <input
                  id="cardNumber"
                  name="cardNumber"
                  className="text-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="1234 5678 9012 3456"
                  value={card.cardNumber}
                  onChange={(event) => updateCard("cardNumber", formatCardNumber(event.target.value))}
                  aria-invalid={Boolean(errors.cardNumber)}
                  aria-describedby={errors.cardNumber ? "cardNumber-error" : undefined}
                />
                {errors.cardNumber && <p className="form-error" id="cardNumber-error" role="alert">{localize(errors.cardNumber)}</p>}
              </div>

              <div className={`form-field${errors.expiry ? " has-error" : ""}`}>
                <label htmlFor="expiry">{copy.expiry}</label>
                <input
                  id="expiry"
                  name="expiry"
                  className="text-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  placeholder="MM/YY"
                  value={card.expiry}
                  onChange={(event) => updateCard("expiry", formatExpiry(event.target.value))}
                  aria-invalid={Boolean(errors.expiry)}
                  aria-describedby={errors.expiry ? "expiry-error" : undefined}
                />
                {errors.expiry && <p className="form-error" id="expiry-error" role="alert">{localize(errors.expiry)}</p>}
              </div>

              <div className={`form-field${errors.cvc ? " has-error" : ""}`}>
                <label htmlFor="cvc">{copy.cvc}</label>
                <input
                  id="cvc"
                  name="cvc"
                  className="text-input"
                  type="password"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  placeholder="CVC"
                  value={card.cvc}
                  onChange={(event) => updateCard("cvc", event.target.value.replace(/\D/g, "").slice(0, 4))}
                  aria-invalid={Boolean(errors.cvc)}
                  aria-describedby={errors.cvc ? "cvc-error" : undefined}
                />
                {errors.cvc && <p className="form-error" id="cvc-error" role="alert">{localize(errors.cvc)}</p>}
              </div>
            </div>
          </fieldset>

          <div className="checkout-actions">
            <Link className="text-link" href="/checkout/review">{copy.backReview}</Link>
            <button className="button button-primary" type="submit" disabled={processing}>
              {processing ? copy.processing : copy.pay(total)}
            </button>
          </div>
        </form>

        <aside className="checkout-summary" aria-labelledby="payment-summary-title">
          <p className="eyebrow">{copy.summaryEyebrow}</p>
          <h2 id="payment-summary-title">{copy.artworksTitle(count)}</h2>
          <ul className="checkout-summary-list">
            {items.map((item) => (
              <li key={item.id}>
                <div>
                  <strong>{displayTitle(item.theme, item.themeTitle)}</strong>
                  <span>{displaySize(item.sizeId, item.sizeLabel)} · {displayFrame(item.frameLabel)}</span>
                </div>
                <span>×{item.quantity}</span>
              </li>
            ))}
          </ul>
          <dl className="cart-totals">
            <div><dt>{copy.subtotal}</dt><dd>${subtotal}</dd></div>
            <div><dt>{copy.shipping} · {countryName}</dt><dd>${shipping.fee}</dd></div>
            <div className="cart-total-row"><dt>{copy.total}</dt><dd>${total}</dd></div>
          </dl>
          <p className="cart-note">{copy.note}</p>
        </aside>
      </div>
    </>
  );
}
