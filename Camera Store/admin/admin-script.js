// Admin Panel JavaScript
let currentSection = 'dashboard';
let charts = {};

// Initialize admin panel
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminPanel();
    loadDashboardData();
    initializeCharts();
    loadRecentActivity();
});

// Initialize admin panel
function initializeAdminPanel() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;
            showSection(section);
        });
    });

    // Form submissions
    document.getElementById('addProductForm')?.addEventListener('submit', handleAddProduct);
    document.getElementById('addCouponForm')?.addEventListener('submit', handleAddCoupon);

    // Filters
    document.getElementById('orderFilter')?.addEventListener('change', filterOrders);
    document.getElementById('analyticsPeriod')?.addEventListener('change', updateAnalytics);
    document.getElementById('customerSearch')?.addEventListener('input', searchCustomers);

    // Load initial data
    loadOrders();
    loadProducts();
    loadCustomers();
    loadCoupons();
}

// Show section
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
    });

    // Remove active class from nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });

    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // Add active class to nav item
    const activeNavItem = document.querySelector(`[data-section="${sectionId}"]`).closest('.nav-item');
    if (activeNavItem) {
        activeNavItem.classList.add('active');
    }

    currentSection = sectionId;

    // Load section-specific data
    switch(sectionId) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'orders':
            loadOrders();
            break;
        case 'products':
            loadProducts();
            break;
        case 'customers':
            loadCustomers();
            break;
        case 'analytics':
            updateAnalytics();
            break;
        case 'coupons':
            loadCoupons();
            break;
    }
}

// Dashboard Functions
function loadDashboardData() {
    // Simulate API call
    setTimeout(() => {
        updateStatsCards();
        updateCharts();
        loadRecentActivity();
    }, 500);
}

function updateStatsCards() {
    // Simulate real-time data updates
    const stats = {
        revenue: Math.floor(Math.random() * 10000) + 40000,
        orders: Math.floor(Math.random() * 50) + 150,
        customers: Math.floor(Math.random() * 200) + 1200,
        products: Math.floor(Math.random() * 20) + 80
    };

    document.getElementById('totalRevenue').textContent = `$${stats.revenue.toLocaleString()}`;
    document.getElementById('totalOrders').textContent = stats.orders;
    document.getElementById('totalCustomers').textContent = stats.customers.toLocaleString();
    document.getElementById('totalProducts').textContent = stats.products;
}

function loadRecentActivity() {
    const activities = [
        {
            type: 'order',
            title: 'New Order #1234',
            description: 'Canon EOS R5 - $3,899',
            time: '2 minutes ago'
        },
        {
            type: 'user',
            title: 'New Customer Registered',
            description: 'john.doe@email.com',
            time: '15 minutes ago'
        },
        {
            type: 'product',
            title: 'Product Updated',
            description: 'Sony A7 IV price changed',
            time: '1 hour ago'
        },
        {
            type: 'order',
            title: 'Order Shipped',
            description: 'Order #1230 shipped to customer',
            time: '2 hours ago'
        }
    ];

    const activityList = document.getElementById('activityList');
    if (activityList) {
        activityList.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon ${activity.type}">
                    <i class="fas fa-${getActivityIcon(activity.type)}"></i>
                </div>
                <div class="activity-content">
                    <h4>${activity.title}</h4>
                    <p>${activity.description}</p>
                </div>
                <div class="activity-time">${activity.time}</div>
            </div>
        `).join('');
    }
}

function getActivityIcon(type) {
    const icons = {
        order: 'shopping-cart',
        user: 'user',
        product: 'camera'
    };
    return icons[type] || 'bell';
}

// Chart Functions
function initializeCharts() {
    createRevenueChart();
    createOrderStatusChart();
}

function createRevenueChart() {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;

    charts.revenue = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Revenue',
                data: [12000, 19000, 15000, 25000, 22000, 30000],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: '#e2e8f0'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function createOrderStatusChart() {
    const ctx = document.getElementById('orderStatusChart');
    if (!ctx) return;

    charts.orderStatus = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Pending', 'Processing', 'Shipped', 'Delivered'],
            datasets: [{
                data: [12, 8, 15, 45],
                backgroundColor: [
                    '#f6ad55',
                    '#4299e1',
                    '#48bb78',
                    '#38a169'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function updateCharts() {
    // Update revenue chart with new data
    if (charts.revenue) {
        const newData = Array.from({length: 6}, () => Math.floor(Math.random() * 20000) + 10000);
        charts.revenue.data.datasets[0].data = newData;
        charts.revenue.update();
    }

    // Update order status chart
    if (charts.orderStatus) {
        const newData = [
            Math.floor(Math.random() * 20) + 5,
            Math.floor(Math.random() * 15) + 5,
            Math.floor(Math.random() * 25) + 10,
            Math.floor(Math.random() * 50) + 30
        ];
        charts.orderStatus.data.datasets[0].data = newData;
        charts.orderStatus.update();
    }
}

// Orders Functions
function loadOrders() {
    const orders = [
        {
            id: 'ORD-001',
            customer: 'John Doe',
            products: 'Canon EOS R5, Sony Lens',
            total: '$4,299.00',
            status: 'processing',
            date: '2024-01-15'
        },
        {
            id: 'ORD-002',
            customer: 'Jane Smith',
            products: 'Nikon Z9',
            total: '$5,496.00',
            status: 'shipped',
            date: '2024-01-14'
        },
        {
            id: 'ORD-003',
            customer: 'Mike Johnson',
            products: 'Fujifilm X-T5',
            total: '$1,699.00',
            status: 'delivered',
            date: '2024-01-13'
        }
    ];

    const tbody = document.getElementById('ordersTableBody');
    if (tbody) {
        tbody.innerHTML = orders.map(order => `
            <tr>
                <td>${order.id}</td>
                <td>${order.customer}</td>
                <td>${order.products}</td>
                <td>${order.total}</td>
                <td><span class="status-badge status-${order.status}">${order.status}</span></td>
                <td>${order.date}</td>
                <td>
                    <button class="btn btn-small btn-primary" onclick="viewOrder('${order.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-small btn-secondary" onclick="editOrder('${order.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
}

function filterOrders() {
    const filter = document.getElementById('orderFilter').value;
    // Implement filtering logic
    console.log('Filtering orders by:', filter);
}

function viewOrder(orderId) {
    console.log('Viewing order:', orderId);
    // Implement order view modal
}

function editOrder(orderId) {
    console.log('Editing order:', orderId);
    // Implement order edit functionality
}

// Products Functions
function loadProducts() {
    const products = [
        {
            id: 1,
            name: 'Canon EOS R5',
            brand: 'Canon',
            price: '$3,899.00',
            category: 'Mirrorless',
            image: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=300&h=200&fit=crop'
        },
        {
            id: 2,
            name: 'Sony A7 IV',
            brand: 'Sony',
            price: '$2,498.00',
            category: 'Mirrorless',
            image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300&h=200&fit=crop'
        },
        {
            id: 3,
            name: 'Nikon Z9',
            brand: 'Nikon',
            price: '$5,496.00',
            category: 'Mirrorless',
            image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=300&h=200&fit=crop'
        }
    ];

    const grid = document.getElementById('productsGrid');
    if (grid) {
        grid.innerHTML = products.map(product => `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}" class="product-image">
                <div class="product-info">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-price">${product.price}</p>
                    <p class="product-category">${product.brand} • ${product.category}</p>
                    <div class="product-actions">
                        <button class="btn btn-small btn-primary" onclick="editProduct(${product.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn btn-small btn-secondary" onclick="deleteProduct(${product.id})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

function openAddProductModal() {
    document.getElementById('addProductModal').style.display = 'block';
}

function handleAddProduct(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const productData = Object.fromEntries(formData);
    
    console.log('Adding product:', productData);
    
    // Simulate API call
    setTimeout(() => {
        showMessage('Product added successfully!', 'success');
        closeModal('addProductModal');
        e.target.reset();
        loadProducts();
    }, 1000);
}

function editProduct(productId) {
    console.log('Editing product:', productId);
    // Implement product edit functionality
}

function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        console.log('Deleting product:', productId);
        // Implement product deletion
        showMessage('Product deleted successfully!', 'success');
        loadProducts();
    }
}

// Customers Functions
function loadCustomers() {
    const customers = [
        {
            id: 'CUST-001',
            name: 'John Doe',
            email: 'john.doe@email.com',
            orders: 5,
            totalSpent: '$12,450.00',
            status: 'active'
        },
        {
            id: 'CUST-002',
            name: 'Jane Smith',
            email: 'jane.smith@email.com',
            orders: 3,
            totalSpent: '$8,200.00',
            status: 'active'
        },
        {
            id: 'CUST-003',
            name: 'Mike Johnson',
            email: 'mike.johnson@email.com',
            orders: 1,
            totalSpent: '$1,699.00',
            status: 'inactive'
        }
    ];

    const tbody = document.getElementById('customersTableBody');
    if (tbody) {
        tbody.innerHTML = customers.map(customer => `
            <tr>
                <td>${customer.id}</td>
                <td>${customer.name}</td>
                <td>${customer.email}</td>
                <td>${customer.orders}</td>
                <td>${customer.totalSpent}</td>
                <td><span class="status-badge status-${customer.status}">${customer.status}</span></td>
                <td>
                    <button class="btn btn-small btn-primary" onclick="viewCustomer('${customer.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-small btn-secondary" onclick="editCustomer('${customer.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
}

function searchCustomers() {
    const searchTerm = document.getElementById('customerSearch').value.toLowerCase();
    // Implement customer search
    console.log('Searching customers:', searchTerm);
}

function viewCustomer(customerId) {
    console.log('Viewing customer:', customerId);
    // Implement customer view modal
}

function editCustomer(customerId) {
    console.log('Editing customer:', customerId);
    // Implement customer edit functionality
}

// Analytics Functions
function updateAnalytics() {
    const period = document.getElementById('analyticsPeriod')?.value || '30';
    console.log('Updating analytics for period:', period);
    
    // Create analytics charts
    createSalesChart();
    createTopProductsChart();
    createCustomerChart();
    createCategoryChart();
}

function createSalesChart() {
    const ctx = document.getElementById('salesChart');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [{
                label: 'Sales',
                data: [12000, 19000, 15000, 25000],
                backgroundColor: '#667eea'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function createTopProductsChart() {
    const ctx = document.getElementById('topProductsChart');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'horizontalBar',
        data: {
            labels: ['Canon EOS R5', 'Sony A7 IV', 'Nikon Z9', 'Fujifilm X-T5'],
            datasets: [{
                label: 'Units Sold',
                data: [45, 38, 25, 20],
                backgroundColor: '#4facfe'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function createCustomerChart() {
    const ctx = document.getElementById('customerChart');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'New Customers',
                data: [25, 35, 28, 42, 38, 45],
                borderColor: '#43e97b',
                backgroundColor: 'rgba(67, 233, 123, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function createCategoryChart() {
    const ctx = document.getElementById('categoryChart');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Mirrorless', 'DSLR', 'Lenses', 'Accessories'],
            datasets: [{
                data: [45, 25, 20, 10],
                backgroundColor: ['#667eea', '#f093fb', '#4facfe', '#43e97b']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Coupons Functions
function loadCoupons() {
    const coupons = [
        {
            id: 1,
            code: 'SAVE20',
            type: 'percentage',
            value: 20,
            usageLimit: 100,
            used: 45,
            validFrom: '2024-01-01',
            validUntil: '2024-12-31'
        },
        {
            id: 2,
            code: 'WELCOME10',
            type: 'fixed',
            value: 50,
            usageLimit: 50,
            used: 12,
            validFrom: '2024-01-01',
            validUntil: '2024-06-30'
        }
    ];

    const grid = document.getElementById('couponsGrid');
    if (grid) {
        grid.innerHTML = coupons.map(coupon => `
            <div class="coupon-card">
                <div class="coupon-code">${coupon.code}</div>
                <div class="coupon-details">
                    <p><strong>Discount:</strong> ${coupon.type === 'percentage' ? coupon.value + '%' : '$' + coupon.value}</p>
                    <p><strong>Usage:</strong> ${coupon.used}/${coupon.usageLimit || 'Unlimited'}</p>
                    <p><strong>Valid:</strong> ${coupon.validFrom} to ${coupon.validUntil}</p>
                </div>
                <div class="coupon-actions">
                    <button class="btn btn-small btn-primary" onclick="editCoupon(${coupon.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-small btn-secondary" onclick="deleteCoupon(${coupon.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `).join('');
    }
}

function openAddCouponModal() {
    document.getElementById('addCouponModal').style.display = 'block';
}

function handleAddCoupon(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const couponData = Object.fromEntries(formData);
    
    console.log('Adding coupon:', couponData);
    
    // Simulate API call
    setTimeout(() => {
        showMessage('Coupon created successfully!', 'success');
        closeModal('addCouponModal');
        e.target.reset();
        loadCoupons();
    }, 1000);
}

function editCoupon(couponId) {
    console.log('Editing coupon:', couponId);
    // Implement coupon edit functionality
}

function deleteCoupon(couponId) {
    if (confirm('Are you sure you want to delete this coupon?')) {
        console.log('Deleting coupon:', couponId);
        // Implement coupon deletion
        showMessage('Coupon deleted successfully!', 'success');
        loadCoupons();
    }
}

// Utility Functions
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    const main = document.querySelector('.admin-main');
    main.insertBefore(messageDiv, main.firstChild);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

function refreshDashboard() {
    showMessage('Dashboard refreshed!', 'success');
    loadDashboardData();
}

function exportOrders() {
    showMessage('Orders exported successfully!', 'success');
    // Implement export functionality
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        window.location.href = '../index.html';
    }
}

// Close modals when clicking outside
window.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
});

// Auto-refresh dashboard every 30 seconds
setInterval(() => {
    if (currentSection === 'dashboard') {
        updateStatsCards();
        updateCharts();
    }
}, 30000);
