<?php
// LensCraft Camera Store - Backend API
// This file handles all database operations and API endpoints

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database configuration
$config = [
    'host' => 'localhost',
    'dbname' => 'lenscraft_store',
    'username' => 'root',
    'password' => '',
    'charset' => 'utf8mb4'
];

class Database {
    private $pdo;
    
    public function __construct($config) {
        try {
            $dsn = "mysql:host={$config['host']};dbname={$config['dbname']};charset={$config['charset']}";
            $this->pdo = new PDO($dsn, $config['username'], $config['password'], [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false
            ]);
        } catch (PDOException $e) {
            throw new Exception("Database connection failed: " . $e->getMessage());
        }
    }
    
    public function getConnection() {
        return $this->pdo;
    }
}

class LensCraftAPI {
    private $db;
    
    public function __construct() {
        global $config;
        $this->db = new Database($config);
    }
    
    // Generate and send OTP
    public function generateOTP($email) {
        try {
            $pdo = $this->db->getConnection();
            
            // Generate 6-digit OTP
            $otp = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
            $expiresAt = date('Y-m-d H:i:s', strtotime('+10 minutes'));
            
            // Store OTP in database
            $stmt = $pdo->prepare("
                INSERT INTO otp_verifications (email, otp_code, expires_at) 
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE 
                    otp_code = VALUES(otp_code),
                    expires_at = VALUES(expires_at),
                    is_used = FALSE
            ");
            
            $stmt->execute([$email, $otp, $expiresAt]);
            
            // In production, send OTP via email/SMS
            // For demo purposes, we'll return it in the response
            return [
                'success' => true,
                'message' => 'OTP generated successfully',
                'otp' => $otp, // Remove this in production
                'expires_in' => 600 // 10 minutes in seconds
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Failed to generate OTP: ' . $e->getMessage()
            ];
        }
    }
    
    // Verify OTP and login user
    public function verifyOTP($email, $otp) {
        try {
            $pdo = $this->db->getConnection();
            
            // Verify OTP
            $stmt = $pdo->prepare("
                SELECT id FROM otp_verifications 
                WHERE email = ? AND otp_code = ? AND expires_at > NOW() AND is_used = FALSE
            ");
            $stmt->execute([$email, $otp]);
            
            if ($stmt->rowCount() === 0) {
                return [
                    'success' => false,
                    'message' => 'Invalid or expired OTP'
                ];
            }
            
            // Mark OTP as used
            $stmt = $pdo->prepare("UPDATE otp_verifications SET is_used = TRUE WHERE email = ? AND otp_code = ?");
            $stmt->execute([$email, $otp]);
            
            // Check if user exists, create if not
            $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
            $stmt->execute([$email]);
            
            if ($stmt->rowCount() === 0) {
                // Create new user
                $stmt = $pdo->prepare("
                    INSERT INTO users (email, first_name, last_name, is_verified, last_login) 
                    VALUES (?, ?, ?, TRUE, NOW())
                ");
                $stmt->execute([$email, explode('@', $email)[0], 'User']);
                $userId = $pdo->lastInsertId();
            } else {
                $userId = $stmt->fetch()['id'];
                
                // Update last login
                $stmt = $pdo->prepare("UPDATE users SET last_login = NOW() WHERE id = ?");
                $stmt->execute([$userId]);
            }
            
            // Generate session token
            $sessionToken = bin2hex(random_bytes(32));
            $expiresAt = date('Y-m-d H:i:s', strtotime('+30 days'));
            
            $stmt = $pdo->prepare("
                INSERT INTO user_sessions (user_id, session_token, expires_at) 
                VALUES (?, ?, ?)
            ");
            $stmt->execute([$userId, $sessionToken, $expiresAt]);
            
            return [
                'success' => true,
                'message' => 'Login successful',
                'user_id' => $userId,
                'session_token' => $sessionToken
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Failed to verify OTP: ' . $e->getMessage()
            ];
        }
    }
    
    // Save user profile
    public function saveUserProfile($userId, $profileData) {
        try {
            $pdo = $this->db->getConnection();
            
            $pdo->beginTransaction();
            
            // Update user basic info
            $stmt = $pdo->prepare("
                UPDATE users 
                SET first_name = ?, last_name = ?, age = ?, location = ?, updated_at = NOW()
                WHERE id = ?
            ");
            $stmt->execute([
                $profileData['firstName'],
                $profileData['lastName'],
                $profileData['age'],
                $profileData['location'],
                $userId
            ]);
            
            // Save or update profile
            $stmt = $pdo->prepare("
                INSERT INTO user_profiles 
                (user_id, skill_level, experience_years, budget_range, preferred_camera_type, preferred_sensor_size, photography_goals, current_gear)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                    skill_level = VALUES(skill_level),
                    experience_years = VALUES(experience_years),
                    budget_range = VALUES(budget_range),
                    preferred_camera_type = VALUES(preferred_camera_type),
                    preferred_sensor_size = VALUES(preferred_sensor_size),
                    photography_goals = VALUES(photography_goals),
                    current_gear = VALUES(current_gear),
                    updated_at = NOW()
            ");
            
            $stmt->execute([
                $userId,
                $profileData['skillLevel'],
                $profileData['experienceYears'],
                $profileData['budget'],
                $profileData['cameraType'],
                $profileData['sensorSize'],
                $profileData['goals'],
                $profileData['currentGear']
            ]);
            
            // Clear existing interests
            $stmt = $pdo->prepare("DELETE FROM photography_interests WHERE user_id = ?");
            $stmt->execute([$userId]);
            
            // Insert new interests
            if (!empty($profileData['interests'])) {
                $interests = is_array($profileData['interests']) ? $profileData['interests'] : [$profileData['interests']];
                $stmt = $pdo->prepare("INSERT INTO photography_interests (user_id, interest_type) VALUES (?, ?)");
                foreach ($interests as $interest) {
                    $stmt->execute([$userId, $interest]);
                }
            }
            
            // Clear existing feature preferences
            $stmt = $pdo->prepare("DELETE FROM camera_features_preferences WHERE user_id = ?");
            $stmt->execute([$userId]);
            
            // Insert new feature preferences
            if (!empty($profileData['features'])) {
                $features = is_array($profileData['features']) ? $profileData['features'] : [$profileData['features']];
                $stmt = $pdo->prepare("INSERT INTO camera_features_preferences (user_id, feature_type) VALUES (?, ?)");
                foreach ($features as $feature) {
                    $stmt->execute([$userId, $feature]);
                }
            }
            
            $pdo->commit();
            
            return [
                'success' => true,
                'message' => 'Profile saved successfully'
            ];
            
        } catch (Exception $e) {
            $pdo->rollBack();
            return [
                'success' => false,
                'message' => 'Failed to save profile: ' . $e->getMessage()
            ];
        }
    }
    
    // Save language preference
    public function saveLanguagePreference($userId, $languageData) {
        try {
            $pdo = $this->db->getConnection();
            
            // Clear existing languages
            $stmt = $pdo->prepare("DELETE FROM user_languages WHERE user_id = ?");
            $stmt->execute([$userId]);
            
            // Insert new language preference
            $stmt = $pdo->prepare("
                INSERT INTO user_languages (user_id, language_code, language_name, native_name, flag_emoji) 
                VALUES (?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $userId,
                $languageData['code'],
                $languageData['name'],
                $languageData['native'],
                $languageData['flag']
            ]);
            
            return [
                'success' => true,
                'message' => 'Language preference saved successfully'
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Failed to save language preference: ' . $e->getMessage()
            ];
        }
    }
    
    // Save brand preferences
    public function saveBrandPreferences($userId, $brands) {
        try {
            $pdo = $this->db->getConnection();
            
            // Clear existing brand preferences
            $stmt = $pdo->prepare("DELETE FROM user_brand_preferences WHERE user_id = ?");
            $stmt->execute([$userId]);
            
            // Insert new brand preferences
            $stmt = $pdo->prepare("
                INSERT INTO user_brand_preferences (user_id, brand_name, brand_category) 
                VALUES (?, ?, ?)
            ");
            
            foreach ($brands as $brand) {
                $category = $this->getBrandCategory($brand);
                $stmt->execute([$userId, $brand, $category]);
            }
            
            return [
                'success' => true,
                'message' => 'Brand preferences saved successfully'
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Failed to save brand preferences: ' . $e->getMessage()
            ];
        }
    }
    
    // Get AI-powered product recommendations
    public function getRecommendations($userId) {
        try {
            $pdo = $this->db->getConnection();
            
            // Check for cached recommendations first
            $stmt = $pdo->prepare("
                SELECT p.*, ar.recommendation_score, ar.recommendation_type, ar.recommendation_reason
                FROM ai_recommendations ar
                JOIN products p ON ar.product_id = p.id
                WHERE ar.user_id = ? AND ar.expires_at > NOW()
                ORDER BY ar.recommendation_score DESC
                LIMIT 12
            ");
            $stmt->execute([$userId]);
            $cachedRecommendations = $stmt->fetchAll();
            
            if (!empty($cachedRecommendations)) {
                return [
                    'success' => true,
                    'products' => $cachedRecommendations,
                    'source' => 'cached'
                ];
            }
            
            // Generate new AI recommendations
            $recommendations = $this->generateAIRecommendations($userId);
            
            // Cache the recommendations
            $this->cacheRecommendations($userId, $recommendations);
            
            return [
                'success' => true,
                'products' => $recommendations,
                'source' => 'generated'
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Failed to get recommendations: ' . $e->getMessage()
            ];
        }
    }
    
    // Generate AI recommendations using multiple algorithms
    private function generateAIRecommendations($userId) {
        $pdo = $this->db->getConnection();
        
        // Get user preferences and interaction history
        $userProfile = $this->getUserProfile($userId);
        $interactionHistory = $this->getUserInteractions($userId);
        
        $recommendations = [];
        
        // 1. Collaborative Filtering - Find users with similar preferences
        $collaborativeRecs = $this->getCollaborativeRecommendations($userId);
        $recommendations = array_merge($recommendations, $collaborativeRecs);
        
        // 2. Content-Based Filtering - Based on user's liked products
        $contentBasedRecs = $this->getContentBasedRecommendations($userId, $userProfile);
        $recommendations = array_merge($recommendations, $contentBasedRecs);
        
        // 3. Trending Products - Popular items in user's preferred categories
        $trendingRecs = $this->getTrendingRecommendations($userId, $userProfile);
        $recommendations = array_merge($recommendations, $trendingRecs);
        
        // 4. Similar Products - Based on viewed/liked items
        $similarRecs = $this->getSimilarProductRecommendations($userId, $interactionHistory);
        $recommendations = array_merge($recommendations, $similarRecs);
        
        // Remove duplicates and sort by score
        $uniqueRecommendations = [];
        foreach ($recommendations as $rec) {
            $key = $rec['product_id'];
            if (!isset($uniqueRecommendations[$key]) || $uniqueRecommendations[$key]['recommendation_score'] < $rec['recommendation_score']) {
                $uniqueRecommendations[$key] = $rec;
            }
        }
        
        // Sort by recommendation score and return top 12
        usort($uniqueRecommendations, function($a, $b) {
            return $b['recommendation_score'] <=> $a['recommendation_score'];
        });
        
        return array_slice($uniqueRecommendations, 0, 12);
    }
    
    // Collaborative filtering recommendations
    private function getCollaborativeRecommendations($userId) {
        $pdo = $this->db->getConnection();
        
        $stmt = $pdo->prepare("
            SELECT DISTINCT p.*, 
                   COUNT(ui2.product_id) as similar_users_count,
                   AVG(ui2.interaction_type = 'like') as like_ratio,
                   (COUNT(ui2.product_id) * AVG(ui2.interaction_type = 'like')) as recommendation_score
            FROM user_interactions ui1
            JOIN user_interactions ui2 ON ui1.product_id = ui2.product_id AND ui1.user_id != ui2.user_id
            JOIN products p ON ui2.product_id = p.id
            WHERE ui1.user_id = ? 
            AND ui1.interaction_type IN ('like', 'add_to_cart')
            AND ui2.interaction_type IN ('like', 'add_to_cart')
            AND ui2.product_id NOT IN (
                SELECT product_id FROM user_interactions 
                WHERE user_id = ? AND interaction_type IN ('like', 'add_to_cart')
            )
            GROUP BY p.id
            HAVING similar_users_count >= 2
            ORDER BY recommendation_score DESC
            LIMIT 4
        ");
        $stmt->execute([$userId, $userId]);
        $results = $stmt->fetchAll();
        
        foreach ($results as &$result) {
            $result['recommendation_type'] = 'collaborative';
            $result['recommendation_reason'] = 'Users with similar preferences also liked this';
        }
        
        return $results;
    }
    
    // Content-based recommendations
    private function getContentBasedRecommendations($userId, $userProfile) {
        $pdo = $this->db->getConnection();
        
        $whereConditions = [];
        $params = [$userId];
        
        if ($userProfile['preferred_camera_type']) {
            $whereConditions[] = "camera_type = ?";
            $params[] = $userProfile['preferred_camera_type'];
        }
        
        if ($userProfile['preferred_sensor_size']) {
            $whereConditions[] = "sensor_size = ?";
            $params[] = $userProfile['preferred_sensor_size'];
        }
        
        if ($userProfile['budget_range']) {
            $whereConditions[] = "price <= ?";
            $params[] = $userProfile['budget_range'];
        }
        
        $whereClause = !empty($whereConditions) ? 'WHERE ' . implode(' AND ', $whereConditions) : '';
        
        $stmt = $pdo->prepare("
            SELECT p.*, 
                   CASE 
                       WHEN ubp.brand_name IS NOT NULL THEN 0.9
                       WHEN p.is_featured = TRUE THEN 0.7
                       ELSE 0.5
                   END as recommendation_score
            FROM products p
            LEFT JOIN user_brand_preferences ubp ON p.brand = ubp.brand_name AND ubp.user_id = ?
            $whereClause
            AND p.id NOT IN (
                SELECT product_id FROM user_interactions 
                WHERE user_id = ? AND interaction_type IN ('like', 'add_to_cart')
            )
            ORDER BY recommendation_score DESC
            LIMIT 4
        ");
        $params[] = $userId;
        $stmt->execute($params);
        $results = $stmt->fetchAll();
        
        foreach ($results as &$result) {
            $result['recommendation_type'] = 'content_based';
            $result['recommendation_reason'] = 'Matches your preferences and interests';
        }
        
        return $results;
    }
    
    // Trending recommendations
    private function getTrendingRecommendations($userId, $userProfile) {
        $pdo = $this->db->getConnection();
        
        $stmt = $pdo->prepare("
            SELECT p.*, 
                   COUNT(ui.product_id) as recent_interactions,
                   AVG(p.rating) as avg_rating,
                   (COUNT(ui.product_id) * 0.6 + AVG(p.rating) * 0.4) as recommendation_score
            FROM products p
            LEFT JOIN user_interactions ui ON p.id = ui.product_id 
                AND ui.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAYS)
            LEFT JOIN user_brand_preferences ubp ON p.brand = ubp.brand_name AND ubp.user_id = ?
            WHERE p.is_featured = TRUE
            AND p.id NOT IN (
                SELECT product_id FROM user_interactions 
                WHERE user_id = ? AND interaction_type IN ('like', 'add_to_cart')
            )
            GROUP BY p.id
            ORDER BY recommendation_score DESC
            LIMIT 4
        ");
        $stmt->execute([$userId, $userId]);
        $results = $stmt->fetchAll();
        
        foreach ($results as &$result) {
            $result['recommendation_type'] = 'trending';
            $result['recommendation_reason'] = 'Popular and trending right now';
        }
        
        return $results;
    }
    
    // Similar product recommendations
    private function getSimilarProductRecommendations($userId, $interactionHistory) {
        if (empty($interactionHistory)) {
            return [];
        }
        
        $pdo = $this->db->getConnection();
        
        $likedProducts = array_column($interactionHistory, 'product_id');
        $placeholders = str_repeat('?,', count($likedProducts) - 1) . '?';
        
        $stmt = $pdo->prepare("
            SELECT p.*, 
                   COUNT(pf1.feature_type) as common_features,
                   (COUNT(pf1.feature_type) * 0.3 + p.rating * 0.7) as recommendation_score
            FROM products p
            JOIN product_features pf1 ON p.id = pf1.product_id
            JOIN product_features pf2 ON pf1.feature_type = pf2.feature_type 
                AND pf2.product_id IN ($placeholders)
            WHERE p.id NOT IN ($placeholders)
            AND p.id NOT IN (
                SELECT product_id FROM user_interactions 
                WHERE user_id = ? AND interaction_type IN ('like', 'add_to_cart')
            )
            GROUP BY p.id
            HAVING common_features > 0
            ORDER BY recommendation_score DESC
            LIMIT 4
        ");
        
        $params = array_merge($likedProducts, $likedProducts, [$userId]);
        $stmt->execute($params);
        $results = $stmt->fetchAll();
        
        foreach ($results as &$result) {
            $result['recommendation_type'] = 'similar';
            $result['recommendation_reason'] = 'Similar to products you liked';
        }
        
        return $results;
    }
    
    // Get user profile data
    private function getUserProfile($userId) {
        $pdo = $this->db->getConnection();
        
        $stmt = $pdo->prepare("
            SELECT up.*, GROUP_CONCAT(ubp.brand_name) as preferred_brands
            FROM user_profiles up
            LEFT JOIN user_brand_preferences ubp ON up.user_id = ubp.user_id
            WHERE up.user_id = ?
            GROUP BY up.user_id
        ");
        $stmt->execute([$userId]);
        return $stmt->fetch() ?: [];
    }
    
    // Get user interaction history
    private function getUserInteractions($userId) {
        $pdo = $this->db->getConnection();
        
        $stmt = $pdo->prepare("
            SELECT product_id, interaction_type, created_at
            FROM user_interactions
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT 50
        ");
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }
    
    // Cache recommendations for performance
    private function cacheRecommendations($userId, $recommendations) {
        $pdo = $this->db->getConnection();
        $expiresAt = date('Y-m-d H:i:s', strtotime('+1 hour'));
        
        $stmt = $pdo->prepare("
            INSERT INTO ai_recommendations 
            (user_id, product_id, recommendation_score, recommendation_type, recommendation_reason, expires_at)
            VALUES (?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                recommendation_score = VALUES(recommendation_score),
                recommendation_reason = VALUES(recommendation_reason),
                expires_at = VALUES(expires_at)
        ");
        
        foreach ($recommendations as $rec) {
            $stmt->execute([
                $userId,
                $rec['id'],
                $rec['recommendation_score'],
                $rec['recommendation_type'],
                $rec['recommendation_reason'],
                $expiresAt
            ]);
        }
    }
    
    // Get featured products
    public function getFeaturedProducts() {
        try {
            $pdo = $this->db->getConnection();
            
            $stmt = $pdo->prepare("
                SELECT * FROM products 
                WHERE is_featured = TRUE 
                ORDER BY rating DESC, review_count DESC 
                LIMIT 8
            ");
            $stmt->execute();
            
            return $stmt->fetchAll();
            
        } catch (Exception $e) {
            return [];
        }
    }
    
    // Add product to cart
    public function addToCart($userId, $productId, $quantity = 1) {
        try {
            $pdo = $this->db->getConnection();
            
            $stmt = $pdo->prepare("
                INSERT INTO cart_items (user_id, product_id, quantity) 
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE quantity = quantity + ?
            ");
            $stmt->execute([$userId, $productId, $quantity, $quantity]);
            
            return [
                'success' => true,
                'message' => 'Product added to cart'
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Failed to add to cart: ' . $e->getMessage()
            ];
        }
    }
    
    // Get user cart
    public function getCart($userId) {
        try {
            $pdo = $this->db->getConnection();
            
            $stmt = $pdo->prepare("
                SELECT ci.*, p.name, p.price, p.image_url 
                FROM cart_items ci
                JOIN products p ON ci.product_id = p.id
                WHERE ci.user_id = ?
                ORDER BY ci.added_at DESC
            ");
            $stmt->execute([$userId]);
            
            return [
                'success' => true,
                'items' => $stmt->fetchAll()
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Failed to get cart: ' . $e->getMessage()
            ];
        }
    }
    
    // Subscribe to newsletter
    public function subscribeNewsletter($email) {
        try {
            $pdo = $this->db->getConnection();
            
            $stmt = $pdo->prepare("
                INSERT INTO newsletter_subscriptions (email) 
                VALUES (?)
                ON DUPLICATE KEY UPDATE is_active = TRUE, subscribed_at = NOW()
            ");
            $stmt->execute([$email]);
            
            return [
                'success' => true,
                'message' => 'Successfully subscribed to newsletter'
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Failed to subscribe: ' . $e->getMessage()
            ];
        }
    }
    
    // Smart search with suggestions
    public function smartSearch($query, $userId = null) {
        try {
            $pdo = $this->db->getConnection();
            
            // Log search query
            if ($userId) {
                $this->logSearchQuery($userId, $query);
            }
            
            // Get search suggestions
            $suggestions = $this->getSearchSuggestions($query);
            
            // Get search results
            $results = $this->getSearchResults($query, $userId);
            
            return [
                'success' => true,
                'query' => $query,
                'suggestions' => $suggestions,
                'results' => $results,
                'total_results' => count($results)
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Search failed: ' . $e->getMessage()
            ];
        }
    }
    
    // Get search suggestions
    private function getSearchSuggestions($query) {
        $pdo = $this->db->getConnection();
        $query = '%' . $query . '%';
        
        $suggestions = [];
        
        // Product name suggestions
        $stmt = $pdo->prepare("
            SELECT DISTINCT name as suggestion, 'product' as type, image_url, price
            FROM products 
            WHERE name LIKE ? AND is_featured = TRUE
            ORDER BY rating DESC
            LIMIT 5
        ");
        $stmt->execute([$query]);
        $suggestions = array_merge($suggestions, $stmt->fetchAll());
        
        // Category suggestions
        $stmt = $pdo->prepare("
            SELECT DISTINCT name as suggestion, 'category' as type, icon, description
            FROM product_categories 
            WHERE name LIKE ? AND is_active = TRUE
            ORDER BY sort_order
            LIMIT 3
        ");
        $stmt->execute([$query]);
        $suggestions = array_merge($suggestions, $stmt->fetchAll());
        
        // Brand suggestions
        $stmt = $pdo->prepare("
            SELECT DISTINCT brand as suggestion, 'brand' as type, COUNT(*) as product_count
            FROM products 
            WHERE brand LIKE ?
            GROUP BY brand
            ORDER BY product_count DESC
            LIMIT 3
        ");
        $stmt->execute([$query]);
        $suggestions = array_merge($suggestions, $stmt->fetchAll());
        
        return $suggestions;
    }
    
    // Get search results
    private function getSearchResults($query, $userId = null) {
        $pdo = $this->db->getConnection();
        $searchTerm = '%' . $query . '%';
        
        $stmt = $pdo->prepare("
            SELECT p.*, 
                   pc.name as category_name,
                   pc.icon as category_icon,
                   CASE 
                       WHEN p.name LIKE ? THEN 1.0
                       WHEN p.brand LIKE ? THEN 0.8
                       WHEN p.description LIKE ? THEN 0.6
                       ELSE 0.4
                   END as relevance_score
            FROM products p
            LEFT JOIN product_category_mappings pcm ON p.id = pcm.product_id AND pcm.is_primary = TRUE
            LEFT JOIN product_categories pc ON pcm.category_id = pc.id
            WHERE p.name LIKE ? OR p.brand LIKE ? OR p.description LIKE ?
            ORDER BY relevance_score DESC, p.rating DESC
            LIMIT 20
        ");
        
        $stmt->execute([$searchTerm, $searchTerm, $searchTerm, $searchTerm, $searchTerm, $searchTerm]);
        $results = $stmt->fetchAll();
        
        // Log clicked results if user is logged in
        if ($userId && !empty($results)) {
            $this->logSearchResults($userId, $query, count($results));
        }
        
        return $results;
    }
    
    // Log search query
    private function logSearchQuery($userId, $query) {
        $pdo = $this->db->getConnection();
        
        $stmt = $pdo->prepare("
            INSERT INTO search_history (user_id, search_query) 
            VALUES (?, ?)
        ");
        $stmt->execute([$userId, $query]);
    }
    
    // Log search results
    private function logSearchResults($userId, $query, $resultCount) {
        $pdo = $this->db->getConnection();
        
        $stmt = $pdo->prepare("
            UPDATE search_history 
            SET search_results_count = ?
            WHERE user_id = ? AND search_query = ? 
            ORDER BY created_at DESC 
            LIMIT 1
        ");
        $stmt->execute([$resultCount, $userId, $query]);
    }
    
    // Voice search processing
    public function processVoiceSearch($audioData, $userId = null) {
        try {
            // In a real implementation, you would:
            // 1. Save audio file to server
            // 2. Send to speech-to-text service (Google Cloud, AWS, etc.)
            // 3. Process the transcribed text
            
            // For demo purposes, we'll simulate transcription
            $sessionId = uniqid('voice_', true);
            $transcribedText = $this->simulateTranscription($audioData);
            
            // Log voice search session
            $this->logVoiceSearchSession($userId, $sessionId, $transcribedText);
            
            // Process the search
            $searchResults = $this->smartSearch($transcribedText, $userId);
            
            return [
                'success' => true,
                'session_id' => $sessionId,
                'transcribed_text' => $transcribedText,
                'search_results' => $searchResults
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Voice search failed: ' . $e->getMessage()
            ];
        }
    }
    
    // Simulate speech-to-text transcription
    private function simulateTranscription($audioData) {
        // In a real implementation, this would call a speech-to-text API
        // For demo purposes, return common camera-related queries
        $commonQueries = [
            'mirrorless cameras',
            'canon lenses',
            'sony a7',
            'nikon dslr',
            'camera accessories',
            'tripods',
            'camera bags',
            'memory cards'
        ];
        
        return $commonQueries[array_rand($commonQueries)];
    }
    
    // Log voice search session
    private function logVoiceSearchSession($userId, $sessionId, $transcribedText) {
        $pdo = $this->db->getConnection();
        
        $stmt = $pdo->prepare("
            INSERT INTO voice_search_sessions 
            (user_id, session_id, transcribed_text, search_query) 
            VALUES (?, ?, ?, ?)
        ");
        $stmt->execute([$userId, $sessionId, $transcribedText, $transcribedText]);
    }
    
    // Track user interactions
    public function trackInteraction($userId, $productId, $interactionType, $interactionData = null) {
        try {
            $pdo = $this->db->getConnection();
            
            $stmt = $pdo->prepare("
                INSERT INTO user_interactions 
                (user_id, product_id, interaction_type, interaction_data) 
                VALUES (?, ?, ?, ?)
            ");
            
            $jsonData = $interactionData ? json_encode($interactionData) : null;
            $stmt->execute([$userId, $productId, $interactionType, $jsonData]);
            
            return ['success' => true];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Failed to track interaction: ' . $e->getMessage()
            ];
        }
    }
    
    // AI Chatbot functionality
    public function processChatbotMessage($message, $userId = null, $sessionId = null) {
        try {
            if (!$sessionId) {
                $sessionId = uniqid('chat_', true);
            }
            
            // Log user message
            $this->logChatbotMessage($userId, $sessionId, 'user', $message);
            
            // Process message and generate response
            $response = $this->generateChatbotResponse($message, $userId);
            
            // Log bot response
            $this->logChatbotMessage($userId, $sessionId, 'bot', $response['message'], $response['intent'], $response['confidence']);
            
            return [
                'success' => true,
                'session_id' => $sessionId,
                'response' => $response['message'],
                'intent' => $response['intent'],
                'confidence' => $response['confidence'],
                'suggestions' => $response['suggestions'] ?? []
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Chatbot error: ' . $e->getMessage()
            ];
        }
    }
    
    // Generate chatbot response
    private function generateChatbotResponse($message, $userId) {
        $message = strtolower(trim($message));
        
        // Intent detection patterns
        $intents = [
            'greeting' => ['hello', 'hi', 'hey', 'good morning', 'good afternoon'],
            'camera_recommendation' => ['recommend', 'suggest', 'best camera', 'which camera', 'camera for'],
            'price_inquiry' => ['price', 'cost', 'expensive', 'cheap', 'budget'],
            'feature_question' => ['feature', 'specification', 'specs', 'what does', 'how does'],
            'brand_question' => ['canon', 'sony', 'nikon', 'fujifilm', 'brand'],
            'comparison' => ['compare', 'vs', 'versus', 'difference', 'better'],
            'help' => ['help', 'support', 'assistance', 'how to', 'guide']
        ];
        
        $detectedIntent = 'general';
        $confidence = 0.5;
        
        foreach ($intents as $intent => $patterns) {
            foreach ($patterns as $pattern) {
                if (strpos($message, $pattern) !== false) {
                    $detectedIntent = $intent;
                    $confidence = 0.9;
                    break 2;
                }
            }
        }
        
        // Generate response based on intent
        $response = $this->generateIntentResponse($detectedIntent, $message, $userId);
        
        return [
            'message' => $response['message'],
            'intent' => $detectedIntent,
            'confidence' => $confidence,
            'suggestions' => $response['suggestions'] ?? []
        ];
    }
    
    // Generate response based on intent
    private function generateIntentResponse($intent, $message, $userId) {
        switch ($intent) {
            case 'greeting':
                return [
                    'message' => "Hello! I'm LensAssist, your AI photography assistant. How can I help you find the perfect camera today?",
                    'suggestions' => [
                        'Recommend a camera for beginners',
                        'Show me mirrorless cameras',
                        'What\'s the best Canon camera?',
                        'Help me compare cameras'
                    ]
                ];
                
            case 'camera_recommendation':
                if ($userId) {
                    // Get personalized recommendations
                    $recommendations = $this->getRecommendations($userId);
                    if ($recommendations['success'] && !empty($recommendations['products'])) {
                        $product = $recommendations['products'][0];
                        return [
                            'message' => "Based on your preferences, I recommend the {$product['name']} for \${$product['price']}. {$product['recommendation_reason']}",
                            'suggestions' => ['Tell me more about this camera', 'Show me similar cameras', 'What are the features?']
                        ];
                    }
                }
                return [
                    'message' => "I'd be happy to recommend a camera! Could you tell me about your photography experience level and what type of photography you're interested in?",
                    'suggestions' => ['I\'m a beginner', 'I\'m experienced', 'I want to do portrait photography', 'I need a camera for travel']
                ];
                
            case 'price_inquiry':
                return [
                    'message' => "I can help you find cameras within your budget! What price range are you looking at?",
                    'suggestions' => ['Under $1000', '$1000-$2000', '$2000-$5000', 'Over $5000']
                ];
                
            case 'brand_question':
                return [
                    'message' => "Each brand has its strengths! Canon is great for beginners and professionals, Sony excels in mirrorless technology, Nikon offers excellent image quality, and Fujifilm is known for film simulation modes. What specific aspect are you interested in?",
                    'suggestions' => ['Show me Canon cameras', 'Compare Sony vs Canon', 'What\'s special about Fujifilm?', 'Tell me about Nikon']
                ];
                
            case 'comparison':
                return [
                    'message' => "I can help you compare cameras! Which specific models or brands would you like to compare?",
                    'suggestions' => ['Canon vs Sony', 'DSLR vs Mirrorless', 'Compare by price', 'Compare by features']
                ];
                
            case 'help':
                return [
                    'message' => "I'm here to help you find the perfect camera! I can recommend products, compare cameras, answer questions about features, and help with your purchase decision. What would you like to know?",
                    'suggestions' => [
                        'How do I choose a camera?',
                        'What\'s the difference between DSLR and mirrorless?',
                        'What accessories do I need?',
                        'How do I get started with photography?'
                    ]
                ];
                
            default:
                return [
                    'message' => "I understand you're looking for camera information. Could you be more specific about what you'd like to know? I can help with recommendations, comparisons, features, and more!",
                    'suggestions' => [
                        'Recommend a camera',
                        'Compare cameras',
                        'Tell me about features',
                        'Help me choose'
                    ]
                ];
        }
    }
    
    // Log chatbot message
    private function logChatbotMessage($userId, $sessionId, $messageType, $message, $intent = null, $confidence = null) {
        $pdo = $this->db->getConnection();
        
        $stmt = $pdo->prepare("
            INSERT INTO chatbot_conversations 
            (user_id, session_id, message_type, message_content, intent, confidence_score) 
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([$userId, $sessionId, $messageType, $message, $intent, $confidence]);
    }
    
    // Helper function to get brand category
    private function getBrandCategory($brand) {
        $professionalBrands = ['canon', 'nikon', 'sony', 'fujifilm'];
        $enthusiastBrands = ['panasonic', 'olympus', 'leica', 'pentax'];
        $specializedBrands = ['hasselblad', 'phase-one', 'ricoh', 'sigma'];
        
        if (in_array(strtolower($brand), $professionalBrands)) {
            return 'professional';
        } elseif (in_array(strtolower($brand), $enthusiastBrands)) {
            return 'enthusiast';
        } elseif (in_array(strtolower($brand), $specializedBrands)) {
            return 'specialized';
        }
        
        return 'professional'; // Default
    }
    
    // Validate session token
    public function validateSession($sessionToken) {
        try {
            $pdo = $this->db->getConnection();
            
            $stmt = $pdo->prepare("
                SELECT u.id, u.email, u.first_name, u.last_name 
                FROM users u
                JOIN user_sessions us ON u.id = us.user_id
                WHERE us.session_token = ? AND us.expires_at > NOW()
            ");
            $stmt->execute([$sessionToken]);
            
            return $stmt->fetch();
            
        } catch (Exception $e) {
            return false;
        }
    }
}

// Handle API requests
$api = new LensCraftAPI();
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

switch ($action) {
    case 'generate_otp':
        if ($method === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true);
            $email = $input['email'] ?? '';
            
            if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                echo json_encode(['success' => false, 'message' => 'Invalid email address']);
                exit;
            }
            
            echo json_encode($api->generateOTP($email));
        }
        break;
        
    case 'verify_otp':
        if ($method === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true);
            $email = $input['email'] ?? '';
            $otp = $input['otp'] ?? '';
            
            if (empty($email) || empty($otp)) {
                echo json_encode(['success' => false, 'message' => 'Email and OTP are required']);
                exit;
            }
            
            echo json_encode($api->verifyOTP($email, $otp));
        }
        break;
        
    case 'save_profile':
        if ($method === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true);
            $userId = $input['user_id'] ?? 0;
            $profileData = $input['profile'] ?? [];
            
            if ($userId <= 0) {
                echo json_encode(['success' => false, 'message' => 'Invalid user ID']);
                exit;
            }
            
            echo json_encode($api->saveUserProfile($userId, $profileData));
        }
        break;
        
    case 'save_language':
        if ($method === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true);
            $userId = $input['user_id'] ?? 0;
            $languageData = $input['language'] ?? [];
            
            if ($userId <= 0) {
                echo json_encode(['success' => false, 'message' => 'Invalid user ID']);
                exit;
            }
            
            echo json_encode($api->saveLanguagePreference($userId, $languageData));
        }
        break;
        
    case 'save_brands':
        if ($method === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true);
            $userId = $input['user_id'] ?? 0;
            $brands = $input['brands'] ?? [];
            
            if ($userId <= 0) {
                echo json_encode(['success' => false, 'message' => 'Invalid user ID']);
                exit;
            }
            
            echo json_encode($api->saveBrandPreferences($userId, $brands));
        }
        break;
        
    case 'get_recommendations':
        if ($method === 'GET') {
            $userId = $_GET['user_id'] ?? 0;
            
            if ($userId <= 0) {
                echo json_encode(['success' => false, 'message' => 'Invalid user ID']);
                exit;
            }
            
            echo json_encode($api->getRecommendations($userId));
        }
        break;
        
    case 'add_to_cart':
        if ($method === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true);
            $userId = $input['user_id'] ?? 0;
            $productId = $input['product_id'] ?? 0;
            $quantity = $input['quantity'] ?? 1;
            
            if ($userId <= 0 || $productId <= 0) {
                echo json_encode(['success' => false, 'message' => 'Invalid user ID or product ID']);
                exit;
            }
            
            echo json_encode($api->addToCart($userId, $productId, $quantity));
        }
        break;
        
    case 'get_cart':
        if ($method === 'GET') {
            $userId = $_GET['user_id'] ?? 0;
            
            if ($userId <= 0) {
                echo json_encode(['success' => false, 'message' => 'Invalid user ID']);
                exit;
            }
            
            echo json_encode($api->getCart($userId));
        }
        break;
        
    case 'subscribe_newsletter':
        if ($method === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true);
            $email = $input['email'] ?? '';
            
            if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                echo json_encode(['success' => false, 'message' => 'Invalid email address']);
                exit;
            }
            
            echo json_encode($api->subscribeNewsletter($email));
        }
        break;
        
    case 'get_featured_products':
        if ($method === 'GET') {
            echo json_encode([
                'success' => true,
                'products' => $api->getFeaturedProducts()
            ]);
        }
        break;
        
    case 'smart_search':
        if ($method === 'GET') {
            $query = $_GET['q'] ?? '';
            $userId = $_GET['user_id'] ?? null;
            
            if (empty($query)) {
                echo json_encode(['success' => false, 'message' => 'Search query is required']);
                exit;
            }
            
            echo json_encode($api->smartSearch($query, $userId));
        }
        break;
        
    case 'voice_search':
        if ($method === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true);
            $audioData = $input['audio_data'] ?? '';
            $userId = $input['user_id'] ?? null;
            
            echo json_encode($api->processVoiceSearch($audioData, $userId));
        }
        break;
        
    case 'track_interaction':
        if ($method === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true);
            $userId = $input['user_id'] ?? 0;
            $productId = $input['product_id'] ?? 0;
            $interactionType = $input['interaction_type'] ?? '';
            $interactionData = $input['interaction_data'] ?? null;
            
            if ($userId <= 0 || $productId <= 0 || empty($interactionType)) {
                echo json_encode(['success' => false, 'message' => 'Invalid parameters']);
                exit;
            }
            
            echo json_encode($api->trackInteraction($userId, $productId, $interactionType, $interactionData));
        }
        break;
        
    case 'chatbot_message':
        if ($method === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true);
            $message = $input['message'] ?? '';
            $userId = $input['user_id'] ?? null;
            $sessionId = $input['session_id'] ?? null;
            
            if (empty($message)) {
                echo json_encode(['success' => false, 'message' => 'Message is required']);
                exit;
            }
            
            echo json_encode($api->processChatbotMessage($message, $userId, $sessionId));
        }
        break;
        
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
        break;
}
?>


