"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useCart } from "@/components/cart-provider";
import { useLocale, type Locale } from "@/lib/i18n";
import { sizeOptions, type SizeId } from "@/lib/pricing";
import type { ProductCategory } from "@/lib/products";
import { deliveryEstimate, shippingFor } from "@/lib/shipping";
import {
  EMPTY_SHIPPING,
  countries,
  getShippingServerSnapshot,
  getShippingSnapshot,
  regionLabel,
  saveShippingDraft,
  validateShipping,
  type ShippingDetails,
} from "@/lib/checkout";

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

const ZH_ERRORS: Record<string, string> = {
  "Enter your full name": "请输入您的姓名",
  "Enter your email address": "请输入邮箱地址",
  "Enter a valid email address, e.g. name@example.com": "请输入有效的邮箱地址，例如 name@example.com",
  "Enter a phone number with at least 7 digits": "请输入至少 7 位数字的电话号码",
  "Select your delivery country": "请选择配送国家",
  "Enter your street address": "请输入街道地址",
  "Enter your city": "请输入城市",
  "Enter your state": "请输入所在州",
  "Enter your province": "请输入所在省份",
  "Enter your state or territory": "请输入州或领地",
  "Enter your state, province or region": "请输入州、省或地区",
  "Enter your postal code": "请输入邮政编码",
  "Enter a 5-digit ZIP code, e.g. 10001": "请输入 5 位 ZIP 编码，例如 10001",
  "Enter a postal code like K1A 0B1": "请输入邮政编码，例如 K1A 0B1",
  "Enter a valid UK postcode": "请输入有效的英国邮编",
  "Enter a 4-digit postcode": "请输入 4 位邮编",
  "Enter a postcode like 100-0001": "请输入邮编，例如 100-0001",
  "Enter a 6-digit postal code": "请输入 6 位邮编",
  "Enter a 5-digit postal code": "请输入 5 位邮编",
  "Enter a valid postal code": "请输入有效的邮编",
};

function zhRegionLabel(country: string) {
  if (country === "US") return "州";
  if (country === "CA") return "省";
  if (country === "AU") return "州或领地";
  return "州、省或地区";
}

const COPY: Record<Locale, {
  eyebrow: string;
  title: string;
  intro: string;
  contactLegend: string;
  fullName: string;
  email: string;
  emailHint: string;
  phone: string;
  phoneHint: string;
  optional: string;
  addressLegend: string;
  country: string;
  selectCountry: string;
  street: string;
  streetPlaceholder: string;
  address2: string;
  city: string;
  postalCode: string;
  backCart: string;
  continueToDelivery: string;
  summaryEyebrow: string;
  artworksTitle: (count: number) => string;
  artworks: string;
  subtotal: string;
  shipping: string;
  selectCountryShort: string;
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
  estimateNote: string;
  placeholder: string;
  emptyTitle: string;
  emptyText: string;
  start: string;
  viewCart: string;
}> = {
  en: {
    eyebrow: "CHECKOUT · STEP 1 OF 2",
    title: "Delivery details",
    intro: "Tell us where to send your artwork. We use your email for the design proof and every status update.",
    contactLegend: "Contact details",
    fullName: "Full name",
    email: "Email",
    emailHint: "Used for the design proof and order updates.",
    phone: "Phone",
    phoneHint: "Couriers may need this for delivery.",
    optional: "Optional",
    addressLegend: "Delivery address",
    country: "Country",
    selectCountry: "Select a country",
    street: "Street address",
    streetPlaceholder: "Street and number",
    address2: "Apartment, suite or building",
    city: "City",
    postalCode: "Postal code",
    backCart: "← Back to cart",
    continueToDelivery: "Continue to delivery",
    summaryEyebrow: "ORDER SUMMARY",
    artworksTitle: (count) => `${count} ${count === 1 ? "artwork" : "artworks"}`,
    artworks: "Artworks",
    subtotal: "Subtotal",
    shipping: "Shipping",
    selectCountryShort: "Select a country",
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
    estimateNote: "Counted from the day we receive a usable photo. Time spent waiting for your design approval is not included.",
    placeholder: "Select a delivery country to see shipping cost and estimated arrival.",
    emptyTitle: "Your cart is empty.",
    emptyText: "Add a custom artwork before entering delivery details.",
    start: "Start a custom artwork",
    viewCart: "View cart",
  },
  zh: {
    eyebrow: "结算 · 第 1 步，共 2 步",
    title: "配送信息",
    intro: "告诉我们作品寄往何处。您的邮箱将用于发送设计稿与每一步进度通知。",
    contactLegend: "联系信息",
    fullName: "姓名",
    email: "邮箱",
    emailHint: "用于接收设计稿与订单进度通知。",
    phone: "电话",
    phoneHint: "快递员配送时可能需要联系您。",
    optional: "选填",
    addressLegend: "收货地址",
    country: "国家",
    selectCountry: "选择国家",
    street: "街道地址",
    streetPlaceholder: "街道与门牌号",
    address2: "公寓、单元或楼栋",
    city: "城市",
    postalCode: "邮政编码",
    backCart: "← 返回购物车",
    continueToDelivery: "继续：配送方式",
    summaryEyebrow: "订单摘要",
    artworksTitle: (count) => `共 ${count} 件作品`,
    artworks: "作品数",
    subtotal: "小计",
    shipping: "运费",
    selectCountryShort: "请选择国家",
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
    estimateNote: "自我们收到可用照片之日起计算，等待您确认设计稿的时间不计入其中。",
    placeholder: "选择配送国家后，即可查看运费与预计送达时间。",
    emptyTitle: "购物车是空的。",
    emptyText: "请先添加定制作品，再填写配送信息。",
    start: "开始定制作品",
    viewCart: "查看购物车",
  },
};

type FieldProps = {
  id: string;
  label: string;
  optional?: boolean;
  optionalLabel: string;
  error?: string;
  hint?: string;
  full?: boolean;
  children: ReactNode;
};

function Field({ id, label, optional, optionalLabel, error, hint, full, children }: FieldProps) {
  return (
    <div className={`form-field${full ? " form-field-full" : ""}${error ? " has-error" : ""}`}>
      <label htmlFor={id}>{label}{optional && <span className="field-optional">{optionalLabel}</span>}</label>
      {children}
      {error
        ? <p className="form-error" id={`${id}-error`} role="alert">{error}</p>
        : hint ? <p className="form-hint" id={`${id}-hint`}>{hint}</p> : null}
    </div>
  );
}

export function CheckoutShipping() {
  const router = useRouter();
  const { items, count, subtotal, hydrated } = useCart();
  const draft = useSyncExternalStore(noopSubscribe, getShippingSnapshot, getShippingServerSnapshot);
  const [edited, setEdited] = useState<ShippingDetails | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const locale = useLocale();
  const copy = COPY[locale];

  const values = edited ?? draft ?? EMPTY_SHIPPING;
  const productionMin = items.length > 0
    ? Math.max(...items.map((item) => sizeOptions.find((size) => size.id === item.sizeId)?.productionMin ?? 10))
    : 10;
  const productionMax = items.length > 0
    ? Math.max(...items.map((item) => sizeOptions.find((size) => size.id === item.sizeId)?.productionMax ?? 14))
    : 14;
  const shipping = values.country ? shippingFor(values.country, count) : null;
  const estimate = values.country ? deliveryEstimate(values.country, count, productionMin, productionMax) : null;
  const countryName = countries.find((country) => country.code === values.country)?.name;
  const grandTotal = subtotal + (shipping?.fee ?? 0);
  const localize = (message?: string) => (message && locale === "zh" ? ZH_ERRORS[message] ?? message : message);
  const regionField = locale === "zh" ? zhRegionLabel(values.country) : regionLabel(values.country);
  const displayTitle = (theme: ProductCategory, fallback: string) => (locale === "zh" ? PRODUCT_ZH[theme] : fallback);
  const displaySize = (sizeId: SizeId, fallback: string) => {
    if (locale !== "zh") return fallback;
    const size = sizeOptions.find((option) => option.id === sizeId);
    return size ? `${SIZE_ZH[sizeId]} · ${size.dimensions}` : fallback;
  };
  const displayFrame = (frameLabel: string) => (locale === "zh" ? FRAME_ZH[frameLabel] ?? frameLabel : frameLabel);

  function updateField(field: keyof ShippingDetails, value: string) {
    setEdited({ ...values, [field]: value });
    if (errors[field]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[field];
        return next;
      });
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateShipping(values);
    setErrors(nextErrors);
    const firstField = Object.keys(nextErrors)[0];
    if (firstField) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstField}"]`)?.focus();
      return;
    }
    saveShippingDraft(values);
    router.push("/checkout/review");
  }

  const header = (
    <header className="checkout-heading">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h1>{copy.title}</h1>
      <p>{copy.intro}</p>
    </header>
  );

  if (hydrated && items.length === 0) {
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

  return (
    <>
      {header}
      <div className="checkout-layout">
        <form className="checkout-form" ref={formRef} onSubmit={handleSubmit} noValidate>
          <fieldset className="checkout-fieldset">
            <legend>{copy.contactLegend}</legend>
            <div className="form-grid">
              <Field id="fullName" label={copy.fullName} optionalLabel={copy.optional} error={localize(errors.fullName)}>
                <input
                  id="fullName"
                  name="fullName"
                  className="text-input"
                  type="text"
                  autoComplete="name"
                  value={values.fullName}
                  onChange={(event) => updateField("fullName", event.target.value)}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? "fullName-error" : undefined}
                />
              </Field>

              <Field id="email" label={copy.email} optionalLabel={copy.optional} hint={copy.emailHint} error={localize(errors.email)}>
                <input
                  id="email"
                  name="email"
                  className="text-input"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={values.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "email-error" : "email-hint"}
                />
              </Field>

              <Field id="phone" label={copy.phone} optionalLabel={copy.optional} hint={copy.phoneHint} error={localize(errors.phone)}>
                <input
                  id="phone"
                  name="phone"
                  className="text-input"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  value={values.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "phone-error" : "phone-hint"}
                />
              </Field>
            </div>
          </fieldset>

          <fieldset className="checkout-fieldset">
            <legend>{copy.addressLegend}</legend>
            <div className="form-grid">
              <Field id="country" label={copy.country} optionalLabel={copy.optional} full error={localize(errors.country)}>
                <select
                  id="country"
                  name="country"
                  className="text-input"
                  autoComplete="country"
                  value={values.country}
                  onChange={(event) => updateField("country", event.target.value)}
                  aria-invalid={Boolean(errors.country)}
                  aria-describedby={errors.country ? "country-error" : undefined}
                >
                  <option value="">{copy.selectCountry}</option>
                  {countries.map((country) => (
                    <option value={country.code} key={country.code}>{country.name}</option>
                  ))}
                </select>
              </Field>

              <Field id="address1" label={copy.street} optionalLabel={copy.optional} full error={localize(errors.address1)}>
                <input
                  id="address1"
                  name="address1"
                  className="text-input"
                  type="text"
                  autoComplete="address-line1"
                  placeholder={copy.streetPlaceholder}
                  value={values.address1}
                  onChange={(event) => updateField("address1", event.target.value)}
                  aria-invalid={Boolean(errors.address1)}
                  aria-describedby={errors.address1 ? "address1-error" : undefined}
                />
              </Field>

              <Field id="address2" label={copy.address2} optional optionalLabel={copy.optional} full>
                <input
                  id="address2"
                  name="address2"
                  className="text-input"
                  type="text"
                  autoComplete="address-line2"
                  value={values.address2}
                  onChange={(event) => updateField("address2", event.target.value)}
                />
              </Field>

              <Field id="city" label={copy.city} optionalLabel={copy.optional} error={localize(errors.city)}>
                <input
                  id="city"
                  name="city"
                  className="text-input"
                  type="text"
                  autoComplete="address-level2"
                  value={values.city}
                  onChange={(event) => updateField("city", event.target.value)}
                  aria-invalid={Boolean(errors.city)}
                  aria-describedby={errors.city ? "city-error" : undefined}
                />
              </Field>

              <Field id="region" label={regionField} optionalLabel={copy.optional} error={localize(errors.region)}>
                <input
                  id="region"
                  name="region"
                  className="text-input"
                  type="text"
                  autoComplete="address-level1"
                  value={values.region}
                  onChange={(event) => updateField("region", event.target.value)}
                  aria-invalid={Boolean(errors.region)}
                  aria-describedby={errors.region ? "region-error" : undefined}
                />
              </Field>

              <Field id="postalCode" label={copy.postalCode} optionalLabel={copy.optional} error={localize(errors.postalCode)}>
                <input
                  id="postalCode"
                  name="postalCode"
                  className="text-input"
                  type="text"
                  autoComplete="postal-code"
                  value={values.postalCode}
                  onChange={(event) => updateField("postalCode", event.target.value)}
                  aria-invalid={Boolean(errors.postalCode)}
                  aria-describedby={errors.postalCode ? "postalCode-error" : undefined}
                />
              </Field>
            </div>
          </fieldset>

          <div className="checkout-actions">
            <Link className="text-link" href="/cart">{copy.backCart}</Link>
            <button className="button button-primary" type="submit">{copy.continueToDelivery}</button>
          </div>
        </form>

        <aside className="checkout-summary" aria-labelledby="checkout-summary-title">
          <p className="eyebrow">{copy.summaryEyebrow}</p>
          <h2 id="checkout-summary-title">{copy.artworksTitle(count)}</h2>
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
            <div><dt>{copy.artworks}</dt><dd>{count}</dd></div>
            <div><dt>{copy.subtotal}</dt><dd>${subtotal}</dd></div>
            <div>
              <dt>{copy.shipping}{shipping && countryName ? ` · ${countryName}` : ""}</dt>
              <dd>{shipping ? `$${shipping.fee}` : copy.selectCountryShort}</dd>
            </div>
            <div className="cart-total-row"><dt>{copy.total}</dt><dd>${grandTotal}</dd></div>
          </dl>
          <p className="cart-note">{copy.note}</p>

          {estimate && countryName ? (
            <div className="delivery-estimate">
              <p className="eyebrow">{copy.estimateEyebrow}</p>
              <dl>
                <div><dt>{copy.designProof}</dt><dd>{copy.designProofValue}</dd></div>
                <div><dt>{copy.handcrafted}</dt><dd>{copy.businessDays(productionMin, productionMax)}</dd></div>
                <div><dt>{copy.shippingTo(countryName)}</dt><dd>{copy.days(estimate.transitMin, estimate.transitMax)}</dd></div>
                <div className="delivery-total"><dt>{copy.estimatedArrival}</dt><dd>{copy.weeks(estimate.weeksMin, estimate.weeksMax)}</dd></div>
              </dl>
              <p className="cart-note">{copy.estimateNote}</p>
            </div>
          ) : (
            <p className="delivery-placeholder">{copy.placeholder}</p>
          )}
        </aside>
      </div>
    </>
  );
}
