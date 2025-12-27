# System Design - Product Catalog Service

## 1. Overview

This microservice handles storing and searching products in an e-commerce platform. It supports product variants and attributes, and search results are ranked based on best-selling products.

### Key Requirements

- Product catalog supports variants (separate Variant model)
- Products linked to suppliers
- Category hierarchy supported
- Search supports any attribute and free text
- **50 million variants** across products
- **10 million monthly active users**
- **Average 10 searches per user per month**

### Assumptions

- Most operations are **read-heavy** (searches), writes are minimal
- **Eventual consistency** is acceptable (slight lag between updates and search index)
- Variants are primary searchable entities
- Dynamic attributes per product type stored as JSON
- RabbitMQ / Event bus used for async indexing events (optional, for future improvements)

---

## 2. Architecture Components

> The system follows a **CQRS (Command Query Responsibility Segregation)** pattern:
> - **PostgreSQL**: Write Model (source of truth)
> - **Elasticsearch**: Read Model (optimized for search)
> - **Event-driven synchronization** keeps both models in sync

### API Gateway / Client

- Receives client requests (web or mobile)
- Routes requests to the Product Catalog Service
- Example: `GET /search?q=tshirt&color=red&size=M`

### Product Catalog Service

**Command Side (Write Operations)**
- Handles product/variant creation, updates, deletes
- Writes to PostgreSQL
- Publishes events for indexing
- Endpoints: `POST /products`, `PUT /products/:id`, etc.

**Query Side (Read Operations)**
- Handles search queries
- Reads from Elasticsearch
- Exposes `/search` endpoint

### PostgreSQL (Write Model)

- Stores normalized relational data
- Tables: suppliers, categories, products, variants
- Indexed on frequently queried fields (e.g., `variants.total_sales`)

### Elasticsearch (Read Model)

- Indexes **Variants** as searchable documents
- Each variant document contains denormalized product, supplier, category, and attribute data
- Supports:
  - Full-text search on product name & description
  - Attribute filters
  - Ranking by `total_sales` + text relevance

### Event Bus / Message Queue

- Optional for MVP; propagates write changes to the read model
- Events: `VariantCreated`, `VariantUpdated`, `VariantDeleted`, `ProductUpdated`

---

## 3. High-level CQRS Flow

```
                ┌─────────────────────────┐
                │  Product Catalog Service │
                └────────┬─────────┬───────┘
                         │         │
                ┌────────▼──┐   ┌──▼─────────┐
                │  Command  │   │   Query    │
                │   Side    │   │   Side     │
                └────┬──────┘   └──┬─────────┘
                     │              │
                Write│              │Read
                     │              │
                ┌────▼──────┐   ┌──▼─────────┐
                │PostgreSQL │   │Elasticsearch│
                │  (Write   │   │   (Read    │
                │   Model)  │   │   Model)   │
                └────┬──────┘   └────────────┘
                     │
                ┌────▼──────┐
                │Event Bus  │
                │(Async Sync)│
                └───────────┘
```

---

## 4. Data Flow

### Write Flow

1. Client sends `POST /products` or `PUT /variants/:id`
2. Service writes to **PostgreSQL**
3. Publishes event for indexing (optional RabbitMQ)
4. Event handler updates **Elasticsearch**
5. Returns success to client

### Search Flow

1. Client sends `GET /search` with query and filters
2. Service queries **Elasticsearch**
3. Filters and ranking applied
4. Returns paginated list of variants with denormalized product info

---

## 5. Database Design (PostgreSQL Schema)

### Suppliers

```sql
CREATE TABLE suppliers (
  id SERIAL PRIMARY KEY,
  name VARCHAR NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Categories

```sql
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR NOT NULL,
  slug VARCHAR UNIQUE NOT NULL,
  parent_id INT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Products

```sql
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR NOT NULL,
  description TEXT,
  supplier_id INT NOT NULL REFERENCES suppliers(id),
  category_id INT NOT NULL REFERENCES categories(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Variants

```sql
CREATE TABLE variants (
  id SERIAL PRIMARY KEY,
  product_id INT NOT NULL REFERENCES products(id),
  sku VARCHAR UNIQUE NOT NULL,
  price DECIMAL NOT NULL,
  stock INT NOT NULL,
  total_sales INT DEFAULT 0,
  attributes JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## 6. Elasticsearch Index Structure

### Index Configuration

- **Index Name**: `variants`
- **Documents**: Each variant is indexed as a separate document with denormalized data

### Sample Document Structure

```json
{
  "variant_id": 123,
  "sku": "TSH-RED-M-VNECK",
  "price": 29.99,
  "stock": 150,
  "total_sales": 15400,
  "attributes": {
    "color": "red",
    "size": "M",
    "neck": "V",
    "material": "cotton"
  },
  "product": {
    "id": 45,
    "name": "Classic T-Shirt",
    "description": "Comfortable cotton t-shirt"
  },
  "supplier": {
    "id": 8,
    "name": "Fashion Co."
  },
  "category": {
    "id": 12,
    "name": "Men's Apparel",
    "slug": "mens-apparel"
  }
}
```

### Capabilities

- **Full-text search** on product name and description
- **Filtering** on attributes (color, size, material, etc.)
- **Sorting** by popularity (`total_sales`) + text relevance

---

## 7. Search API Design

### Endpoint

```
GET /search
```

### Query Parameters

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `q` | string | Free text search | `tshirt` |
| `category` | string | Category slug filter | `mens-apparel` |
| `supplier` | string | Supplier name filter | `Fashion Co.` |
| `attributes` | JSON | Attribute filters | `{"color":"red","size":"M"}` |
| `min_price` | number | Minimum price | `20` |
| `max_price` | number | Maximum price | `50` |
| `sort` | string | Sort order | `best_selling`, `price_asc`, `price_desc` |
| `page` | number | Page number (1-indexed) | `1` |
| `limit` | number | Results per page | `20` |

### Sample Request

```http
GET /search?q=tshirt&attributes={"color":"red","size":"M"}&sort=best_selling&page=1&limit=20
```

### Sample Response

```json
{
  "total_results": 1247,
  "page": 1,
  "limit": 20,
  "total_pages": 63,
  "variants": [
    {
      "variant_id": 123,
      "sku": "TSH-RED-M-VNECK",
      "price": 29.99,
      "stock": 150,
      "total_sales": 15400,
      "attributes": {
        "color": "red",
        "size": "M",
        "neck": "V"
      },
      "product": {
        "id": 45,
        "name": "Classic T-Shirt",
        "description": "Comfortable cotton t-shirt"
      },
      "supplier": {
        "name": "Fashion Co."
      },
      "category": {
        "name": "Men's Apparel"
      }
    }
  ]
}
```

### Ranking Strategy

**Multi-factor scoring:**

1. **Primary**: `total_sales` (descending) - popularity indicator
2. **Secondary**: Text relevance `_score` from Elasticsearch
3. **Boost factors**:
   - Exact match on product name: 2x
   - Phrase match: 1.5x
   - In-stock items prioritized

### Elasticsearch Query Example

```json
{
  "query": {
    "bool": {
      "must": [
        {
          "multi_match": {
            "query": "tshirt",
            "fields": ["product.name^2", "product.description"],
            "type": "best_fields"
          }
        }
      ],
      "filter": [
        { "term": { "attributes.color": "red" } },
        { "term": { "attributes.size": "M" } },
        { "range": { "stock": { "gt": 0 } } }
      ]
    }
  },
  "sort": [
    { "total_sales": "desc" },
    { "_score": "desc" }
  ],
  "from": 0,
  "size": 20
}
```

---

## 8. Entity Relationship Diagram

```
┌────────────┐       ┌────────────┐       ┌────────────┐
│  Supplier  │       │  Category  │       │  Product   │
│            │       │            │       │            │
│ • id       │       │ • id       │       │ • id       │
│ • name     │       │ • name     │       │ • name     │
└──────┬─────┘       │ • slug     │       │ • desc     │
       │             │ • parent   │       │ • supp_id  │
       │             └──────┬─────┘       │ • cat_id   │
       │                    │             └──────┬─────┘
       │ 1                  │ 1                  │
       └───────────*────────┴──────────*─────────┘
                             │
                             │ 1
                             │
                             │ *
                       ┌─────▼──────┐
                       │  Variant   │
                       │            │
                       │ • id       │
                       │ • prod_id  │
                       │ • sku      │
                       │ • price    │
                       │ • stock    │
                       │ • sales    │
                       │ • attrs    │
                       └────────────┘
```

---

## 9. Notes

- **RabbitMQ / Event Bus** is optional for MVP; useful for async re-indexing
- **Eventual consistency** is acceptable; updates may take a few seconds to appear in search
- **Caching (Redis)** and replication are optional future improvements
- **Dockerized setup** ensures easy deployment and portability
- Focus is on implementing the `/search` endpoint for MVP
- Write operations (CRUD) can be pseudo-implemented or handled via seed scripts

---

## 10. Performance Considerations

### Expected Load

- **100M searches/month** (10M users × 10 searches)
- **~38 searches/second** (average)
- **~200-300 searches/second** (peak hours)

### Optimization Strategies

1. **Caching**: Redis for popular search queries (TTL: 5 minutes)
2. **Elasticsearch Sharding**: Distribute 50M variants across multiple shards
3. **Connection Pooling**: PgBouncer for PostgreSQL connections
4. **CDN**: Serve product images via CDN
5. **Index Optimization**: Tune Elasticsearch refresh interval and replica settings

---

*End of System Design Document*