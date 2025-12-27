import { IQuery } from '@nestjs/cqrs';

export interface SearchProductsFilters {
  query?: string;
  categoryId?: number;
  supplierId?: number;
  minPrice?: number;
  maxPrice?: number;
  attributes?: Record<string, string>;
  page?: number;
  limit?: number;
}

export class SearchProductsQuery implements IQuery {
  constructor(public readonly filters: SearchProductsFilters = {}) {}
}
