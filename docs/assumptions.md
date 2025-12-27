# Assumptions & Design Decisions

## Assumptions

1. **CQRS-inspired approach**: Read (search) operations are separated from write (add/update/delete) operations.

2. **Two data stores**: PostgreSQL is the source of truth for writes; Elasticsearch is used for fast search and ranking.

3. **Event-driven sync**: An Event Bus ensures any changes in PostgreSQL are synchronized to Elasticsearch.

4. **Message broker optional**: For future re-indexing or event publishing, a broker like RabbitMQ/Kafka can be used.

5. **Focus on search**: Add/update/delete operations will be pseudo-implemented or via seed scripts; main task is the search API.

6. **Variants are searchable entities**: Users search for specific variants (e.g., color/size/product attributes).

---

## Design Decisions

### 1. Why CQRS?

- To separate read and write paths and allow independent scaling.
- Elasticsearch is optimized for search, PostgreSQL is optimized for writes.

### 2. Why Event Bus / Broker?

- Simplifies synchronization between PostgreSQL and Elasticsearch.
- Makes future re-indexing easy without modifying core code.

### 3. Why Variants as main search unit?

- Each variant has its own SKU, price, stock, and attributes.
- Makes it easier for users to find exactly the item they want.

### 4. Eventual consistency is acceptable

- Search results can lag a few seconds behind writes.
- Product page will always fetch correct data from PostgreSQL.

### 5. Out of scope / pseudo implementations

- Add/update/delete operations are minimal or handled via seed scripts.
- Focus is on implementing `/search` endpoint.

---

## Summary

This design prioritizes **search performance** and **scalability** by leveraging CQRS pattern with PostgreSQL as the write model and Elasticsearch as the read model. The event-driven architecture ensures data consistency while maintaining system flexibility for future enhancements.