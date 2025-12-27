# Product Catalog Service

A NestJS product catalog service with Elasticsearch search, CQRS pattern, and Transactional Outbox.

## Tech Stack

| Package             | Version | Description       |
| ------------------- | ------- | ----------------- |
| **NestJS**          | ^11.0.1 | Node.js framework |
| **Prisma**          | ^6.5.0  | Database ORM      |
| **Elasticsearch**   | 8.x     | Search engine     |
| **@nestjs/swagger** | ^11.2.3 | API documentation |
| **@nestjs/cqrs**    | ^11.0.3 | CQRS pattern      |

## Quick Start

### 1. Create environment file

Create `.env`:

```env
DB_USER=postgres
DB_PASSWORD=postgres
DB=product_catalog
```

### 2. Run

```bash
cd docker
docker-compose up -d --build
```

Done! The app will:

- Start PostgreSQL & Elasticsearch
- Run database migrations
- Clear & seed the database
- Start the application

### 3. Access

| Service          | URL                       |
| ---------------- | ------------------------- |
| **API**          | http://localhost:3000     |
| **Swagger Docs** | http://localhost:3000/api |
| **Kibana**       | http://localhost:5601     |
| **Adminer**      | http://localhost:8082     |

## API

### Search Products

```
GET /products/search?query=iPhone&minPrice=500&limit=10
```

| Parameter    | Type   | Description         |
| ------------ | ------ | ------------------- |
| `query`      | string | Search text         |
| `categoryId` | number | Filter by category  |
| `supplierId` | number | Filter by supplier  |
| `minPrice`   | number | Minimum price       |
| `maxPrice`   | number | Maximum price       |
| `page`       | number | Page (default: 1)   |
| `limit`      | number | Limit (default: 10) |

## Stop

```bash
docker-compose down
```

Remove data:

```bash
docker-compose down -v
```
