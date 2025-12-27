import { Client } from '@elastic/elasticsearch';

export const elasticsearchProvider = {
  provide: 'ELASTICSEARCH_CLIENT',
  useFactory: () => {
    const node = process.env.ELASTIC_NODE || 'http://localhost:9200';
    console.log(`Connecting to Elasticsearch at: ${node}`);
    return new Client({ node });
  },
};
