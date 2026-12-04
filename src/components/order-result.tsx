"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useLocale, type Locale } from "@/lib/i18n";
import { getPaymentServerSnapshot, getPaymentSnapshot } from "@/lib/payment";

const noopSubscribe = () => () => {};

const DECLINE_ZH: Record<string, string> = {
  "Your card was declined. Try a different card or contact your bank.": "您的银行卡被拒绝。请更换卡片或联系发卡行。",
  "Insufficient funds. Try a different card.": "余额不足，请更换一张卡片。",
};

const COPY: Record<Locale, {
  eyebrow: string;
  title: string;
  intro: string;
  noPaymentTitle: string;
  noPaymentText: string;
  backCart: string;
  start: string;
  successTitle: string;
  declinedTitle: string;
  successText: (total: number, brand: string, last4: string) => string;
  amount: string;
  card: string;
  status: string;
  paid: string;
  declined: string;
  orderNumber: string;
  keepNote: (email?: string) => string;
  timeline: { title: string; text: string }[];
  track: string;
  continueBrowsing: string;
  emailStudio: string;
  tryAnother: string;
  backToCart: string;
}> = {
  en: {
    eyebrow: "PAYMENT RESULT",
    title: "Your order",
    intro: "Payment outcome and the next steps for your custom artwork.",
    noPaymentTitle: "No payment found.",
    noPaymentText: "We could not find a recent payment in this browser. Start again from your cart.",
    backCart: "Back to cart",
    start: "Start a custom artwork",
    successTitle: "Payment received",
    declinedTitle: "Payment not completed",
    successText: (total, brand, last4) => `Thank you. We received $${total} USD from your ${brand} ending in ${last4}.`,
    amount: "Amount",
    card: "Card",
    status: "Status",
    paid: "Paid",
    declined: "Declined",
    orderNumber: "Order number",
    keepNote: (email) => `Keep this number to track your order.${email ? ` Your design proof will be emailed to ${email}.` : ""}`,
    timeline: [
      { title: "Design proof", text: "Within 2–3 business days we email a hand-drawn outline for your approval. Crafting starts after you confirm." },
      { title: "Handcrafting", text: "10–18 business days depending on size, including the frame and finishing." },
      { title: "Packed and shipped", text: "We send a tracking number by email. Transit takes 7–22 days depending on destination." },
    ],
    track: "Track this order",
    continueBrowsing: "Continue browsing",
    emailStudio: "Email the studio",
    tryAnother: "Try another card",
    backToCart: "Back to cart",
  },
  zh: {
    eyebrow: "支付结果",
    title: "您的订单",
    intro: "支付结果，以及这件定制作品的后续步骤。",
    noPaymentTitle: "未找到支付记录。",
    noPaymentText: "此浏览器中没有近期的支付记录，请从购物车重新开始。",
    backCart: "返回购物车",
    start: "开始定制作品",
    successTitle: "支付成功",
    declinedTitle: "支付未完成",
    successText: (total, brand, last4) => `感谢您。我们已收到您尾号为 ${last4} 的 ${brand} 卡支付的 $${total} USD。`,
    amount: "金额",
    card: "银行卡",
    status: "状态",
    paid: "已支付",
    declined: "未成功",
    orderNumber: "订单号",
    keepNote: (email) => `请保存此订单号以便查询订单。${email ? `设计稿将发送至 ${email}。` : ""}`,
    timeline: [
      { title: "设计稿", text: "2–3 个工作日内，我们会通过邮件发送手绘轮廓供您确认；确认后开始制作。" },
      { title: "手工制作", text: "根据尺寸不同，约需 10–18 个工作日，包含画框与装裱。" },
      { title: "包装发货", text: "我们会通过邮件发送物流单号。根据目的地不同，运输约需 7–22 天。" },
    ],
    track: "查询此订单",
    continueBrowsing: "继续浏览",
    emailStudio: "邮件联系工作室",
    tryAnother: "换一张卡试",
    backToCart: "返回购物车",
  },
};

export function OrderResult() {
  const record = useSyncExternalStore(noopSubscribe, getPaymentSnapshot, getPaymentServerSnapshot);
  const locale = useLocale();
  const copy = COPY[locale];

  const header = (
    <header className="checkout-heading">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h1>{copy.title}</h1>
      <p>{copy.intro}</p>
    </header>
  );

  if (!record) {
    return (
      <>
        {header}
        <div className="cart-empty">
          <h2>{copy.noPaymentTitle}</h2>
          <p>{copy.noPaymentText}</p>
          <div className="cart-empty-actions">
            <Link className="button button-primary" href="/cart">{copy.backCart}</Link>
            <Link className="button button-secondary" href="/customize">{copy.start}</Link>
          </div>
        </div>
      </>
    );
  }

  const success = record.status === "success";
  const declineMessage = locale === "zh" ? DECLINE_ZH[record.message] ?? record.message : record.message;

  return (
    <>
      {header}
      <div className={`result-card ${success ? "is-success" : "is-declined"}`}>
        <span className="result-mark" aria-hidden="true">{success ? "✓" : "!"}</span>
        <h2>{success ? copy.successTitle : copy.declinedTitle}</h2>
        <p>{success
          ? copy.successText(record.total, record.brand, record.last4)
          : declineMessage}</p>

        <dl className="result-details">
          <div><dt>{copy.amount}</dt><dd>${record.total} USD</dd></div>
          <div><dt>{copy.card}</dt><dd>{record.brand} •••• {record.last4}</dd></div>
          <div><dt>{copy.status}</dt><dd>{success ? copy.paid : copy.declined}</dd></div>
        </dl>

        {success ? (
          <>
            {record.orderId && (
              <div className="order-number">
                <span>{copy.orderNumber}</span>
                <strong>{record.orderId}</strong>
              </div>
            )}

            <p className="cart-note">{copy.keepNote(record.email)}</p>

            <ol className="order-timeline">
              {copy.timeline.map((step, index) => (
                <li key={step.title}>
                  <span className="timeline-step" aria-hidden="true">{index + 1}</span>
                  <div><strong>{step.title}</strong><p>{step.text}</p></div>
                </li>
              ))}
            </ol>

            <div className="result-actions">
              <Link className="button button-primary" href="/track-order">{copy.track}</Link>
              <Link className="button button-secondary" href="/">{copy.continueBrowsing}</Link>
              <a className="text-link result-contact" href="mailto:studio@maiyu.art">{copy.emailStudio}</a>
            </div>
          </>
        ) : (
          <div className="result-actions">
            <Link className="button button-primary" href="/checkout/payment">{copy.tryAnother}</Link>
            <Link className="button button-secondary" href="/cart">{copy.backToCart}</Link>
          </div>
        )}
      </div>
    </>
  );
}
