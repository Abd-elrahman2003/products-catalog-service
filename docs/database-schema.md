## Database Design (PostgreSQL Schema)

### Supplier Table
```sql
CREATE TABLE suppliers (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR NOT NULL,
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_suppliers_name ON suppliers(name);
```

### Category Table
```sql
CREATE TABLE categories (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR NOT NULL,
  slug        VARCHAR UNIQUE NOT NULL,
  category_id INT NULL
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_categories_name ON categories(name);
```

### Product Table
```sql
CREATE TABLE products (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR NOT NULL,
  description   TEXT,
  thumb         TEXT
  supplier_id   INT NOT NULL REFERENCES suppliers(id),
  category_id   INT NOT NULL REFERENCES categories(id),
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_products_supplier ON products(supplier_id);
CREATE INDEX idx_products_category ON products(category_id);
```

### Variant Table
```sql
CREATE TABLE variants (
  id          SERIAL PRIMARY KEY,
  product_id  INT NOT NULL REFERENCES products(id),
  sku         VARCHAR UNIQUE NOT NULL,
  price       DECIMAL NOT NULL,
  stock       INT NOT NULL,
  total_sales INT DEFAULT 0,
  attributes  JSONB,
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_variants_product ON variants(product_id);
CREATE INDEX idx_variants_total_sales ON variants(total_sales);
```

### Relationships & ERD

```
┌────────────┐       ┌────────────┐       ┌────────────┐
│  Supplier  │       │  Category  │       │  Product   │
│            │       │            │       │            │
│ • id       │       │ • id       │       │ • id       │
│ • name     │       │ • name     │       │ • name     │
└──────┬─────┘       │ • slug     │       │ • desc     │
       │             └──────┬─────┘       │ • supp_id  │
       │                    │             │ • cat_id   │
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
