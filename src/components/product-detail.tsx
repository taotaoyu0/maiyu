"use client";

import Image from "next/image";
import Link from "next/link";
import { ProductIcon } from "@/components/product-icon";
import { useLocale, type Locale } from "@/lib/i18n";
import { EXTRA_SUBJECT_FEE, sizeOptions, type SizeId } from "@/lib/pricing";
import type { Product, ProductCategory } from "@/lib/products";
import materialReference from "../../public/images/song-he-tong-chun.jpg";

const PRODUCT_ZH: Record<ProductCategory, { title: string; category: string; description: string; inclusion: string }> = {
  portrait: {
    title: "定制人像",
    category: "人物与纪念",
    description: "把珍视的人、纪念日或家庭时刻，化作一幅手工麦秆人像。",
    inclusion: "包含 1 位人物与简化背景",
  },
  pet: {
    title: "定制宠物画像",
    category: "心爱的伙伴",
    description: "以您最喜爱的一张照片，定格爱宠的神态与个性。",
    inclusion: "包含 1 只宠物与简化背景",
  },
  landscape: {
    title: "定制风景或建筑",
    category: "地点与回忆",
    description: "用麦秆天然的肌理，留住一处有意义的风景、家宅或地标。",
    inclusion: "包含 1 个主场景与构图调整",
  },
};

const SIZE_ZH: Record<SizeId, string> = { small: "小号", medium: "中号", large: "大号" };

const COPY: Record<Locale, {
  breadcrumb: string;
  breadcrumbLabel: string;
  visualLabel: string;
  visualNote: string;
  materialAlt: string;
  materialCaption: string;
  photoSource: string;
  priceFrom: string;
  priceNote: string;
  designReview: string;
  designReviewValue: string;
  handcrafting: string;
  handcraftingValue: string;
  cta: string;
  shipping: string;
  sizesTitle: string;
  artwork: string;
  frame: string;
  extraNote: (fee: number) => string;
  commissionLabel: string;
  notes: { title: string; text: string }[];
}> = {
  en: {
    breadcrumb: "Collection",
    breadcrumbLabel: "Breadcrumb",
    visualLabel: "COMMISSION ILLUSTRATION",
    visualNote: "Your photo, reinterpreted by hand.",
    materialAlt: "Golden wheat straw cranes showing the layered texture of the handmade material",
    materialCaption: "Actual wheat straw texture · craft reference only",
    photoSource: "Photo source",
    priceFrom: "From",
    priceNote: "USD · unframed",
    designReview: "Design review",
    designReviewValue: "2–3 business days",
    handcrafting: "Handcrafting",
    handcraftingValue: "10–14 days · 14–18 large",
    cta: "Start this custom artwork",
    shipping: "Worldwide delivery. Shipping is calculated during checkout.",
    sizesTitle: "Sizes & starting prices",
    artwork: "Artwork",
    frame: "Frame",
    extraNote: (fee) => `Extra person or pet: +$${fee} each. Framed pieces include a warm-white mat, backing and shatter-resistant front panel.`,
    commissionLabel: "Commission process details",
    notes: [
      { title: "Review your design", text: "Receive one design proof by email, with one small adjustment included before crafting begins." },
      { title: "Expect natural variation", text: "Each piece is handmade from natural straw, so subtle variations are part of its character." },
      { title: "Made for your story", text: "This is an artistic interpretation, not a photo-realistic print. Your reference guides the composition." },
    ],
  },
  zh: {
    breadcrumb: "作品集",
    breadcrumbLabel: "面包屑导航",
    visualLabel: "定制效果示意",
    visualNote: "您的照片，由手工重新演绎。",
    materialAlt: "金色麦秆仙鹤，展现手工材料的层叠肌理",
    materialCaption: "真实麦秆纹理 · 仅作工艺参考",
    photoSource: "图片来源",
    priceFrom: "起价",
    priceNote: "USD · 不含画框",
    designReview: "设计确认",
    designReviewValue: "2–3 个工作日",
    handcrafting: "手工制作",
    handcraftingValue: "10–14 天 · 大号 14–18 天",
    cta: "开始定制这件作品",
    shipping: "全球配送，运费将在结算时计算。",
    sizesTitle: "尺寸与起价",
    artwork: "作品",
    frame: "画框",
    extraNote: (fee) => `每增加一人或一只宠物：+$${fee}。带框作品含暖白色卡纸、背板与防碎前面板。`,
    commissionLabel: "定制流程说明",
    notes: [
      { title: "审阅设计稿", text: "通过邮件收到一份设计稿，开始制作前可提出一次小幅调整。" },
      { title: "天然差异，独一无二", text: "每幅作品皆以天然麦秆手工制作，细微差异正是它的独特之处。" },
      { title: "为您的故事而作", text: "这是一次艺术化的演绎，而非照片级复刻；您的参考照片会引导整体构图。" },
    ],
  },
};

export function ProductDetail({ product }: { product: Product }) {
  const locale = useLocale();
  const copy = COPY[locale];
  const localized = locale === "zh" ? PRODUCT_ZH[product.slug] : null;
  const title = localized?.title ?? product.title;

  return (
    <main className="container product-detail-main">
      <nav className="breadcrumbs" aria-label={copy.breadcrumbLabel}>
        <Link href="/collection">{copy.breadcrumb}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>

      <div className="product-detail-grid">
        <section className="product-gallery" aria-label={`${title} visual references`}>
          <div className={`product-detail-visual product-visual-${product.slug}`}>
            <span>{copy.visualLabel}</span>
            <ProductIcon category={product.slug} size={180} />
            <p>{copy.visualNote}</p>
          </div>
          <figure className="material-reference">
            <Image src={materialReference} alt={copy.materialAlt} sizes="(max-width: 900px) 90vw, 48vw" />
            <figcaption>
              <span>{copy.materialCaption}</span>
              <a href="https://yguixi.com/works/10" target="_blank" rel="noopener noreferrer">{copy.photoSource}</a>
            </figcaption>
          </figure>
        </section>

        <section className="product-info" aria-labelledby="product-title">
          <p className="eyebrow">{localized?.category ?? product.category}</p>
          <h1 id="product-title">{title}</h1>
          <p className="product-detail-lead">{localized?.description ?? product.description}</p>
          <p className="detail-inclusion">{localized?.inclusion ?? product.inclusion}</p>

          <div className="detail-price">
            <span>{copy.priceFrom}</span><strong>${product.startingPrice}</strong><small>{copy.priceNote}</small>
          </div>
          <div className="detail-facts">
            <div><span>{copy.designReview}</span><strong>{copy.designReviewValue}</strong></div>
            <div><span>{copy.handcrafting}</span><strong>{copy.handcraftingValue}</strong></div>
          </div>

          <Link className="button button-primary detail-cta" href={`/customize?type=${product.slug}`}>{copy.cta}</Link>
          <p className="detail-shipping">{copy.shipping}</p>

          <section className="size-section" aria-labelledby="sizes-title">
            <h2 id="sizes-title">{copy.sizesTitle}</h2>
            <div className="size-list">
              {sizeOptions.map((size) => (
                <div className="size-row" key={size.id}>
                  <div><strong>{size.dimensions}</strong><span>{locale === "zh" ? SIZE_ZH[size.id] : size.name} · {size.inches}</span></div>
                  <div><span>{copy.artwork}</span><strong>${size.basePrice}</strong></div>
                  <div><span>{copy.frame}</span><strong>+${size.frameFee}</strong></div>
                </div>
              ))}
            </div>
            <p>{copy.extraNote(EXTRA_SUBJECT_FEE)}</p>
          </section>
        </section>
      </div>

      <section className="commission-notes" aria-label={copy.commissionLabel}>
        {copy.notes.map((note) => (
          <article key={note.title}><h2>{note.title}</h2><p>{note.text}</p></article>
        ))}
      </section>
    </main>
  );
}
