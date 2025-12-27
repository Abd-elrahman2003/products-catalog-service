export interface ElasticDocument {
  variantId: string;
  productId: number;
  title: string;
  category: number;
  supplierId: number;
  price: number;
  attributes: Record<string, string>;
  salesCount: number;
  popularityScore: number;
}
