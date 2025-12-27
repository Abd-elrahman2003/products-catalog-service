# Questions & Answers

## 1. What would you change in the solution if the ranking will be based on most viewed items or the most/best reviewed?

### Most Viewed Items

I already added a `totalViews` field in the Variant model. For each product view, I would increment this counter. Then, I would simply modify the Elasticsearch query to use `totalViews` instead of `salesCount` in the ranking function.

### Best Reviewed Items

I would introduce two rating factors:

1. **Average star rating** - calculated from user reviews
2. **Positive comments ratio** - percentage of good reviews

In the Elasticsearch scoring formula, I would weight the average rating higher (e.g., 3x multiplier) to prioritize well-reviewed products.

---

## 2. How would you think about linking relevant products together?

**Example:**

- Supplier A has a Red T-shirt V-Neck
- Supplier B has a Red T-shirt V-Neck & Green T-Shirt

### Approach

Products can be linked together by:

- **Category matching** - products in the same category are related
- **Attribute matching** - products with similar attributes (color, size, type) are related
- **Supplier is ignored** - relevance is based on product characteristics, not supplier

### Recommendation Strategy

For recommendations, I would consider:

1. **Category + Attributes** - recommend products from the same category with similar attributes
2. **View chain** - "users who viewed this also viewed..." based on browsing patterns
3. **Business priority** - if there's a demand from a specific supplier, prioritize their products (useful for pickup optimization from one location)

---

## 3. How would you think about securing such service?

### API Level

- **Authentication** - JWT tokens for user identity verification
- **Authorization** - RBAC (Role-Based Access Control) system
- **Rate Limiting** - applied at API Gateway level to prevent abuse

### Infrastructure Level

- **WAF** - Web Application Firewall for protection against common attacks
- **Secrets Management** - secure storage for credentials and API keys
- **HTTPS/TLS** - encrypted traffic for all communications

### Data Level

- **Audit Logging** - track all sensitive operations
- **Data Encryption** - encrypt sensitive data at rest
- **Replications & Backups** - ensure data durability and disaster recovery

---

## 4. What would be the type of servers needed for such service? Would it be RAM or CPU optimized types of machines and why?

**Answer: Memory (RAM) Optimized**

### Reasoning

- The system is **read-heavy** - search operations dominate the workload
- **Elasticsearch** requires significant in-memory data buffers for fast query performance
- If we add a **caching layer** (e.g., Redis), it would also benefit from more RAM
- There is **no heavy CPU processing** in the current system architecture - most operations are I/O bound, not compute bound

Therefore, RAM-optimized instances (e.g., AWS r5/r6i series) would be the best choice for this service.
