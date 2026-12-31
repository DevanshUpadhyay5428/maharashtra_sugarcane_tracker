-- ============================================================================
-- MAHARASHTRA SUGARCANE SUPPLY CHAIN TRACKER — BASELINE MIGRATION
-- Generated from JPA entities (Spring Boot 4.1.0, Hibernate 7.x)
-- Target: PostgreSQL 16+
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. ENUMERATED TYPES
-- ============================================================================
DO $$ BEGIN
    CREATE TYPE app_user_role AS ENUM ('FARMER', 'LOGISTICS', 'MILL');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE trip_status AS ENUM ('open', 'awarded', 'in_transit', 'delivered', 'settled', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE bid_status AS ENUM ('pending', 'accepted', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE mill_shipment_status AS ENUM ('open', 'awarded', 'in_transit', 'delivered', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE payment_kind AS ENUM ('MILL_TO_FARMER', 'FARMER_TO_LOGISTICS', 'MILL_TO_LOGISTICS');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE payment_status AS ENUM ('CREATED', 'PENDING', 'PAID', 'FAILED', 'EXPIRED', 'REFUNDED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================================
-- 2. CORE USERS TABLE (app_users)
-- ============================================================================
CREATE TABLE app_users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role app_user_role NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    farmer_id VARCHAR(64),
    plot_address VARCHAR(500),
    vehicle_number VARCHAR(32),
    contractor_name VARCHAR(100),
    mill_name VARCHAR(140),
    mill_license VARCHAR(64),
    mill_id VARCHAR(48),
    mobile_number VARCHAR(20),
    avatar_data BYTEA,
    avatar_content_type VARCHAR(100),
    upi_id VARCHAR(120),
    upi_qr_data BYTEA,
    upi_qr_content_type VARCHAR(100),
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(254),
    updated_at TIMESTAMP WITHOUT TIME ZONE,
    updated_by VARCHAR(254)
);

CREATE INDEX idx_app_users_email_lower ON app_users (LOWER(email));
CREATE INDEX idx_app_users_role ON app_users (role);
CREATE INDEX idx_app_users_mill_id ON app_users (mill_id);

-- ============================================================================
-- 3. SUGAR MILL ENTITY (sugar_mills)
-- ============================================================================
CREATE TABLE sugar_mills (
    id VARCHAR(48) PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    district VARCHAR(100) NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    address VARCHAR(500),
    contact_email VARCHAR(254),
    contact_phone VARCHAR(32),
    crushing_capacity_tcd INTEGER,
    distillery_capacity_klpd INTEGER,
    base_frp_per_mt NUMERIC(10, 2),
    license_number VARCHAR(100),
    commissionerate_zone VARCHAR(100),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(254),
    updated_at TIMESTAMP WITHOUT TIME ZONE,
    updated_by VARCHAR(254)
);

CREATE INDEX idx_sugar_mills_district ON sugar_mills (district);
CREATE INDEX idx_sugar_mills_is_active ON sugar_mills (is_active);

-- ============================================================================
-- 4. FARMER TRIPS (supply_trips)
-- ============================================================================
CREATE TABLE supply_trips (
    trip_id VARCHAR(48) PRIMARY KEY,
    farmer_email VARCHAR(254) NOT NULL,
    farmer_id VARCHAR(64),
    farmer_name VARCHAR(100),
    plot_id VARCHAR(48),
    plot_address VARCHAR(500),
    district VARCHAR(100),
    plot_lat DOUBLE PRECISION,
    plot_lng DOUBLE PRECISION,
    target_mill_id VARCHAR(48) NOT NULL,
    target_mill_name VARCHAR(200),
    mill_lat DOUBLE PRECISION,
    mill_lng DOUBLE PRECISION,
    cane_variety VARCHAR(100),
    crop_type VARCHAR(50),
    quantity_mt DOUBLE PRECISION NOT NULL,
    quantity_quintals DOUBLE PRECISION,
    harvest_date DATE,
    harvest_window VARCHAR(100),
    harvested_at TIMESTAMP WITH TIME ZONE,
    dispatched_at TIMESTAMP WITH TIME ZONE,
    arrived_at TIMESTAMP WITH TIME ZONE,
    distance_km DOUBLE PRECISION,
    transit_mins INTEGER,
    formatted_transit VARCHAR(100),
    highway_corridor VARCHAR(100),
    status trip_status NOT NULL DEFAULT 'open',
    demo_seeded BOOLEAN NOT NULL DEFAULT FALSE,
    awarded_bid_id VARCHAR(48),
    awarded_fare_inr DOUBLE PRECISION,
    gate_pass_code VARCHAR(100),
    reschedule_requested BOOLEAN NOT NULL DEFAULT FALSE,
    reschedule_note VARCHAR(300),
    reschedule_requested_by VARCHAR(254),
    reschedule_requested_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(254),
    updated_at TIMESTAMP WITHOUT TIME ZONE,
    updated_by VARCHAR(254)
);

CREATE INDEX idx_supply_trips_farmer_email ON supply_trips (farmer_email);
CREATE INDEX idx_supply_trips_target_mill_id ON supply_trips (target_mill_id);
CREATE INDEX idx_supply_trips_status ON supply_trips (status);
CREATE INDEX idx_supply_trips_harvest_date ON supply_trips (harvest_date);
CREATE INDEX idx_supply_trips_awarded_bid_id ON supply_trips (awarded_bid_id);

-- ============================================================================
-- 5. TRANSPORTER BIDS (trip_bids)
-- ============================================================================
CREATE TABLE trip_bids (
    bid_id VARCHAR(48) PRIMARY KEY,
    trip_id VARCHAR(48) NOT NULL REFERENCES supply_trips(trip_id) ON DELETE CASCADE,
    transporter_email VARCHAR(254) NOT NULL,
    transporter_id VARCHAR(36),
    transporter_name VARCHAR(100),
    vehicle_type VARCHAR(100),
    vehicle_reg_no VARCHAR(32),
    proposed_fare_inr DOUBLE PRECISION NOT NULL,
    rate_per_mt_inr DOUBLE PRECISION,
    eta_pickup_hrs DOUBLE PRECISION,
    rating DOUBLE PRECISION,
    notes TEXT,
    status bid_status NOT NULL DEFAULT 'pending',
    demo_seeded BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(254),
    updated_at TIMESTAMP WITHOUT TIME ZONE,
    updated_by VARCHAR(254)
);

CREATE UNIQUE INDEX uk_trip_bid_owner ON trip_bids (trip_id, transporter_email);
CREATE INDEX idx_trip_bids_transporter_email ON trip_bids (transporter_email);
CREATE INDEX idx_trip_bids_status ON trip_bids (status);

-- ============================================================================
-- 6. TRIP HISTORY (trip_history)
-- ============================================================================
CREATE TABLE trip_history (
    id BIGSERIAL PRIMARY KEY,
    trip_id VARCHAR(48) NOT NULL,
    actor_email VARCHAR(254),
    action VARCHAR(100) NOT NULL,
    details TEXT,
    occurred_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_trip_history_trip_id ON trip_history (trip_id);
CREATE INDEX idx_trip_history_occurred_at ON trip_history (occurred_at);

-- ============================================================================
-- 7. WEIGHBRIDGE BATCHES (weighbridge_batches)
-- ============================================================================
CREATE TABLE weighbridge_batches (
    batch_id VARCHAR(48) PRIMARY KEY,
    mill_email VARCHAR(254) NOT NULL,
    trip_id VARCHAR(48),
    farmer_id VARCHAR(64),
    farmer_name VARCHAR(100),
    cane_variety VARCHAR(100),
    mill_id VARCHAR(48),
    gross_weight_mt DOUBLE PRECISION NOT NULL,
    tare_weight_mt DOUBLE PRECISION NOT NULL,
    raw_cane_mt DOUBLE PRECISION,
    trash_deduction_pct DOUBLE PRECISION,
    trash_deduction_mt DOUBLE PRECISION,
    net_payable_mt DOUBLE PRECISION,
    net_payable_quintals DOUBLE PRECISION,
    pol_pct DOUBLE PRECISION,
    brix_pct DOUBLE PRECISION,
    purity_pct DOUBLE PRECISION,
    estimated_recovery_pct DOUBLE PRECISION,
    reducing_sugars_pct DOUBLE PRECISION,
    dextran_ppm DOUBLE PRECISION,
    base_frp_per_mt DOUBLE PRECISION,
    recovery_premium_per_mt DOUBLE PRECISION,
    quality_adj_per_mt DOUBLE PRECISION,
    freshness_adj_per_mt DOUBLE PRECISION,
    final_rate_per_mt DOUBLE PRECISION,
    total_payable_inr DOUBLE PRECISION,
    timestamp VARCHAR(100),
    arrived_at TIMESTAMP WITH TIME ZONE,
    delta_t_hours DOUBLE PRECISION,
    freshness_class VARCHAR(50),
    payout_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    confirmed_at TIMESTAMP WITH TIME ZONE,
    confirmed_by VARCHAR(254),
    demo_seeded BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(254),
    updated_at TIMESTAMP WITHOUT TIME ZONE,
    updated_by VARCHAR(254)
);

CREATE INDEX idx_weighbridge_batches_mill_email ON weighbridge_batches (mill_email);
CREATE INDEX idx_weighbridge_batches_trip_id ON weighbridge_batches (trip_id);
CREATE INDEX idx_weighbridge_batches_farmer_id ON weighbridge_batches (farmer_id);
CREATE INDEX idx_weighbridge_batches_mill_id ON weighbridge_batches (mill_id);
CREATE INDEX idx_weighbridge_batches_arrived_at ON weighbridge_batches (arrived_at);
CREATE INDEX idx_weighbridge_batches_payout_confirmed ON weighbridge_batches (payout_confirmed);

-- ============================================================================
-- 8. MILL PRODUCTION RECORDS (mill_production_records)
-- ============================================================================
CREATE TABLE mill_production_records (
    id BIGINT PRIMARY KEY,
    mill_email VARCHAR(254) NOT NULL,
    year INTEGER NOT NULL,
    cane_crushed_mt BIGINT NOT NULL,
    sugar_mt BIGINT NOT NULL,
    ethanol_kl BIGINT NOT NULL,
    bagasse_mt BIGINT NOT NULL,
    molasses_mt BIGINT NOT NULL,
    demo_seeded BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(254),
    updated_at TIMESTAMP WITHOUT TIME ZONE,
    updated_by VARCHAR(254),
    CONSTRAINT uk_mill_production_email_year UNIQUE (mill_email, year)
);

CREATE INDEX idx_mill_production_records_mill_email ON mill_production_records (mill_email);
CREATE INDEX idx_mill_production_records_year ON mill_production_records (year);

-- ============================================================================
-- 9. SEASON PARAMETERS (season_parameters)
-- ============================================================================
CREATE TABLE season_parameters (
    id BIGSERIAL PRIMARY KEY,
    season_label VARCHAR(100) NOT NULL,
    effective_from DATE NOT NULL,
    frp_per_quintal NUMERIC(10, 2) NOT NULL,
    base_recovery_pct NUMERIC(6, 2) NOT NULL,
    premium_per_tenth_pct_per_quintal NUMERIC(8, 2) NOT NULL,
    min_recovery_pct NUMERIC(6, 2) NOT NULL,
    floor_frp_per_quintal NUMERIC(10, 2) NOT NULL,
    source VARCHAR(200) NOT NULL,
    updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 10. PRICING POLICY (pricing_policy)
-- ============================================================================
CREATE TABLE pricing_policy (
    id BIGSERIAL PRIMARY KEY,
    fresh_hours DOUBLE PRECISION NOT NULL,
    grace_hours DOUBLE PRECISION NOT NULL,
    stale_hours DOUBLE PRECISION NOT NULL,
    fresh_bonus_per_mt DOUBLE PRECISION NOT NULL,
    penalty_per_hour_beyond_grace DOUBLE PRECISION NOT NULL,
    max_freshness_penalty_per_mt DOUBLE PRECISION NOT NULL,
    pol_loss_units_per_day DOUBLE PRECISION NOT NULL,
    note VARCHAR(240) NOT NULL
);

-- ============================================================================
-- 11. FARMER PLOTS (farmer_plots)
-- ============================================================================
CREATE TABLE farmer_plots (
    id VARCHAR(48) PRIMARY KEY,
    owner_email VARCHAR(254) NOT NULL,
    label VARCHAR(100),
    address VARCHAR(500),
    district VARCHAR(100),
    variety VARCHAR(100),
    lat DOUBLE PRECISION,
    lng DOUBLE PRECISION,
    area_ha DOUBLE PRECISION
);

CREATE INDEX idx_farmer_plots_owner_email ON farmer_plots (owner_email);

-- ============================================================================
-- 12. TRANSPORT VEHICLES (transport_vehicles)
-- ============================================================================
CREATE TABLE transport_vehicles (
    id VARCHAR(48) PRIMARY KEY,
    owner_email VARCHAR(254) NOT NULL,
    reg_no VARCHAR(32) NOT NULL,
    type VARCHAR(100),
    max_payload_mt DOUBLE PRECISION,
    CONSTRAINT uk_transport_vehicles_owner_regno UNIQUE (owner_email, reg_no)
);

CREATE INDEX idx_transport_vehicles_owner_email ON transport_vehicles (owner_email);

-- ============================================================================
-- 13. MILL SHIPMENT TRIPS (mill_shipment_trips)
-- ============================================================================
CREATE TABLE mill_shipment_trips (
    shipment_trip_id VARCHAR(48) PRIMARY KEY,
    mill_email VARCHAR(254) NOT NULL,
    mill_id VARCHAR(48),
    mill_name VARCHAR(200),
    origin_address VARCHAR(500) NOT NULL,
    origin_lat DOUBLE PRECISION,
    origin_lng DOUBLE PRECISION,
    destination_category VARCHAR(32) NOT NULL,
    destination_address VARCHAR(500) NOT NULL,
    dest_lat DOUBLE PRECISION,
    dest_lng DOUBLE PRECISION,
    cargo_type VARCHAR(100) NOT NULL,
    quantity_mt DOUBLE PRECISION NOT NULL,
    pickup_date DATE NOT NULL,
    pickup_window VARCHAR(100),
    distance_km DOUBLE PRECISION,
    transit_mins INTEGER,
    formatted_transit VARCHAR(100),
    status mill_shipment_status NOT NULL DEFAULT 'open',
    awarded_bid_id VARCHAR(48),
    awarded_fare_inr DOUBLE PRECISION,
    gate_pass_code VARCHAR(100),
    dispatched_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    reschedule_requested BOOLEAN NOT NULL DEFAULT FALSE,
    reschedule_note VARCHAR(300),
    reschedule_requested_by VARCHAR(254),
    reschedule_requested_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(254),
    updated_at TIMESTAMP WITHOUT TIME ZONE,
    updated_by VARCHAR(254)
);

CREATE INDEX idx_mill_shipment_trips_mill_email ON mill_shipment_trips (mill_email);
CREATE INDEX idx_mill_shipment_trips_mill_id ON mill_shipment_trips (mill_id);
CREATE INDEX idx_mill_shipment_trips_status ON mill_shipment_trips (status);
CREATE INDEX idx_mill_shipment_trips_pickup_date ON mill_shipment_trips (pickup_date);

-- ============================================================================
-- 14. MILL SHIPMENT BIDS (mill_shipment_bids)
-- ============================================================================
CREATE TABLE mill_shipment_bids (
    bid_id VARCHAR(48) PRIMARY KEY,
    shipment_trip_id VARCHAR(48) NOT NULL REFERENCES mill_shipment_trips(shipment_trip_id) ON DELETE CASCADE,
    transporter_email VARCHAR(254) NOT NULL,
    transporter_id VARCHAR(36),
    transporter_name VARCHAR(100),
    vehicle_type VARCHAR(100),
    vehicle_reg_no VARCHAR(32),
    proposed_fare_inr DOUBLE PRECISION NOT NULL,
    rate_per_mt_inr DOUBLE PRECISION,
    eta_pickup_hrs DOUBLE PRECISION,
    notes TEXT,
    status bid_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(254),
    updated_at TIMESTAMP WITHOUT TIME ZONE,
    updated_by VARCHAR(254),
    CONSTRAINT uk_mill_trip_bid_owner UNIQUE (shipment_trip_id, transporter_email)
);

CREATE INDEX idx_mill_shipment_bids_transporter_email ON mill_shipment_bids (transporter_email);
CREATE INDEX idx_mill_shipment_bids_shipment_trip_id ON mill_shipment_bids (shipment_trip_id);

-- ============================================================================
-- 15. MILL SHIPMENT HISTORY (mill_shipment_history)
-- ============================================================================
CREATE TABLE mill_shipment_history (
    id BIGSERIAL PRIMARY KEY,
    shipment_trip_id VARCHAR(48) NOT NULL,
    actor_email VARCHAR(254),
    action VARCHAR(100) NOT NULL,
    details TEXT,
    occurred_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_mill_shipment_history_shipment_trip_id ON mill_shipment_history (shipment_trip_id);
CREATE INDEX idx_mill_shipment_history_occurred_at ON mill_shipment_history (occurred_at);

-- ============================================================================
-- 16. LOCATIONS (locations) - Reference data
-- ============================================================================
CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    location_type VARCHAR(50),
    address VARCHAR(500),
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 17. ENSO SNAPSHOTS (enso_snapshots)
-- ============================================================================
CREATE TABLE enso_snapshots (
    id BIGSERIAL PRIMARY KEY,
    obs_year INTEGER NOT NULL,
    oni_peak_c NUMERIC(4, 2) NOT NULL,
    status_badge VARCHAR(50) NOT NULL,
    intensity_category VARCHAR(50) NOT NULL,
    regional_correlation TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_enso_snapshots_obs_year ON enso_snapshots (obs_year);

-- ============================================================================
-- 18. SUGARCANE SHIPMENTS (sugarcane_shipments) - Legacy/integration
-- ============================================================================
CREATE TABLE sugarcane_shipments (
    id VARCHAR(64) PRIMARY KEY,
    farmer_id VARCHAR(64),
    mill_id VARCHAR(48),
    variety VARCHAR(100),
    quantity_mt DOUBLE PRECISION,
    harvest_date DATE,
    status VARCHAR(50),
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 19. FLYWAY SCHEMA HISTORY TABLE (created automatically by Flyway)
-- ============================================================================
-- No manual creation needed - Flyway manages this table

-- ============================================================================
-- END OF BASELINE MIGRATION
-- ============================================================================