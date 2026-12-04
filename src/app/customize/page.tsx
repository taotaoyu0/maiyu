import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomizationFlow } from "@/components/customization-flow";
import { products, type ProductCategory } from "@/lib/products";

export const metadata: Metadata = { title: "Customise Your Artwork" };

type CustomizePageProps = { searchParams: Promise<{ type?: string | string[] }> };

async function CustomizerContent({ searchParams }: CustomizePageProps) {
  const { type } = await searchParams;
  const initialType = typeof type === "string" && products.some((product) => product.slug === type)
    ? type as ProductCategory
    : null;

  return <CustomizationFlow initialType={initialType} />;
}

export default function CustomizePage(props: CustomizePageProps) {
  return (
    <main className="container customize-main">
      <Suspense fallback={<p className="customizer-help">Loading your customiser…</p>}>
        <CustomizerContent {...props} />
      </Suspense>
    </main>
  );
}
