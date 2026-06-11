-- ============================================================
-- Brew Haven Coffee Shop - PostgreSQL Database Setup Script
-- Run this script in pgAdmin Query Tool or psql
-- ============================================================

-- Create database (run as superuser)
-- CREATE DATABASE brew_haven_db;

-- Connect to brew_haven_db before running the rest
-- \c brew_haven_db

-- Drop tables if they exist (for clean reinstall)
DROP TABLE IF EXISTS favorites CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS cart CASCADE;
DROP TABLE IF EXISTS coffee_products CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop enum types
DROP TYPE IF EXISTS userrole CASCADE;
DROP TYPE IF EXISTS orderstatus CASCADE;

-- Create enum types
CREATE TYPE userrole AS ENUM ('admin', 'customer');
CREATE TYPE orderstatus AS ENUM ('pending', 'preparing', 'completed', 'cancelled');

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role userrole NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);

-- Coffee Products table
CREATE TABLE coffee_products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT,
    price DOUBLE PRECISION NOT NULL CHECK (price > 0),
    image_url VARCHAR(500),
    stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0)
);

CREATE INDEX idx_coffee_name ON coffee_products(name);
CREATE INDEX idx_coffee_category ON coffee_products(category);

-- Cart table
CREATE TABLE cart (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES coffee_products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1)
);

CREATE INDEX idx_cart_user ON cart(user_id);

-- Orders table
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    total_amount DOUBLE PRECISION NOT NULL CHECK (total_amount >= 0),
    order_status orderstatus NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(order_status);

-- Order Items table
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES coffee_products(id),
    quantity INTEGER NOT NULL CHECK (quantity >= 1),
    price DOUBLE PRECISION NOT NULL CHECK (price >= 0)
);

CREATE INDEX idx_order_items_order ON order_items(order_id);

-- Favorites table
CREATE TABLE favorites (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES coffee_products(id) ON DELETE CASCADE,
    CONSTRAINT uq_user_product_favorite UNIQUE (user_id, product_id)
);

CREATE INDEX idx_favorites_user ON favorites(user_id);

-- ============================================================
-- Sample Seed Data (passwords are bcrypt hashed in app seed)
-- Use: python -m app.seed for proper hashed passwords
-- ============================================================

COMMENT ON TABLE users IS 'Registered users with role-based access';
COMMENT ON TABLE coffee_products IS 'Coffee menu items and inventory';
COMMENT ON TABLE cart IS 'Shopping cart items per user';
COMMENT ON TABLE orders IS 'Customer orders';
COMMENT ON TABLE order_items IS 'Individual items within an order';
COMMENT ON TABLE favorites IS 'Customer favorite coffee products';
