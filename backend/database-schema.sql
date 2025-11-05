-- KYC Database Schema
-- This file is for reference only. Sequelize will auto-create tables based on models.
-- Run this only if you want to manually create the database.

CREATE DATABASE IF NOT EXISTS kyc_database CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE kyc_database;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone_number VARCHAR(20) UNIQUE,
    password VARCHAR(255) NOT NULL,
    gender ENUM('Female', 'Male') NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_phone (phone_number)
) ENGINE=InnoDB;

-- KYC Details Table
CREATE TABLE IF NOT EXISTS kyc_details (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    -- KYC Details
    store_name VARCHAR(255) NOT NULL,
    pan_card_number VARCHAR(10) NOT NULL UNIQUE,
    name_on_pan_card VARCHAR(255) NOT NULL,
    date_of_birth DATE NOT NULL,
    type_of_company VARCHAR(100) NOT NULL,
    business_type VARCHAR(100) NOT NULL,
    pan_card_document VARCHAR(500),
    -- GST Info
    gst_number VARCHAR(15) UNIQUE,
    trade_name VARCHAR(255),
    gst_type VARCHAR(100),
    gst_document VARCHAR(500),
    gst_address TEXT,
    gst_pincode VARCHAR(10),
    gst_country VARCHAR(100),
    gst_state VARCHAR(100),
    gst_city VARCHAR(100),
    -- Status
    status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
    submission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_pan_card (pan_card_number)
) ENGINE=InnoDB;

-- Warehouses Table
CREATE TABLE IF NOT EXISTS warehouses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    kyc_id INT NOT NULL,
    gst_info_id VARCHAR(255),
    warehouse_name VARCHAR(255) NOT NULL,
    contact_person_name VARCHAR(255) NOT NULL,
    contact_person_mobile VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    country VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (kyc_id) REFERENCES kyc_details(id) ON DELETE CASCADE,
    INDEX idx_kyc_id (kyc_id)
) ENGINE=InnoDB;

-- Configurations Table
CREATE TABLE IF NOT EXISTS configurations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    config_key VARCHAR(255) NOT NULL UNIQUE,
    config_value TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_config_key (config_key)
) ENGINE=InnoDB;

-- Insert sample configuration data
INSERT INTO configurations (config_key, config_value) VALUES
('type_of_company', 'ltd, pvt, partnership, sole proprietorship'),
('business_type', 'retail, wholesale, manufacturer, service provider'),
('gst_type', 'Regular, Composition, Voluntary'),
('countries', 'India, USA, UK, Canada'),
('indian_states', 'Maharashtra, Gujarat, Karnataka, Delhi, Tamil Nadu, West Bengal')
ON DUPLICATE KEY UPDATE config_value=VALUES(config_value);
