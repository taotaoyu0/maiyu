import type { Metadata } from "next";
import { CollectionGallery } from "@/components/collection-gallery";

export const metadata: Metadata = { title: "Custom Artwork Collection" };

export default function CollectionPage() {
  return (
    <main className="container collection-main">
      <CollectionGallery />
    </main>
  );
}
