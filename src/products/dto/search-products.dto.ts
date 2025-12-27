import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SearchProductsDto {
  @ApiPropertyOptional({
    description: 'Search query text',
    example: 'iPhone',
  })
  query?: string;

  @ApiPropertyOptional({
    description: 'Filter by category ID',
    example: 5,
  })
  categoryId?: number;

  @ApiPropertyOptional({
    description: 'Filter by supplier ID',
    example: 1,
  })
  supplierId?: number;

  @ApiPropertyOptional({
    description: 'Minimum price',
    example: 100,
  })
  minPrice?: number;

  @ApiPropertyOptional({
    description: 'Maximum price',
    example: 1000,
  })
  maxPrice?: number;

  @ApiPropertyOptional({
    description: 'Page number',
    example: 1,
    default: 1,
  })
  page?: number;

  @ApiPropertyOptional({
    description: 'Items per page',
    example: 10,
    default: 10,
  })
  limit?: number;
}

export class SearchResultItemDto {
  @ApiProperty({ description: 'Variant SKU', example: 'IP15P-128-BLK' })
  variantId: string;

  @ApiProperty({ description: 'Product ID', example: 1 })
  productId: number;

  @ApiProperty({ description: 'Product title', example: 'iPhone 15 Pro' })
  title: string;

  @ApiProperty({ description: 'Category ID', example: 5 })
  category: number;

  @ApiProperty({ description: 'Supplier ID', example: 1 })
  supplierId: number;

  @ApiProperty({ description: 'Price', example: 999.99 })
  price: number;

  @ApiProperty({
    description: 'Product attributes',
    example: { color: 'Black', storage: '128GB' },
  })
  attributes: Record<string, string>;

  @ApiProperty({ description: 'Total sales count', example: 150 })
  salesCount: number;

  @ApiProperty({ description: 'Popularity score', example: 500 })
  popularityScore: number;

  @ApiPropertyOptional({ description: 'Search relevance score', example: 12.5 })
  score?: number;
}

export class SearchProductsResponseDto {
  @ApiProperty({ type: [SearchResultItemDto] })
  items: SearchResultItemDto[];

  @ApiProperty({ description: 'Total items found', example: 100 })
  total: number;

  @ApiProperty({ description: 'Current page', example: 1 })
  page: number;

  @ApiProperty({ description: 'Items per page', example: 10 })
  limit: number;

  @ApiProperty({ description: 'Total pages', example: 10 })
  totalPages: number;
}
