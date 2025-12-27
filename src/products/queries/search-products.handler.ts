import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { SearchProductsQuery } from './search-products.query';
import { Inject, Logger } from '@nestjs/common';
import { Client } from '@elastic/elasticsearch';

export interface SearchResultItem {
  variantId: string;
  productId: number;
  title: string;
  category: number;
  supplierId: number;
  price: number;
  attributes: Record<string, string>;
  salesCount: number;
  popularityScore: number;
  score?: number;
}

export interface SearchProductsResult {
  items: SearchResultItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@QueryHandler(SearchProductsQuery)
export class SearchProductsHandler implements IQueryHandler<SearchProductsQuery> {
  private readonly logger = new Logger(SearchProductsHandler.name);
  private readonly INDEX_NAME = 'product_created';

  constructor(
    @Inject('ELASTICSEARCH_CLIENT') private readonly elastic: Client,
  ) {}

  async execute(query: SearchProductsQuery): Promise<SearchProductsResult> {
    const { filters } = query;
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const from = (page - 1) * limit;

    const must: any[] = [];
    const filter: any[] = [];

    if (filters.query) {
      must.push({
        multi_match: {
          query: filters.query,
          fields: ['title^2', 'attributes.*'],
          fuzziness: 'AUTO',
        },
      });
    }

    if (filters.categoryId) {
      filter.push({ term: { category: filters.categoryId } });
    }

    if (filters.supplierId) {
      filter.push({ term: { supplierId: filters.supplierId } });
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const rangeQuery: any = { range: { price: {} } };
      if (filters.minPrice !== undefined) {
        rangeQuery.range.price.gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        rangeQuery.range.price.lte = filters.maxPrice;
      }
      filter.push(rangeQuery);
    }

    if (filters.attributes) {
      for (const [key, value] of Object.entries(filters.attributes)) {
        filter.push({
          term: { [`attributes.${key}`]: value },
        });
      }
    }

    try {
      const response = await this.elastic.search({
        index: this.INDEX_NAME,
        from,
        size: limit,
        query: {
          function_score: {
            query: {
              bool: {
                must: must.length > 0 ? must : [{ match_all: {} }],
                filter,
              },
            },
            functions: [
              {
                field_value_factor: {
                  field: 'salesCount',
                  factor: 1.5,
                  modifier: 'log1p',
                  missing: 1,
                },
              },
              {
                field_value_factor: {
                  field: 'popularityScore',
                  factor: 1.2,
                  modifier: 'log1p',
                  missing: 1,
                },
              },
            ],
            score_mode: 'sum',
            boost_mode: 'multiply',
          },
        },
        sort: [
          { _score: { order: 'desc' } },
          { salesCount: { order: 'desc' } },
        ],
      });

      const hits = response.hits.hits;
      const total =
        typeof response.hits.total === 'number'
          ? response.hits.total
          : response.hits.total?.value || 0;

      const items: SearchResultItem[] = hits.map((hit: any) => ({
        ...hit._source,
        score: hit._score,
      }));

      return {
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      this.logger.error(`Search failed: ${error}`);
      throw error;
    }
  }
}
