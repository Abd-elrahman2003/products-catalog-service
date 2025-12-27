import { Controller, Get, Query } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SearchProductsQuery } from './queries/search-products.query';
import {
  SearchProductsDto,
  SearchProductsResponseDto,
} from './dto/search-products.dto';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('search')
  @ApiOperation({
    summary: 'Search products',
    description:
      'Search products and variants from Elasticsearch with ranking by best selling',
  })
  @ApiResponse({
    status: 200,
    description: 'Search results with pagination',
    type: SearchProductsResponseDto,
  })
  async search(
    @Query() searchDto: SearchProductsDto,
  ): Promise<SearchProductsResponseDto> {
    const filters = {
      query: searchDto.query,
      categoryId: searchDto.categoryId
        ? Number(searchDto.categoryId)
        : undefined,
      supplierId: searchDto.supplierId
        ? Number(searchDto.supplierId)
        : undefined,
      minPrice: searchDto.minPrice ? Number(searchDto.minPrice) : undefined,
      maxPrice: searchDto.maxPrice ? Number(searchDto.maxPrice) : undefined,
      page: searchDto.page ? Number(searchDto.page) : 1,
      limit: searchDto.limit ? Number(searchDto.limit) : 10,
    };

    return this.queryBus.execute(new SearchProductsQuery(filters));
  }
}
