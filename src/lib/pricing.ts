export const EXTRA_SUBJECT_FEE = 30;
export const MAX_SUBJECTS = 3;
export const MAX_QUANTITY = 5;

export type SizeId = "small" | "medium" | "large";

export type SizeOption = {
  id: SizeId;
  name: string;
  dimensions: string;
  inches: string;
  widthCm: number;
  heightCm: number;
  basePrice: number;
  frameFee: number;
  productionMin: number;
  productionMax: number;
};

export const sizeOptions: SizeOption[] = [
  { id: "small", name: "Small", dimensions: "20 × 25 cm", inches: "8 × 10 in", widthCm: 20, heightCm: 25, basePrice: 129, frameFee: 20, productionMin: 10, productionMax: 14 },
  { id: "medium", name: "Medium", dimensions: "30 × 40 cm", inches: "12 × 16 in", widthCm: 30, heightCm: 40, basePrice: 169, frameFee: 30, productionMin: 10, productionMax: 14 },
  { id: "large", name: "Large", dimensions: "40 × 50 cm", inches: "16 × 20 in", widthCm: 40, heightCm: 50, basePrice: 219, frameFee: 40, productionMin: 14, productionMax: 18 },
];

export function productionLabel(size: { productionMin: number; productionMax: number }) {
  return `${size.productionMin}–${size.productionMax} business days`;
}
