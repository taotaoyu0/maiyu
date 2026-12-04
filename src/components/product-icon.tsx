import type { ProductCategory } from "@/lib/products";

export function ProductIcon({ category, size = 104 }: { category: ProductCategory; size?: number }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {category === "portrait" && <>
        <rect x="18" y="14" width="84" height="92" rx="4" />
        <circle cx="60" cy="45" r="15" />
        <path d="M34 91c3-19 13-29 26-29s23 10 26 29" />
      </>}
      {category === "pet" && <>
        <ellipse cx="60" cy="78" rx="25" ry="21" />
        <circle cx="33" cy="51" r="10" />
        <circle cx="53" cy="37" r="10" />
        <circle cx="76" cy="39" r="10" />
        <circle cx="93" cy="58" r="10" />
        <path d="M43 77c5-8 29-8 34 0M50 88c6 5 14 5 20 0" />
      </>}
      {category === "landscape" && <>
        <rect x="14" y="18" width="92" height="84" rx="4" />
        <circle cx="82" cy="41" r="10" />
        <path d="M22 88l28-39 18 22 12-15 18 32H22zM43 58l7-9 7 9" />
      </>}
    </svg>
  );
}
