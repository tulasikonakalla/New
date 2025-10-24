-- LensCraft Camera Store Database Schema
-- This file contains the complete database structure for the camera store website

-- Create database
CREATE DATABASE IF NOT EXISTS lenscraft_store;
USE lenscraft_store;

-- Users table for storing user information
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    age INT,
    location VARCHAR(255),
    password_hash VARCHAR(255), -- For future password-based login
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active'
);

-- User profiles table for detailed photography preferences
CREATE TABLE user_profiles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    skill_level ENUM('beginner', 'intermediate', 'advanced', 'professional') NOT NULL,
    experience_years INT DEFAULT 0,
    budget_range DECIMAL(10,2),
    preferred_camera_type ENUM('dslr', 'mirrorless', 'point-shoot', 'film', 'instant'),
    preferred_sensor_size ENUM('full-frame', 'aps-c', 'micro-four-thirds', '1-inch'),
    photography_goals TEXT,
    current_gear TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Photography interests table
CREATE TABLE photography_interests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    interest_type ENUM('portrait', 'landscape', 'street', 'wildlife', 'sports', 'wedding', 'macro', 'travel', 'fashion', 'documentary') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_interest (user_id, interest_type)
);

-- Camera features preferences
CREATE TABLE camera_features_preferences (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    feature_type ENUM('video', 'wifi', 'weather', 'stabilization', 'touchscreen', 'battery') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_feature (user_id, feature_type)
);

-- User language preferences
CREATE TABLE user_languages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    language_code VARCHAR(5) NOT NULL,
    language_name VARCHAR(100) NOT NULL,
    native_name VARCHAR(100) NOT NULL,
    flag_emoji VARCHAR(10),
    is_primary BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- User brand preferences
CREATE TABLE user_brand_preferences (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    brand_name VARCHAR(100) NOT NULL,
    brand_category ENUM('professional', 'enthusiast', 'specialized') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_brand (user_id, brand_name)
);

-- OTP verification table
CREATE TABLE otp_verifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL,
    otp_code VARCHAR(6) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_expires (expires_at)
);

-- Products table for camera inventory
CREATE TABLE products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    brand VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    category ENUM('camera', 'lens', 'accessory', 'tripod', 'bag', 'filter') NOT NULL,
    camera_type ENUM('dslr', 'mirrorless', 'point-shoot', 'film', 'instant'),
    sensor_size ENUM('full-frame', 'aps-c', 'micro-four-thirds', '1-inch'),
    price DECIMAL(10,2) NOT NULL,
    original_price DECIMAL(10,2),
    description TEXT,
    specifications JSON,
    image_url VARCHAR(500),
    stock_quantity INT DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    rating DECIMAL(3,2) DEFAULT 0.00,
    review_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_brand (brand),
    INDEX idx_category (category),
    INDEX idx_price (price),
    INDEX idx_featured (is_featured)
);

-- Product features table
CREATE TABLE product_features (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    feature_type ENUM('video', 'wifi', 'weather', 'stabilization', 'touchscreen', 'battery', 'bluetooth', 'gps', 'nfc') NOT NULL,
    feature_value VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Shopping cart table
CREATE TABLE cart_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_product (user_id, product_id)
);

-- Orders table
CREATE TABLE orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    shipping_address JSON,
    billing_address JSON,
    payment_method VARCHAR(50),
    payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Order items table
CREATE TABLE order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- User recommendations table
CREATE TABLE user_recommendations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    recommendation_score DECIMAL(5,4) NOT NULL,
    recommendation_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_user_score (user_id, recommendation_score)
);

-- Newsletter subscriptions
CREATE TABLE newsletter_subscriptions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    unsubscribed_at TIMESTAMP NULL
);

-- User sessions table for tracking login sessions
CREATE TABLE user_sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_token (session_token),
    INDEX idx_expires (expires_at)
);

-- Insert sample camera brands data
INSERT INTO products (name, brand, model, category, camera_type, sensor_size, price, original_price, description, image_url, stock_quantity, is_featured, rating, review_count) VALUES
('Canon EOS R5', 'Canon', 'EOS R5', 'camera', 'mirrorless', 'full-frame', 3899.00, 4299.00, 'Professional mirrorless camera with 45MP sensor and 8K video recording', 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=300&h=300&fit=crop&crop=center', 15, TRUE, 4.2, 156),
('Sony A7 IV', 'Sony', 'A7 IV', 'camera', 'mirrorless', 'full-frame', 2498.00, 2698.00, 'Advanced mirrorless camera with 33MP sensor and excellent autofocus', 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=300&h=300&fit=crop&crop=center', 12, TRUE, 4.8, 203),
('Nikon Z9', 'Nikon', 'Z9', 'camera', 'mirrorless', 'full-frame', 5496.00, 5996.00, 'Professional mirrorless camera with 45.7MP sensor and advanced video capabilities', 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300&h=300&fit=crop&crop=center', 8, TRUE, 4.9, 89),
('Fujifilm X-T5', 'Fujifilm', 'X-T5', 'camera', 'mirrorless', 'aps-c', 1699.00, 1899.00, 'Retro-styled mirrorless camera with 40MP sensor and film simulation modes', 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=300&h=300&fit=crop&crop=center', 20, TRUE, 4.5, 134),
('Canon EOS R6 Mark II', 'Canon', 'EOS R6 Mark II', 'camera', 'mirrorless', 'full-frame', 2499.00, 2799.00, 'Versatile mirrorless camera with 24MP sensor and excellent low-light performance', 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=300&h=300&fit=crop&crop=center', 18, FALSE, 4.6, 98),
('Sony A7R V', 'Sony', 'A7R V', 'camera', 'mirrorless', 'full-frame', 3898.00, 4198.00, 'High-resolution mirrorless camera with 61MP sensor and advanced AI features', 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=300&h=300&fit=crop&crop=center', 10, FALSE, 4.7, 67),
('Nikon Z6 III', 'Nikon', 'Z6 III', 'camera', 'mirrorless', 'full-frame', 1996.00, 2296.00, 'Balanced mirrorless camera with 24MP sensor and excellent video capabilities', 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300&h=300&fit=crop&crop=center', 14, FALSE, 4.4, 112),
('Fujifilm X-H2S', 'Fujifilm', 'X-H2S', 'camera', 'mirrorless', 'aps-c', 2499.00, 2699.00, 'Professional mirrorless camera with 26MP sensor and advanced video features', 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=300&h=300&fit=crop&crop=center', 16, FALSE, 4.5, 78);

-- Insert product features
INSERT INTO product_features (product_id, feature_type, feature_value) VALUES
(1, 'video', '8K RAW'),
(1, 'wifi', 'Yes'),
(1, 'weather', 'Yes'),
(1, 'stabilization', 'IBIS'),
(1, 'touchscreen', 'Yes'),
(2, 'video', '4K'),
(2, 'wifi', 'Yes'),
(2, 'weather', 'Yes'),
(2, 'stabilization', 'IBIS'),
(2, 'touchscreen', 'Yes'),
(3, 'video', '8K'),
(3, 'wifi', 'Yes'),
(3, 'weather', 'Yes'),
(3, 'stabilization', 'IBIS'),
(3, 'touchscreen', 'Yes'),
(4, 'video', '4K'),
(4, 'wifi', 'Yes'),
(4, 'weather', 'Yes'),
(4, 'stabilization', 'IBIS'),
(4, 'touchscreen', 'Yes');

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_products_brand_category ON products(brand, category);
CREATE INDEX idx_products_price_range ON products(price);
CREATE INDEX idx_cart_user ON cart_items(user_id);
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
CREATE INDEX idx_otp_email_expires ON otp_verifications(email, expires_at);

-- Create views for common queries
CREATE VIEW user_complete_profile AS
SELECT 
    u.id,
    u.email,
    u.first_name,
    u.last_name,
    u.age,
    u.location,
    u.created_at,
    up.skill_level,
    up.experience_years,
    up.budget_range,
    up.preferred_camera_type,
    up.preferred_sensor_size,
    GROUP_CONCAT(DISTINCT pi.interest_type) as interests,
    GROUP_CONCAT(DISTINCT cfp.feature_type) as preferred_features,
    GROUP_CONCAT(DISTINCT ul.language_name) as languages,
    GROUP_CONCAT(DISTINCT ubp.brand_name) as preferred_brands
FROM users u
LEFT JOIN user_profiles up ON u.id = up.user_id
LEFT JOIN photography_interests pi ON u.id = pi.user_id
LEFT JOIN camera_features_preferences cfp ON u.id = cfp.user_id
LEFT JOIN user_languages ul ON u.id = ul.user_id
LEFT JOIN user_brand_preferences ubp ON u.id = ubp.user_id
GROUP BY u.id;

-- Create stored procedure for generating OTP
DELIMITER //
CREATE PROCEDURE GenerateOTP(IN user_email VARCHAR(255))
BEGIN
    DECLARE otp_code VARCHAR(6);
    DECLARE expire_time TIMESTAMP;
    
    -- Generate 6-digit OTP
    SET otp_code = LPAD(FLOOR(RAND() * 1000000), 6, '0');
    SET expire_time = DATE_ADD(NOW(), INTERVAL 10 MINUTE);
    
    -- Insert OTP record
    INSERT INTO otp_verifications (email, otp_code, expires_at)
    VALUES (user_email, otp_code, expire_time)
    ON DUPLICATE KEY UPDATE
        otp_code = VALUES(otp_code),
        expires_at = VALUES(expires_at),
        is_used = FALSE;
    
    -- Return the OTP (in production, this would be sent via email/SMS)
    SELECT otp_code as generated_otp;
END //
DELIMITER ;

-- Create stored procedure for verifying OTP
DELIMITER //
CREATE PROCEDURE VerifyOTP(IN user_email VARCHAR(255), IN input_otp VARCHAR(6))
BEGIN
    DECLARE otp_exists INT DEFAULT 0;
    DECLARE otp_expired INT DEFAULT 0;
    
    -- Check if OTP exists and is not expired
    SELECT COUNT(*) INTO otp_exists
    FROM otp_verifications
    WHERE email = user_email 
    AND otp_code = input_otp 
    AND expires_at > NOW()
    AND is_used = FALSE;
    
    IF otp_exists > 0 THEN
        -- Mark OTP as used
        UPDATE otp_verifications 
        SET is_used = TRUE 
        WHERE email = user_email AND otp_code = input_otp;
        
        SELECT 'SUCCESS' as status, 'OTP verified successfully' as message;
    ELSE
        SELECT 'FAILED' as status, 'Invalid or expired OTP' as message;
    END IF;
END //
DELIMITER ;

-- Create trigger to clean up expired OTPs
DELIMITER //
CREATE EVENT IF NOT EXISTS cleanup_expired_otps
ON SCHEDULE EVERY 1 HOUR
DO
    DELETE FROM otp_verifications WHERE expires_at < NOW();
//
DELIMITER ;

-- Enable event scheduler
SET GLOBAL event_scheduler = ON;

-- AI Features Tables

-- User interactions tracking for ML recommendations
CREATE TABLE user_interactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    interaction_type ENUM('view', 'add_to_cart', 'remove_from_cart', 'like', 'dislike', 'search', 'click') NOT NULL,
    interaction_data JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_user_interaction (user_id, interaction_type),
    INDEX idx_product_interaction (product_id, interaction_type),
    INDEX idx_created_at (created_at)
);

-- Search history for smart search suggestions
CREATE TABLE search_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    search_query VARCHAR(255) NOT NULL,
    search_results_count INT DEFAULT 0,
    clicked_result_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (clicked_result_id) REFERENCES products(id) ON DELETE SET NULL,
    INDEX idx_user_search (user_id),
    INDEX idx_query (search_query),
    INDEX idx_created_at (created_at)
);

-- AI recommendation cache for performance
CREATE TABLE ai_recommendations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    recommendation_score DECIMAL(5,4) NOT NULL,
    recommendation_type ENUM('collaborative', 'content_based', 'hybrid', 'trending', 'similar') NOT NULL,
    recommendation_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_user_recommendations (user_id, recommendation_score),
    INDEX idx_expires (expires_at),
    UNIQUE KEY unique_user_product_type (user_id, product_id, recommendation_type)
);

-- Chatbot conversations
CREATE TABLE chatbot_conversations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    session_id VARCHAR(100) NOT NULL,
    message_type ENUM('user', 'bot') NOT NULL,
    message_content TEXT NOT NULL,
    intent VARCHAR(100),
    confidence_score DECIMAL(3,2),
    response_time_ms INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_session (session_id),
    INDEX idx_user_conversation (user_id),
    INDEX idx_created_at (created_at)
);

-- Product categories for smart search
CREATE TABLE product_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    parent_id INT,
    icon VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES product_categories(id) ON DELETE SET NULL,
    INDEX idx_slug (slug),
    INDEX idx_parent (parent_id),
    INDEX idx_active (is_active)
);

-- Product category mappings
CREATE TABLE product_category_mappings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    category_id INT NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES product_categories(id) ON DELETE CASCADE,
    UNIQUE KEY unique_product_category (product_id, category_id)
);

-- Voice search sessions
CREATE TABLE voice_search_sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    session_id VARCHAR(100) NOT NULL,
    audio_file_path VARCHAR(500),
    transcribed_text TEXT,
    search_query VARCHAR(255),
    search_results_count INT DEFAULT 0,
    processing_time_ms INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_session (session_id),
    INDEX idx_user_voice (user_id)
);

-- Insert product categories
INSERT INTO product_categories (name, slug, description, icon, is_active, sort_order) VALUES
('Cameras', 'cameras', 'Digital cameras and camera bodies', '📷', TRUE, 1),
('Mirrorless Cameras', 'mirrorless-cameras', 'Mirrorless interchangeable lens cameras', '📸', TRUE, 2),
('DSLR Cameras', 'dslr-cameras', 'Digital Single-Lens Reflex cameras', '📷', TRUE, 3),
('Point & Shoot', 'point-shoot', 'Compact point and shoot cameras', '📱', TRUE, 4),
('Lenses', 'lenses', 'Camera lenses and optics', '🔍', TRUE, 5),
('Wide Angle Lenses', 'wide-angle-lenses', 'Wide angle and ultra-wide lenses', '🔍', TRUE, 6),
('Telephoto Lenses', 'telephoto-lenses', 'Telephoto and super telephoto lenses', '🔍', TRUE, 7),
('Prime Lenses', 'prime-lenses', 'Fixed focal length lenses', '🔍', TRUE, 8),
('Zoom Lenses', 'zoom-lenses', 'Variable focal length lenses', '🔍', TRUE, 9),
('Accessories', 'accessories', 'Camera accessories and equipment', '🎒', TRUE, 10),
('Tripods', 'tripods', 'Camera tripods and supports', '🦶', TRUE, 11),
('Bags', 'bags', 'Camera bags and cases', '🎒', TRUE, 12),
('Filters', 'filters', 'Camera filters and attachments', '🔍', TRUE, 13),
('Memory Cards', 'memory-cards', 'Storage cards and media', '💾', TRUE, 14),
('Batteries', 'batteries', 'Camera batteries and chargers', '🔋', TRUE, 15);

-- Update product category mappings
INSERT INTO product_category_mappings (product_id, category_id, is_primary) VALUES
(1, 2, TRUE), (1, 1, FALSE), -- Canon EOS R5 - Mirrorless, Cameras
(2, 2, TRUE), (2, 1, FALSE), -- Sony A7 IV - Mirrorless, Cameras
(3, 2, TRUE), (3, 1, FALSE), -- Nikon Z9 - Mirrorless, Cameras
(4, 2, TRUE), (4, 1, FALSE), -- Fujifilm X-T5 - Mirrorless, Cameras
(5, 2, TRUE), (5, 1, FALSE), -- Canon EOS R6 Mark II - Mirrorless, Cameras
(6, 2, TRUE), (6, 1, FALSE), -- Sony A7R V - Mirrorless, Cameras
(7, 2, TRUE), (7, 1, FALSE), -- Nikon Z6 III - Mirrorless, Cameras
(8, 2, TRUE), (8, 1, FALSE); -- Fujifilm X-H2S - Mirrorless, Cameras

-- Create indexes for better performance
CREATE INDEX idx_interactions_user_type ON user_interactions(user_id, interaction_type);
CREATE INDEX idx_interactions_product_type ON user_interactions(product_id, interaction_type);
CREATE INDEX idx_search_query_freq ON search_history(search_query, created_at);
CREATE INDEX idx_recommendations_user_score ON ai_recommendations(user_id, recommendation_score DESC);
CREATE INDEX idx_chatbot_session_time ON chatbot_conversations(session_id, created_at);


