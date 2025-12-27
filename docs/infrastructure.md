# Infrastructure & Scaling

## 1. Service Architecture

- Stateless microservice following CQRS pattern
- Command/Query separation for better scalability and maintainability
- Event-driven synchronization between PostgreSQL (write model) and Elasticsearch (read model)
- RabbitMQ / Event bus optional for future event propagation (not required for MVP)

---

## 2. Technology Stack

- **Backend:** Node.js / NestJS
- **ORM:** Prisma (as per database schema)
- **Database:** PostgreSQL 14+
- **Search Engine:** Elasticsearch 8.x
- **Containerization:** Docker + Docker Compose
- **Caching (optional):** Redis for popular queries

---

## 3. Deployment (Sample)

```yaml
services:
  - Product Catalog Service (1+ replicas for MVP)
  - PostgreSQL (1 primary)
  - Elasticsearch cluster (1-3 nodes, for MVP 1 node is sufficient)
  - Redis (optional, for caching popular searches)
  - RabbitMQ (optional, for future event propagation)
```

> **Note:** High availability and horizontal scaling are optional improvements and not implemented in MVP.

---

## 4. Scaling Considerations

### Command Side (Writes)

- Writes go to PostgreSQL
- Event publishing optional for indexing

### Query Side (Reads)

- Read from Elasticsearch
- Redis cache optional for hot queries

### Database

- **PostgreSQL:** Indexing on frequently searched fields (e.g., `variants.total_sales`)
- **Elasticsearch:** Denormalized variant documents for fast search
- For MVP, no replicas needed; can scale horizontally in future

---

## 5. Monitoring & Observability (Optional)

- **Metrics:** Query latency, indexing lag
- **Logging:** Basic logs from NestJS and Elasticsearch
- **Alerts:** Errors > 1% or failed indexing events
- **Health Checks:** `/health` endpoint for service readiness

---

## 6. Notes

- Event bus / RabbitMQ is **optional for MVP**; can be added later for re-indexing events
- HA, replication, and auto-scaling are **future improvements**; not required for the initial deliverable
- Dockerized service ensures easy setup and portability

---

## Docker Compose Example (MVP)

```yaml
version: '3.8'

services:
  # PostgreSQL Database
  postgres:
    image: postgres:14
    container_name: product_catalog_db
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: product_catalog
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  # Elasticsearch
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.11.0
    container_name: product_catalog_es
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"
    ports:
      - "9200:9200"
    volumes:
      - es_data:/usr/share/elasticsearch/data

  # Product Catalog Service
  catalog_service:
    build: .
    container_name: product_catalog_service
    depends_on:
      - postgres
      - elasticsearch
    environment:
      DATABASE_URL: postgresql://postgres:postgres@postgres:5432/product_catalog
      ELASTICSEARCH_URL: http://elasticsearch:9200
      NODE_ENV: development
    ports:
      - "3000:3000"
    volumes:
      - ./src:/app/src

  # Redis (Optional - for caching)
  redis:
    image: redis:7
    container_name: product_catalog_redis
    ports:
      - "6379:6379"

volumes:
  postgres_data:
  es_data:
```

---

## Future Scaling Strategy

### Horizontal Scaling

- **Service:** Add more replicas behind a load balancer (e.g., NGINX, AWS ALB)
- **PostgreSQL:** Add read replicas for product detail queries
- **Elasticsearch:** Add more nodes and configure sharding (5 shards × 2 replicas for 50M variants)

### High Availability

- **Service:** Deploy across multiple availability zones
- **PostgreSQL:** Master-standby replication with automatic failover (e.g., Patroni)
- **Elasticsearch:** 3-node cluster with replica shards
- **RabbitMQ:** Clustered setup with mirrored queues

### Performance Optimization

- **Caching:** Redis for popular search queries (TTL: 5 minutes)
- **CDN:** Serve product images via CloudFront or similar
- **Connection Pooling:** PgBouncer for PostgreSQL
- **Query Optimization:** Elasticsearch query profiling and index tuning

---

*Infrastructure design focuses on simplicity for MVP with clear path to production-ready scaling*