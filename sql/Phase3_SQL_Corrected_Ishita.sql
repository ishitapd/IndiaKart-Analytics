-- ============================================================
-- IndiaKart E-Commerce Analytics — CORRECTED SQL Queries
-- Analyst: Ishita | Date: October 2026
-- Engine: SQLite (corrected from MySQL-only syntax)
-- ============================================================
-- FIXES APPLIED:
--   - TINYINT(1) → INTEGER (SQLite compatible)
--   - Inline INDEX → separate CREATE INDEX statements
--   - DATE_FORMAT / STR_TO_DATE → strftime() for SQLite
--   - Query 1: GMV now labelled clearly as ALL-status (including Cancelled)
--   - Query 5: Fixed inflated return counts (was joining via order_items)
--              Now joins returns directly to orders for accurate counts
--   - All dates in CSVs are DD-MM-YYYY text; queries work on text columns
-- ============================================================

-- ============================================================
-- SECTION 1: CREATE TABLE STATEMENTS (SQLite-compatible)
-- ============================================================

CREATE TABLE IF NOT EXISTS suppliers (
    supplier_id       VARCHAR(10)    PRIMARY KEY,
    supplier_name     VARCHAR(100)   NOT NULL,
    contact_person    VARCHAR(80),
    email             VARCHAR(120),
    phone             VARCHAR(15)    NOT NULL,
    city              VARCHAR(50),
    state             VARCHAR(50),
    pincode           VARCHAR(10),
    category          VARCHAR(50),
    gstin             VARCHAR(20),
    payment_terms_days INTEGER,
    rating            DECIMAL(3,1),
    created_date      TEXT,            -- stored as DD-MM-YYYY text
    is_active         INTEGER DEFAULT 1 -- was TINYINT(1)
);

CREATE TABLE IF NOT EXISTS products (
    product_id        VARCHAR(10)    PRIMARY KEY,
    product_name      VARCHAR(150)   NOT NULL,
    category          VARCHAR(50)    NOT NULL,
    subcategory       VARCHAR(80),
    brand             VARCHAR(80),
    sku               VARCHAR(30)    UNIQUE,
    mrp               DECIMAL(10,2)  NOT NULL,
    selling_price     DECIMAL(10,2)  NOT NULL,
    cost_price        DECIMAL(10,2),
    gst_rate          INTEGER        DEFAULT 18,
    hsn_code          VARCHAR(10),
    weight_grams      INTEGER,
    supplier_id       VARCHAR(10)    REFERENCES suppliers(supplier_id),
    rating            DECIMAL(3,1),
    review_count      INTEGER        DEFAULT 0,
    is_active         INTEGER        DEFAULT 1, -- was TINYINT(1)
    launch_date       TEXT                        -- DD-MM-YYYY text
);

CREATE TABLE IF NOT EXISTS inventory (
    inventory_id          VARCHAR(10)  PRIMARY KEY,
    product_id            VARCHAR(10)  NOT NULL REFERENCES products(product_id),
    warehouse_location    VARCHAR(50),
    quantity_available    INTEGER      DEFAULT 0,
    quantity_reserved     INTEGER      DEFAULT 0,
    reorder_level         INTEGER,
    reorder_quantity      INTEGER,
    last_restocked_date   TEXT,        -- DD-MM-YYYY text
    unit_cost             DECIMAL(10,2),
    total_inventory_value DECIMAL(12,2),
    status                VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS customers (
    customer_id        VARCHAR(12)   PRIMARY KEY,
    first_name         VARCHAR(50)   NOT NULL,
    last_name          VARCHAR(50)   NOT NULL,
    email              VARCHAR(120)  UNIQUE,
    phone              VARCHAR(15),
    city               VARCHAR(50),
    state              VARCHAR(50),
    pincode            VARCHAR(10),
    gender             VARCHAR(10),
    age                INTEGER,
    segment            VARCHAR(20),
    registration_date  TEXT,          -- DD-MM-YYYY text
    last_login_date    TEXT,
    total_orders       INTEGER       DEFAULT 0,
    total_spent        DECIMAL(12,2) DEFAULT 0.00,
    is_verified        INTEGER       DEFAULT 0, -- was TINYINT(1)
    is_active          INTEGER       DEFAULT 1  -- was TINYINT(1)
);
-- Indexes separated from CREATE TABLE (was inline, MySQL-only)
CREATE INDEX IF NOT EXISTS idx_cust_segment ON customers(segment);
CREATE INDEX IF NOT EXISTS idx_cust_state   ON customers(state);

CREATE TABLE IF NOT EXISTS orders (
    order_id           VARCHAR(12)   PRIMARY KEY,
    customer_id        VARCHAR(12)   NOT NULL REFERENCES customers(customer_id),
    order_date         TEXT          NOT NULL,  -- DD-MM-YYYY text
    order_time         TEXT,
    status             VARCHAR(20)   NOT NULL,
    city               VARCHAR(50),
    state              VARCHAR(50),
    pincode            VARCHAR(10),
    total_amount       DECIMAL(12,2),
    gst_amount         DECIMAL(10,2),
    shipping_charge    DECIMAL(8,2)  DEFAULT 0,
    discount_amount    DECIMAL(10,2) DEFAULT 0,
    final_amount       DECIMAL(12,2) NOT NULL,
    payment_method     VARCHAR(30),
    shipping_partner   VARCHAR(50),
    tracking_id        VARCHAR(30),
    delivered_date     TEXT,          -- DD-MM-YYYY text, NULL if not delivered
    is_cod             INTEGER       DEFAULT 0, -- was TINYINT(1)
    channel            VARCHAR(20)
);
CREATE INDEX IF NOT EXISTS idx_ord_date     ON orders(order_date);
CREATE INDEX IF NOT EXISTS idx_ord_status   ON orders(status);
CREATE INDEX IF NOT EXISTS idx_ord_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_ord_state    ON orders(state);

CREATE TABLE IF NOT EXISTS order_items (
    item_id            VARCHAR(12)   PRIMARY KEY,
    order_id           VARCHAR(12)   NOT NULL REFERENCES orders(order_id),
    product_id         VARCHAR(10)   NOT NULL REFERENCES products(product_id),
    product_name       VARCHAR(150),
    category           VARCHAR(50),
    quantity           INTEGER       NOT NULL DEFAULT 1,
    unit_price         DECIMAL(10,2) NOT NULL,
    gst_rate           INTEGER,
    gst_amount         DECIMAL(10,2),
    discount_amount    DECIMAL(10,2) DEFAULT 0,
    total_price        DECIMAL(12,2) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_oi_order   ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_oi_product ON order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_oi_cat     ON order_items(category);

CREATE TABLE IF NOT EXISTS payments (
    payment_id         VARCHAR(12)   PRIMARY KEY,
    order_id           VARCHAR(12)   NOT NULL REFERENCES orders(order_id),
    customer_id        VARCHAR(12)   NOT NULL REFERENCES customers(customer_id),
    payment_date       TEXT          NOT NULL,  -- DD-MM-YYYY text
    payment_time       TEXT,
    payment_method     VARCHAR(30),
    amount             DECIMAL(12,2) NOT NULL,
    status             VARCHAR(20),
    transaction_id     VARCHAR(30)   UNIQUE,
    bank_name          VARCHAR(60),
    gateway            VARCHAR(40),
    refund_amount      DECIMAL(10,2) DEFAULT 0,
    refund_date        TEXT
);
CREATE INDEX IF NOT EXISTS idx_pay_date    ON payments(payment_date);
CREATE INDEX IF NOT EXISTS idx_pay_status  ON payments(status);
CREATE INDEX IF NOT EXISTS idx_pay_gateway ON payments(gateway);

CREATE TABLE IF NOT EXISTS returns (
    return_id          VARCHAR(10)   PRIMARY KEY,
    order_id           VARCHAR(12)   NOT NULL REFERENCES orders(order_id),
    customer_id        VARCHAR(12)   NOT NULL REFERENCES customers(customer_id),
    return_date        TEXT          NOT NULL,  -- DD-MM-YYYY text
    reason             VARCHAR(100),
    return_amount      DECIMAL(12,2),
    refund_status      VARCHAR(20),
    refund_date        TEXT,
    return_condition   VARCHAR(20),
    remarks            TEXT
);
CREATE INDEX IF NOT EXISTS idx_ret_date   ON returns(return_date);
CREATE INDEX IF NOT EXISTS idx_ret_refund ON returns(refund_status);


-- ============================================================
-- SECTION 2: CORRECTED KPI QUERIES
-- ============================================================

-- 1. Monthly Revenue Trend (GMV) — includes ALL statuses
--    NOTE: GMV by definition includes everything, even Cancelled.
--    For Net Revenue, filter to Delivered only.
SELECT
    substr(order_date,4,2) || '-' || substr(order_date,7,4) AS month_label,
    substr(order_date,7,4) || '-' || substr(order_date,4,2) AS sort_key,
    COUNT(order_id)              AS total_orders,
    SUM(final_amount)            AS gmv_inr,
    SUM(gst_amount)              AS total_gst,
    SUM(discount_amount)         AS total_discounts,
    AVG(final_amount)            AS avg_order_value,
    SUM(CASE WHEN status='Cancelled' THEN 1 ELSE 0 END) AS cancelled_orders
FROM orders
GROUP BY sort_key
ORDER BY sort_key;

-- 2. Category-wise Sales Performance (excludes Cancelled)
SELECT
    oi.category,
    COUNT(DISTINCT oi.order_id)  AS orders,
    SUM(oi.quantity)             AS units_sold,
    SUM(oi.total_price)          AS revenue_inr,
    ROUND(SUM(oi.total_price) * 100.0 /
          (SELECT SUM(total_price) FROM order_items), 2) AS revenue_share_pct,
    AVG(oi.unit_price)           AS avg_selling_price,
    SUM(oi.gst_amount)           AS gst_collected
FROM order_items oi
JOIN orders o ON oi.order_id = o.order_id
WHERE o.status NOT IN ('Cancelled')
GROUP BY oi.category
ORDER BY revenue_inr DESC;

-- 3. Customer Segment Analysis
SELECT
    c.segment,
    COUNT(c.customer_id)         AS customer_count,
    AVG(c.total_orders)          AS avg_orders,
    AVG(c.total_spent)           AS avg_clv_inr,
    SUM(c.total_spent)           AS segment_revenue_inr,
    ROUND(AVG(c.age), 1)         AS avg_age
FROM customers c
GROUP BY c.segment
ORDER BY avg_clv_inr DESC;

-- 4. Payment Method Distribution
SELECT
    payment_method,
    COUNT(*)                                                      AS transactions,
    SUM(amount)                                                   AS total_amount_inr,
    ROUND(AVG(amount), 2)                                         AS avg_txn_value,
    SUM(CASE WHEN status='Failed' THEN 1 ELSE 0 END)             AS failed_count,
    ROUND(100.0 * SUM(CASE WHEN status='Failed' THEN 1 ELSE 0 END)
          / COUNT(*), 2)                                          AS failure_rate_pct
FROM payments
GROUP BY payment_method
ORDER BY transactions DESC;

-- 5. Return Rate by Category — CORRECTED
--    BUG FIX: Original joined returns through order_items, inflating counts
--    because one return maps to multiple items. Now joins returns directly
--    to orders, then to order_items for category only.
SELECT
    oi.category,
    COUNT(DISTINCT r.return_id)  AS return_count,
    COUNT(DISTINCT o.order_id)   AS order_count,
    ROUND(100.0 * COUNT(DISTINCT r.return_id)
          / NULLIF(COUNT(DISTINCT o.order_id), 0), 2) AS return_rate_pct
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
LEFT JOIN returns r ON o.order_id = r.order_id
GROUP BY oi.category
ORDER BY return_rate_pct DESC;

-- 6. Top 10 Products by Revenue (Delivered only)
SELECT
    p.product_id, p.product_name, p.category, p.brand,
    SUM(oi.quantity)       AS units_sold,
    SUM(oi.total_price)    AS revenue_inr,
    AVG(p.rating)          AS product_rating
FROM order_items oi
JOIN products p  ON oi.product_id = p.product_id
JOIN orders o    ON oi.order_id   = o.order_id
WHERE o.status = 'Delivered'
GROUP BY p.product_id, p.product_name, p.category, p.brand
ORDER BY revenue_inr DESC
LIMIT 10;

-- 7. State-wise Revenue Map (Delivered only)
SELECT
    state,
    COUNT(DISTINCT customer_id)  AS customers,
    COUNT(order_id)              AS orders,
    SUM(final_amount)            AS revenue_inr,
    AVG(final_amount)            AS aov_inr
FROM orders
WHERE status = 'Delivered'
GROUP BY state
ORDER BY revenue_inr DESC;

-- 8. Inventory Health Check
SELECT
    i.warehouse_location,
    i.status,
    COUNT(*)                       AS product_count,
    SUM(i.quantity_available)      AS total_units,
    SUM(i.total_inventory_value)   AS inventory_value_inr,
    COUNT(CASE WHEN i.quantity_available < i.reorder_level THEN 1 END) AS below_reorder
FROM inventory i
GROUP BY i.warehouse_location, i.status
ORDER BY i.warehouse_location, i.status;

-- 9. Supplier Performance
SELECT
    s.supplier_id, s.supplier_name, s.category,
    COUNT(p.product_id)            AS products_supplied,
    AVG(p.rating)                  AS avg_product_rating,
    s.rating                       AS supplier_rating,
    s.payment_terms_days
FROM suppliers s
JOIN products p ON s.supplier_id = p.supplier_id
GROUP BY s.supplier_id, s.supplier_name, s.category, s.rating, s.payment_terms_days
ORDER BY avg_product_rating DESC;

-- 10. Cohort: New Customers by Month
SELECT
    substr(registration_date,4,2) || '-' || substr(registration_date,7,4) AS cohort_label,
    substr(registration_date,7,4) || '-' || substr(registration_date,4,2) AS sort_key,
    COUNT(customer_id)  AS new_customers,
    segment,
    SUM(total_orders)   AS orders_placed,
    SUM(total_spent)    AS revenue_inr
FROM customers
GROUP BY sort_key, segment
ORDER BY sort_key;

-- 11. Channel Performance
SELECT
    channel,
    COUNT(order_id)      AS orders,
    SUM(final_amount)    AS revenue_inr,
    AVG(final_amount)    AS avg_order_value,
    ROUND(SUM(CASE WHEN status='Cancelled' THEN 1 ELSE 0 END) * 100.0
          / COUNT(*), 2) AS cancel_rate_pct
FROM orders
GROUP BY channel
ORDER BY revenue_inr DESC;

-- 12. Festive Season Sales (Oct-Nov Diwali Window)
SELECT
    substr(order_date,7,4)  AS year,
    substr(order_date,4,2)  AS month,
    COUNT(order_id)         AS orders,
    SUM(final_amount)       AS revenue_inr
FROM orders
WHERE substr(order_date,4,2) IN ('10','11')
GROUP BY substr(order_date,7,4), substr(order_date,4,2)
ORDER BY 1, 2;
