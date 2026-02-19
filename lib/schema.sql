-- Marco's Pizza Offer Machine - SQLite Database Schema
-- Complete schema for stores, offers, sales, and external factors

PRAGMA foreign_keys = ON;

-- ============================================================
-- Stores
-- ============================================================
CREATE TABLE stores (
    id                  TEXT PRIMARY KEY,              -- e.g. CHI_001
    name                TEXT NOT NULL,                 -- Store display name
    address             TEXT,                          -- Full street address
    city                TEXT,                          -- City
    state               TEXT,                          -- State
    zip                 TEXT,                          -- ZIP code
    market              TEXT,                          -- DMA/market (Chicago, Dallas, etc.)
    open_date           TEXT,                          -- ISO date
    trade_area_income   INTEGER,                       -- Median household income
    population_density  TEXT,                          -- Urban/Suburban/Rural
    college_nearby      INTEGER,                       -- Boolean 0/1
    store_format        TEXT,                          -- Strip mall/Standalone/etc.
    delivery_radius     REAL,                          -- Miles
    avg_weekly_volume   REAL,                          -- Typical weekly revenue
    performance_tier    TEXT,                          -- Top 25%/Average/Bottom 25%
    competitor_count    INTEGER                        -- Pizza competitors within 3mi
);

-- ============================================================
-- Offer Catalog
-- ============================================================
CREATE TABLE offer_catalog (
    id                   TEXT PRIMARY KEY,             -- e.g. BOGO_LARGE
    name                 TEXT NOT NULL,                -- Display name
    offer_type           TEXT,                         -- BOGO/Percentage Off/Dollar Off/Combo/Free Item
    discount_value       TEXT,                         -- "50%", "$5", "Free"
    items_eligible       TEXT,                         -- What products qualify
    min_purchase         TEXT,                         -- Minimum requirement or "None"
    estimated_cogs_impact REAL,                        -- % COGS increase
    target_margin        REAL,                         -- Expected margin %
    performance_tier     TEXT,                         -- Top/Average/Under/Untested
    best_use_case        TEXT                          -- When this works best
);

-- ============================================================
-- Historical Offers
-- ============================================================
CREATE TABLE historical_offers (
    id                   INTEGER PRIMARY KEY AUTOINCREMENT,
    offer_catalog_id     TEXT REFERENCES offer_catalog(id),
    start_date           TEXT,                         -- ISO date
    end_date             TEXT,                         -- ISO date
    channel              TEXT,                         -- Email/App/Mass Media/Direct Mail/In-Store
    geographic_scope     TEXT,                         -- All stores / specific market
    stores_count         INTEGER,                      -- Number of participating stores
    total_redemptions    INTEGER,
    total_revenue        REAL,
    baseline_revenue     REAL,
    incremental_revenue  REAL,
    avg_ticket_with_offer REAL,
    avg_ticket_baseline  REAL,
    margin_with_offer    REAL,
    margin_baseline      REAL,
    new_customer_pct     REAL,
    repeat_rate_post     REAL,
    target_audience      TEXT,
    creative_theme       TEXT
);

-- ============================================================
-- Historical Offer Stores (junction table)
-- ============================================================
CREATE TABLE historical_offer_stores (
    historical_offer_id  INTEGER REFERENCES historical_offers(id),
    store_id             TEXT    REFERENCES stores(id),
    PRIMARY KEY (historical_offer_id, store_id)
);

-- ============================================================
-- Daily Sales
-- ============================================================
CREATE TABLE daily_sales (
    id                       INTEGER PRIMARY KEY AUTOINCREMENT,
    store_id                 TEXT REFERENCES stores(id),
    date                     TEXT,                     -- ISO date
    day_of_week              TEXT,                     -- Monday-Sunday
    total_revenue            REAL,
    transaction_count        INTEGER,
    avg_ticket               REAL,
    offer_code               TEXT,                     -- NULL when no offer used
    discount_amount          REAL,
    new_customer_count       INTEGER,
    returning_customer_count INTEGER
);

-- Index for fast time-series queries on daily_sales
CREATE INDEX idx_daily_sales_store_date ON daily_sales (store_id, date);

-- ============================================================
-- External Factors
-- ============================================================
CREATE TABLE external_factors (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    date              TEXT,                            -- ISO date
    market            TEXT,
    temperature_high  INTEGER,
    precipitation     TEXT,                            -- None/Light Rain/Heavy Rain/Snow
    is_holiday        INTEGER,                         -- Boolean 0/1
    holiday_name      TEXT,                            -- NULL when not a holiday
    school_status     TEXT,                            -- In Session/Summer Break/Spring Break/etc.
    local_event       TEXT                             -- NULL when no event
);
