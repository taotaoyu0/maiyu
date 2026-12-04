import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductDetail } from "@/components/product-detail";
import { products } from "@/lib/products";

type ProductPageProps = { params: Promise<{ slug: string }> };

function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  return { title: getProduct(slug)?.title ?? "Custom Artwork" };
}

async function ProductDetails({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  return <ProductDetail product={product} />;
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<main className="container product-detail-main"><p className="eyebrow">LOADING ARTWORK</p></main>}>
      <ProductDetails params={params} />
    </Suspense>
  );
}
