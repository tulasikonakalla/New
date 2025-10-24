// User Dashboard JavaScript
let currentSection = 'overview';
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
let userOrders = JSON.parse(localStorage.getItem('userOrders')) || [];
let userProfile = JSON.parse(localStorage.getItem('userProfile')) || {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@email.com',
    phone: '+1 (555) 123-4567',
    address: '123 Main Street, City, State 12345',
    preferences: {
        cameraType: 'mirrorless',
        budgetRange: '1000-3000',
        brands: ['canon', 'sony'],
        notifications: ['orders', 'promotions']
    }
};

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    loadDashboardData();
});

// Initialize dashboard
function initializeDashboard() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;
            showSection(section);
        });
    });

    // Form submissions
    document.getElementById('profileForm')?.addEventListener('submit', handleProfileUpdate);
    document.getElementById('preferencesForm')?.addEventListener('submit', handlePreferencesUpdate);

    // Filters
    document.getElementById('orderStatusFilter')?.addEventListener('change', filterOrders);

    // Load initial data
    loadRecentOrders();
    loadRecommendations();
    loadWishlist();
    loadOrders();
    updateWishlistBadge();
}

// Show section
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.dashboard-section').forEach(section => {
        section.classList.remove('active');
    });

    // Remove active class from nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });

    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // Add active class to nav link
    const activeNavLink = document.querySelector(`[data-section="${sectionId}"]`);
    if (activeNavLink) {
        activeNavLink.classList.add('active');
    }

    currentSection = sectionId;

    // Load section-specific data
    switch(sectionId) {
        case 'overview':
            loadRecentOrders();
            loadRecommendations();
            break;
        case 'orders':
            loadOrders();
            break;
        case 'wishlist':
            loadWishlist();
            break;
        case 'profile':
            loadProfile();
            break;
    }
}

// Dashboard Data Functions
function loadDashboardData() {
    updateStatsCards();
    loadRecentOrders();
    loadRecommendations();
}

function updateStatsCards() {
    // Update stats based on stored data
    document.getElementById('totalOrders').textContent = userOrders.length;
    document.getElementById('wishlistCount').textContent = wishlist.length;
    
    const totalSpent = userOrders.reduce((sum, order) => sum + order.total, 0);
    document.getElementById('totalSpent').textContent = `$${totalSpent.toLocaleString()}`;
    
    // Calculate loyalty points (1 point per $10 spent)
    const loyaltyPoints = Math.floor(totalSpent / 10);
    document.getElementById('loyaltyPoints').textContent = loyaltyPoints.toLocaleString();
}

function loadRecentOrders() {
    const recentOrders = userOrders.slice(0, 3); // Show last 3 orders
    const container = document.getElementById('recentOrdersList');
    
    if (!container) return;
    
    if (recentOrders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-bag"></i>
                <h3>No orders yet</h3>
                <p>Start shopping to see your orders here</p>
                <button class="btn btn-primary" onclick="window.location.href='../index.html'">
                    <i class="fas fa-shopping-cart"></i>
                    Start Shopping
                </button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = recentOrders.map(order => `
        <div class="order-item">
            <div class="order-info">
                <h4>${order.id}</h4>
                <p>${order.items.length} item(s) • ${order.date}</p>
            </div>
            <div class="order-status status-${order.status}">${order.status}</div>
            <div class="order-actions">
                <button class="btn btn-small btn-primary" onclick="trackOrder('${order.id}')">
                    <i class="fas fa-truck"></i>
                    Track
                </button>
            </div>
        </div>
    `).join('');
}

function loadRecommendations() {
    const recommendations = [
        {
            id: 1,
            name: 'Canon EOS R6 Mark II',
            price: '$2,499.00',
            image: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=300&h=200&fit=crop',
            reason: 'Based on your Canon preference'
        },
        {
            id: 2,
            name: 'Sony FE 24-70mm f/2.8 GM',
            price: '$2,198.00',
            image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300&h=200&fit=crop',
            reason: 'Popular lens for your camera type'
        },
        {
            id: 3,
            name: 'Nikon Z6 III',
            price: '$2,496.00',
            image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=300&h=200&fit=crop',
            reason: 'Similar to cameras you viewed'
        }
    ];
    
    const container = document.getElementById('recommendationsGrid');
    if (!container) return;
    
    container.innerHTML = recommendations.map(product => `
        <div class="recommendation-card">
            <div class="ai-badge">AI Recommended</div>
            <img src="${product.image}" alt="${product.name}" class="recommendation-image">
            <div class="recommendation-content">
                <h3 class="recommendation-name">${product.name}</h3>
                <p class="recommendation-price">${product.price}</p>
                <p class="recommendation-reason">${product.reason}</p>
                <div class="recommendation-actions">
                    <button class="btn btn-small btn-primary" onclick="addToCart('${product.name}', ${product.price.replace(/[$,]/g, '')})">
                        <i class="fas fa-shopping-cart"></i>
                        Add to Cart
                    </button>
                    <button class="btn btn-small btn-secondary" onclick="addToWishlist(${product.id}, '${product.name}', '${product.price}', '${product.image}')">
                        <i class="fas fa-heart"></i>
                        Wishlist
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Orders Functions
function loadOrders() {
    const container = document.getElementById('ordersContainer');
    if (!container) return;
    
    if (userOrders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-bag"></i>
                <h3>No orders found</h3>
                <p>You haven't placed any orders yet</p>
                <button class="btn btn-primary" onclick="window.location.href='../index.html'">
                    <i class="fas fa-shopping-cart"></i>
                    Start Shopping
                </button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = userOrders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <div>
                    <h3 class="order-id">${order.id}</h3>
                    <p class="order-date">Placed on ${order.date}</p>
                </div>
                <div class="order-status status-${order.status}">${order.status}</div>
            </div>
            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item-detail">
                        <img src="${item.image}" alt="${item.name}" class="item-image">
                        <div class="item-info">
                            <h4 class="item-name">${item.name}</h4>
                            <p class="item-price">$${item.price.toLocaleString()}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="order-footer">
                <div class="order-total">Total: $${order.total.toLocaleString()}</div>
                <div class="order-actions">
                    <button class="btn btn-small btn-primary" onclick="trackOrder('${order.id}')">
                        <i class="fas fa-truck"></i>
                        Track Order
                    </button>
                    <button class="btn btn-small btn-secondary" onclick="reorderItems('${order.id}')">
                        <i class="fas fa-redo"></i>
                        Reorder
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function filterOrders() {
    const filter = document.getElementById('orderStatusFilter').value;
    // Implement filtering logic
    console.log('Filtering orders by:', filter);
}

function trackOrder(orderId) {
    const order = userOrders.find(o => o.id === orderId);
    if (!order) return;
    
    // Update tracking modal
    document.getElementById('trackingOrderId').textContent = order.id;
    document.getElementById('trackingOrderDate').textContent = `Placed on ${order.date}`;
    document.getElementById('trackingOrderTotal').textContent = `Total: $${order.total.toLocaleString()}`;
    
    // Update progress based on status
    const progressFill = document.getElementById('progressFill');
    const progressMap = {
        'pending': '25%',
        'processing': '50%',
        'shipped': '75%',
        'delivered': '100%'
    };
    progressFill.style.width = progressMap[order.status] || '25%';
    
    // Show modal
    document.getElementById('orderTrackingModal').style.display = 'block';
}

function reorderItems(orderId) {
    const order = userOrders.find(o => o.id === orderId);
    if (!order) return;
    
    // Add all items from the order to cart
    order.items.forEach(item => {
        addToCart(item.name, item.price);
    });
    
    showMessage('Items added to cart!', 'success');
}

// Wishlist Functions
function loadWishlist() {
    const container = document.getElementById('wishlistContainer');
    if (!container) return;
    
    if (wishlist.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-heart"></i>
                <h3>Your wishlist is empty</h3>
                <p>Add products you love to your wishlist</p>
                <button class="btn btn-primary" onclick="window.location.href='../index.html'">
                    <i class="fas fa-shopping-cart"></i>
                    Start Shopping
                </button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = wishlist.map(item => `
        <div class="wishlist-item">
            <img src="${item.image}" alt="${item.name}" class="wishlist-image">
            <div class="wishlist-content">
                <h3 class="wishlist-name">${item.name}</h3>
                <p class="wishlist-price">$${item.price.toLocaleString()}</p>
                <div class="wishlist-actions">
                    <button class="btn btn-small btn-primary" onclick="addToCart('${item.name}', ${item.price})">
                        <i class="fas fa-shopping-cart"></i>
                        Add to Cart
                    </button>
                    <button class="remove-wishlist" onclick="removeFromWishlist(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function addToWishlist(id, name, price, image) {
    const item = {
        id: id,
        name: name,
        price: parseFloat(price.replace(/[$,]/g, '')),
        image: image,
        addedDate: new Date().toISOString()
    };
    
    // Check if already in wishlist
    if (wishlist.find(w => w.id === id)) {
        showMessage('Item already in wishlist!', 'info');
        return;
    }
    
    wishlist.push(item);
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    updateWishlistBadge();
    showMessage('Added to wishlist!', 'success');
}

function removeFromWishlist(id) {
    wishlist = wishlist.filter(item => item.id !== id);
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    loadWishlist();
    updateWishlistBadge();
    showMessage('Removed from wishlist!', 'success');
}

function clearWishlist() {
    if (confirm('Are you sure you want to clear your entire wishlist?')) {
        wishlist = [];
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        loadWishlist();
        updateWishlistBadge();
        showMessage('Wishlist cleared!', 'success');
    }
}

function updateWishlistBadge() {
    const badge = document.getElementById('wishlistBadge');
    if (badge) {
        badge.textContent = wishlist.length;
        badge.style.display = wishlist.length > 0 ? 'inline' : 'none';
    }
}

// Profile Functions
function loadProfile() {
    // Load user profile data into forms
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.firstName.value = userProfile.firstName;
        profileForm.lastName.value = userProfile.lastName;
        profileForm.email.value = userProfile.email;
        profileForm.phone.value = userProfile.phone;
        profileForm.address.value = userProfile.address;
    }
    
    const preferencesForm = document.getElementById('preferencesForm');
    if (preferencesForm) {
        preferencesForm.cameraType.value = userProfile.preferences.cameraType;
        preferencesForm.budgetRange.value = userProfile.preferences.budgetRange;
        
        // Set brand checkboxes
        preferencesForm.querySelectorAll('input[name="brands"]').forEach(checkbox => {
            checkbox.checked = userProfile.preferences.brands.includes(checkbox.value);
        });
        
        // Set notification checkboxes
        preferencesForm.querySelectorAll('input[name="notifications"]').forEach(checkbox => {
            checkbox.checked = userProfile.preferences.notifications.includes(checkbox.value);
        });
    }
    
    // Update profile display
    document.getElementById('userName').textContent = `${userProfile.firstName} ${userProfile.lastName}`;
    document.getElementById('profileName').textContent = `${userProfile.firstName} ${userProfile.lastName}`;
    document.getElementById('profileEmail').textContent = userProfile.email;
}

function handleProfileUpdate(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    userProfile.firstName = formData.get('firstName');
    userProfile.lastName = formData.get('lastName');
    userProfile.email = formData.get('email');
    userProfile.phone = formData.get('phone');
    userProfile.address = formData.get('address');
    
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
    showMessage('Profile updated successfully!', 'success');
    
    // Update display
    loadProfile();
}

function handlePreferencesUpdate(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    userProfile.preferences.cameraType = formData.get('cameraType');
    userProfile.preferences.budgetRange = formData.get('budgetRange');
    
    // Get selected brands
    userProfile.preferences.brands = Array.from(e.target.querySelectorAll('input[name="brands"]:checked'))
        .map(checkbox => checkbox.value);
    
    // Get selected notifications
    userProfile.preferences.notifications = Array.from(e.target.querySelectorAll('input[name="notifications"]:checked'))
        .map(checkbox => checkbox.value);
    
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
    showMessage('Preferences updated successfully!', 'success');
}

function changeAvatar() {
    // Simulate avatar change
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('profileAvatar').src = e.target.result;
                showMessage('Avatar updated successfully!', 'success');
            };
            reader.readAsDataURL(file);
        }
    };
    input.click();
}

// Utility Functions
function addToCart(productName, price) {
    // Simulate adding to cart
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    const existingItem = cartItems.find(item => item.name === productName);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cartItems.push({
            name: productName,
            price: price,
            quantity: 1
        });
    }
    
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    showMessage('Added to cart!', 'success');
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    const main = document.querySelector('.dashboard-main');
    main.insertBefore(messageDiv, main.firstChild);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear user session data
        localStorage.removeItem('currentUser');
        window.location.href = '../index.html';
    }
}

// Close modals when clicking outside
window.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
});

// Initialize with sample data if none exists
if (userOrders.length === 0) {
    userOrders = [
        {
            id: 'ORD-001',
            date: 'January 15, 2024',
            status: 'shipped',
            total: 4299,
            items: [
                {
                    name: 'Canon EOS R5',
                    price: 3899,
                    image: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=100&h=100&fit=crop'
                },
                {
                    name: 'Sony Lens',
                    price: 400,
                    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=100&h=100&fit=crop'
                }
            ]
        },
        {
            id: 'ORD-002',
            date: 'January 10, 2024',
            status: 'delivered',
            total: 1699,
            items: [
                {
                    name: 'Fujifilm X-T5',
                    price: 1699,
                    image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=100&h=100&fit=crop'
                }
            ]
        }
    ];
    localStorage.setItem('userOrders', JSON.stringify(userOrders));
}

// Initialize wishlist with sample data if empty
if (wishlist.length === 0) {
    wishlist = [
        {
            id: 1,
            name: 'Sony A7 IV',
            price: 2498,
            image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300&h=200&fit=crop',
            addedDate: new Date().toISOString()
        },
        {
            id: 2,
            name: 'Nikon Z9',
            price: 5496,
            image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=300&h=200&fit=crop',
            addedDate: new Date().toISOString()
        }
    ];
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
}
