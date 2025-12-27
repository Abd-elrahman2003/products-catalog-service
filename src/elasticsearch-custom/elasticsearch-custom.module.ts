import { Global, Module } from '@nestjs/common';
import { elasticsearchProvider } from '../config/elastic.config';

@Global()
@Module({
  providers: [elasticsearchProvider],
  exports: ['ELASTICSEARCH_CLIENT'],
})
export class ElasticsearchCustomModule {}
