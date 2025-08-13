-- Create database if not exists
CREATE DATABASE IF NOT EXISTS horizon_world;
USE horizon_world;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- User profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    upi_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- User network table (helping structure)
CREATE TABLE IF NOT EXISTS user_network (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    upline_id INT,
    level INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (upline_id) REFERENCES users(id) ON DELETE SET NULL
);

-- E-PIN table for registration vouchers
CREATE TABLE IF NOT EXISTS epins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    epin_code VARCHAR(20) UNIQUE NOT NULL,
    status ENUM('unused', 'used', 'expired', 'blocked') DEFAULT 'unused',
    generated_by INT NOT NULL,
    allocated_to INT NULL,
    used_by INT NULL,
    used_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (generated_by) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (allocated_to) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (used_by) REFERENCES users(id) ON DELETE SET NULL
);

-- E-PIN transfer history
CREATE TABLE IF NOT EXISTS epin_transfers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    epin_id INT NOT NULL,
    from_user_id INT NULL,
    to_user_id INT NOT NULL,
    transfer_type ENUM('generation', 'allocation', 'bulk_transfer') NOT NULL,
    quantity INT DEFAULT 1,
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (epin_id) REFERENCES epins(id) ON DELETE CASCADE,
    FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Pending payments table
CREATE TABLE IF NOT EXISTS pending_payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    payment_type ENUM('direct', 'upline', 'company') NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'paid', 'approved', 'rejected') DEFAULT 'pending',
    recipient_id INT,
    utr_number VARCHAR(50),
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP NULL,
    approved_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Admin settings table
CREATE TABLE IF NOT EXISTS admin_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default admin user
INSERT INTO users (name, email, password, role) VALUES 
('Admin', 'admin@horizonworld.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- Insert default admin settings
INSERT INTO admin_settings (setting_key, setting_value, description) VALUES
('company_upi_id', 'company@horizonworld', 'Company UPI ID for payments'),
('direct_payment_amount', '200', 'Direct referral payment amount'),
('upline_payment_amount', '300', 'Upline payment amount'),
('company_payment_amount', '99', 'Company fee amount'),
('system_name', 'Horizon World', 'System name'),
('system_description', 'Helping Network System', 'System description');

-- Add KYC status column to users table
ALTER TABLE users ADD COLUMN kyc_status ENUM('pending', 'submitted', 'approved', 'rejected') DEFAULT 'pending';
ALTER TABLE users ADD COLUMN kyc_submitted_at TIMESTAMP NULL;
ALTER TABLE users ADD COLUMN kyc_approved_at TIMESTAMP NULL;
ALTER TABLE users ADD COLUMN kyc_rejected_at TIMESTAMP NULL;
ALTER TABLE users ADD COLUMN kyc_rejection_reason TEXT NULL;

-- Create KYC details table
CREATE TABLE kyc_details (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    aadhaar_number VARCHAR(12) NOT NULL UNIQUE,
    pan_number VARCHAR(10) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender ENUM('male', 'female', 'other') NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(6) NOT NULL,
    bank_name VARCHAR(255) NOT NULL,
    account_number VARCHAR(50) NOT NULL,
    ifsc_code VARCHAR(11) NOT NULL,
    nominee_name VARCHAR(255) NULL,
    nominee_relationship VARCHAR(100) NULL,
    nominee_phone VARCHAR(15) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_aadhaar (aadhaar_number),
    INDEX idx_pan (pan_number),
    INDEX idx_user_id (user_id)
);

-- Create indexes for better performance
CREATE INDEX idx_user_network_user_id ON user_network(user_id);
CREATE INDEX idx_user_network_upline_id ON user_network(upline_id);
CREATE INDEX idx_pending_payments_user_id ON pending_payments(user_id);
CREATE INDEX idx_pending_payments_status ON pending_payments(status);
CREATE INDEX idx_pending_payments_payment_type ON pending_payments(payment_type);
CREATE INDEX idx_user_profiles_username ON user_profiles(username);
CREATE INDEX idx_epins_code ON epins(epin_code);
CREATE INDEX idx_epins_status ON epins(status);
CREATE INDEX idx_epins_allocated_to ON epins(allocated_to);
CREATE INDEX idx_epin_transfers_epin_id ON epin_transfers(epin_id);
CREATE INDEX idx_epin_transfers_from_user ON epin_transfers(from_user_id);
CREATE INDEX idx_epin_transfers_to_user ON epin_transfers(to_user_id); 

-- Add indexes for better performance
CREATE INDEX idx_kyc_status ON users(kyc_status);
CREATE INDEX idx_kyc_submitted_at ON users(kyc_submitted_at); 