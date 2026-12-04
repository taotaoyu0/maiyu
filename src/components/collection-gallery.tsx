"use client";

import Link from "next/link";
import { useState } from "react";
import { ProductIcon } from "@/components/product-icon";
import { products, type ProductCategory } from "@/lib/products";
import { useLocale, type Locale } from "@/lib/i18n";

type Filter = "all" | ProductCategory;

const filters: { value: Filter; en: string; zh: string }[] = [
  { value: "all", en: "All themes", zh: "全部主题" },
  { value: "portrait", en: "Portraits", zh: "人像" },
  { value: "pet", en: "Pets", zh: "宠物" },
  { value: "landscape", en: "Landscapes", zh: "风景" },
];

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

const COPY: Record<Locale, {
  eyebrow: string;
  title: string;
  intro: string;
  filterLabel: string;
  count: (visible: number, total: number) => string;
  customLabel: string;
  from: string;
  view: (title: string) => string;
  viewDetails: string;
  note: string;
}> = {
  en: {
    eyebrow: "THE CUSTOM COLLECTION",
    title: "Choose what you want to remember.",
    intro: "Start with a theme, then make it personal with your own photograph, size and frame.",
    filterLabel: "Filter custom artwork themes",
    count: (visible, total) => `Showing ${visible} of ${total} themes`,
    customLabel: "CUSTOM WHEAT STRAW",
    from: "From",
    view: (title) => `View ${title}`,
    viewDetails: "View details →",
    note: "Category illustrations are used while verified commission photography is being prepared. Starting prices exclude frames and international delivery.",
  },
  zh: {
    eyebrow: "定制作品集",
    title: "选择您想珍藏的记忆。",
    intro: "从一个主题开始，用您的照片、尺寸与画框，让它成为专属之作。",
    filterLabel: "筛选定制主题",
    count: (visible, total) => `显示 ${visible} / ${total} 个主题`,
    customLabel: "定制麦秆画",
    from: "起价",
    view: (title) => `查看 ${title}`,
    viewDetails: "查看详情 →",
    note: "在正式作品照片完成前，类别暂以插画示意。起价不含画框与国际运费。",
  },
};

export function CollectionGallery() {
  const [activeFilter, setActiveFilter] = useState<Filter>("all");
  const locale = useLocale();
  const copy = COPY[locale];
  const visibleProducts = activeFilter === "all" ? products : products.filter((product) => product.slug === activeFilter);

  return (
    <>
      <header className="collection-heading">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
      </header>

      <div className="filter-bar">
        <div className="filter-options" role="group" aria-label={copy.filterLabel}>
          {filters.map((filter) => (
            <button
              className="filter-button"
              type="button"
              key={filter.value}
              aria-pressed={activeFilter === filter.value}
              onClick={() => setActiveFilter(filter.value)}
            >
              {locale === "zh" ? filter.zh : filter.en}
            </button>
          ))}
        </div>
        <p className="filter-count" aria-live="polite">{copy.count(visibleProducts.length, products.length)}</p>
      </div>

      <div className="collection-grid">
        {visibleProducts.map((product) => {
          const localized = locale === "zh" ? PRODUCT_ZH[product.slug] : null;
          const title = localized?.title ?? product.title;
          return (
            <article className="product-card" key={product.slug}>
              <div className={`product-visual product-visual-${product.slug}`}>
                <span>{copy.customLabel}</span>
                <ProductIcon category={product.slug} />
              </div>
              <div className="product-card-body">
                <div>
                  <p className="product-category">{localized?.category ?? product.category}</p>
                  <h2>{title}</h2>
                </div>
                <p className="product-description">{localized?.description ?? product.description}</p>
                <p className="product-inclusion">{localized?.inclusion ?? product.inclusion}</p>
                <div className="product-card-footer">
                  <p className="product-price">{copy.from} <strong>${product.startingPrice}</strong><span>USD</span></p>
                  <Link className="product-link" href={`/products/${product.slug}`} aria-label={copy.view(title)}>{copy.viewDetails}</Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <p className="collection-note">{copy.note}</p>
    </>
  );
}
