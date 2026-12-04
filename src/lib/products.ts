export type ProductCategory = "portrait" | "pet" | "landscape";

export type Product = {
  slug: ProductCategory;
  title: string;
  category: string;
  filterLabel: string;
  description: string;
  inclusion: string;
  startingPrice: number;
};

export const products: Product[] = [
  {
    slug: "portrait",
    title: "Custom Portrait",
    category: "PEOPLE & MILESTONES",
    filterLabel: "Portraits",
    description: "Turn a cherished person, anniversary or family moment into a handmade wheat straw portrait.",
    inclusion: "Includes 1 person and a simplified background",
    startingPrice: 129,
  },
  {
    slug: "pet",
    title: "Custom Pet Portrait",
    category: "BELOVED COMPANIONS",
    filterLabel: "Pets",
    description: "Celebrate the character of a beloved pet with an artwork created from your favourite photograph.",
    inclusion: "Includes 1 pet and a simplified background",
    startingPrice: 129,
  },
  {
    slug: "landscape",
    title: "Custom Landscape or Architecture",
    category: "PLACES & MEMORIES",
    filterLabel: "Landscapes",
    description: "Preserve a meaningful landscape, home or landmark through the natural texture of wheat straw.",
    inclusion: "Includes 1 main scene and composition adjustments",
    startingPrice: 129,
  },
];
