// Product Comparison JavaScript
let comparisonProducts = [];
let allProducts = [];

// Initialize comparison
document.addEventListener('DOMContentLoaded', function() {
    loadAllProducts();
    initializeComparison();
});

// Load all products
function loadAllProducts() {
    allProducts = [
        {
            id: 1,
            name: 'Canon EOS R5',
            brand: 'Canon',
            price: 3899,
            rating: 4.2,
            image: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=300&h=200&fit=crop',
            specs: {
                sensor: 'Full Frame',
                megapixels: '45MP',
                iso: '100-51200',
                video: '8K/30p',
                afPoints: '5940',
                battery: '490 shots',
                weight: '650g',
                stabilization: 'In-body',
                connectivity: 'WiFi + Bluetooth',
                weatherSealing: 'Yes'
            }
        },
        {
            id: 2,
            name: 'Sony A7 IV',
            brand: 'Sony',
            price: 2498,
            rating: 4.8,
            image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300&h=200&fit=crop',
            specs: {
                sensor: 'Full Frame',
                megapixels: '33MP',
                iso: '100-51200',
                video: '4K/60p',
                afPoints: '759',
                battery: '580 shots',
                weight: '659g',
                stabilization: 'In-body',
                connectivity: 'WiFi + Bluetooth',
                weatherSealing: 'Yes'
            }
        },
        {
            id: 3,
            name: 'Nikon Z9',
            brand: 'Nikon',
            price: 5496,
            rating: 4.9,
            image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=300&h=200&fit=crop',
            specs: {
                sensor: 'Full Frame',
                megapixels: '45.7MP',
                iso: '64-25600',
                video: '8K/30p',
                afPoints: '493',
                battery: '740 shots',
                weight: '1340g',
                stabilization: 'In-body',
                connectivity: 'WiFi + Bluetooth',
                weatherSealing: 'Yes'
            }
        },
        {
            id: 4,
            name: 'Fujifilm X-T5',
            brand: 'Fujifilm',
            price: 1699,
            rating: 4.5,
            image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=300&h=200&fit=crop',
            specs: {
                sensor: 'APS-C',
                megapixels: '40MP',
                iso: '125-12800',
                video: '6K/30p',
                afPoints: '425',
                battery: '580 shots',
                weight: '557g',
                stabilization: 'In-body',
                connectivity: 'WiFi + Bluetooth',
                weatherSealing: 'Yes'
            }
        },
        {
            id: 5,
            name: 'Canon EOS R6 Mark II',
            brand: 'Canon',
            price: 2499,
            rating: 4.6,
            image: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=300&h=200&fit=crop',
            specs: {
                sensor: 'Full Frame',
                megapixels: '24MP',
                iso: '100-102400',
                video: '4K/60p',
                afPoints: '6072',
                battery: '450 shots',
                weight: '588g',
                stabilization: 'In-body',
                connectivity: 'WiFi + Bluetooth',
                weatherSealing: 'Yes'
            }
        },
        {
            id: 6,
            name: 'Sony A7R V',
            brand: 'Sony',
            price: 3898,
            rating: 4.7,
            image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300&h=200&fit=crop',
            specs: {
                sensor: 'Full Frame',
                megapixels: '61MP',
                iso: '100-32000',
                video: '8K/24p',
                afPoints: '693',
                battery: '530 shots',
                weight: '723g',
                stabilization: 'In-body',
                connectivity: 'WiFi + Bluetooth',
                weatherSealing: 'Yes'
            }
        }
    ];
}

// Initialize comparison
function initializeComparison() {
    // Search functionality
    document.getElementById('productSearch').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchProducts();
        }
    });
    
    // Load comparison from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const productIds = urlParams.get('products');
    if (productIds) {
        const ids = productIds.split(',').map(id => parseInt(id));
        ids.forEach(id => {
            const product = allProducts.find(p => p.id === id);
            if (product) {
                addToComparison(product);
            }
        });
    }
}

// Search products
function searchProducts() {
    const searchTerm = document.getElementById('productSearch').value.toLowerCase();
    const results = allProducts.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.brand.toLowerCase().includes(searchTerm)
    );
    
    displaySearchResults(results);
}

// Display search results
function displaySearchResults(products) {
    const container = document.getElementById('searchResults');
    
    if (products.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-search"></i>
                <h3>No products found</h3>
                <p>Try a different search term</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = products.map(product => {
        const isAdded = comparisonProducts.find(p => p.id === product.id);
        return `
            <div class="search-result-item ${isAdded ? 'added' : ''}" onclick="addToComparison(${JSON.stringify(product).replace(/"/g, '&quot;')})">
                <img src="${product.image}" alt="${product.name}" class="result-image">
                <h3 class="result-name">${product.name}</h3>
                <p class="result-price">$${product.price.toLocaleString()}</p>
                <p class="result-brand">${product.brand}</p>
                <div class="result-actions">
                    <button class="btn btn-small ${isAdded ? 'btn-secondary' : 'btn-primary'}" onclick="event.stopPropagation(); ${isAdded ? 'removeFromComparison(' + product.id + ')' : 'addToComparison(' + JSON.stringify(product).replace(/"/g, '&quot;') + ')'}">
                        <i class="fas fa-${isAdded ? 'check' : 'plus'}"></i>
                        ${isAdded ? 'Added' : 'Add to Compare'}
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Add product to comparison
function addToComparison(product) {
    if (comparisonProducts.length >= 4) {
        showMessage('Maximum 4 products can be compared at once', 'error');
        return;
    }
    
    if (comparisonProducts.find(p => p.id === product.id)) {
        showMessage('Product already in comparison', 'info');
        return;
    }
    
    comparisonProducts.push(product);
    updateComparison();
    updateSearchResults();
    showMessage(`${product.name} added to comparison`, 'success');
}

// Remove product from comparison
function removeFromComparison(productId) {
    comparisonProducts = comparisonProducts.filter(p => p.id !== productId);
    updateComparison();
    updateSearchResults();
    showMessage('Product removed from comparison', 'success');
}

// Clear all comparisons
function clearComparison() {
    if (comparisonProducts.length === 0) {
        showMessage('No products to clear', 'info');
        return;
    }
    
    if (confirm('Are you sure you want to clear all products from comparison?')) {
        comparisonProducts = [];
        updateComparison();
        updateSearchResults();
        showMessage('Comparison cleared', 'success');
    }
}

// Update comparison display
function updateComparison() {
    const comparisonSection = document.getElementById('comparisonSection');
    const emptyState = document.getElementById('emptyState');
    
    if (comparisonProducts.length === 0) {
        comparisonSection.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    comparisonSection.style.display = 'block';
    emptyState.style.display = 'none';
    
    // Update product cards in header
    for (let i = 1; i <= 4; i++) {
        const product = comparisonProducts[i - 1];
        const cell = document.getElementById(`product${i}Cell`);
        
        if (product) {
            cell.innerHTML = `
                <div class="product-card">
                    <img src="${product.image}" alt="${product.name}" class="product-image">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-brand">${product.brand}</p>
                    <p class="product-price">$${product.price.toLocaleString()}</p>
                    <div class="product-rating">
                        <div class="stars">
                            ${generateStars(product.rating)}
                        </div>
                        <span class="rating-number">${product.rating}</span>
                    </div>
                </div>
            `;
        } else {
            cell.innerHTML = '<div class="product-card"><p>No product</p></div>';
        }
    }
    
    // Update all specification rows
    updateSpecRow('name', 'name');
    updateSpecRow('brand', 'brand');
    updateSpecRow('price', 'price', true);
    updateSpecRow('rating', 'rating', true);
    updateSpecRow('sensor', 'specs.sensor');
    updateSpecRow('megapixels', 'specs.megapixels');
    updateSpecRow('iso', 'specs.iso');
    updateSpecRow('video', 'specs.video');
    updateSpecRow('af', 'specs.afPoints');
    updateSpecRow('battery', 'specs.battery');
    updateSpecRow('weight', 'specs.weight');
    updateSpecRow('is', 'specs.stabilization');
    updateSpecRow('connectivity', 'specs.connectivity');
    updateSpecRow('weather', 'specs.weatherSealing');
    
    // Update action buttons
    updateActionButtons();
}

// Update specification row
function updateSpecRow(specId, specPath, isNumeric = false) {
    const values = comparisonProducts.map(product => {
        const value = getNestedValue(product, specPath);
        return isNumeric ? parseFloat(value) : value;
    });
    
    for (let i = 1; i <= 4; i++) {
        const cell = document.getElementById(`${specId}${i}`);
        if (cell) {
            const product = comparisonProducts[i - 1];
            if (product) {
                const value = getNestedValue(product, specPath);
                let displayValue = value;
                
                if (specPath === 'price') {
                    displayValue = `$${parseFloat(value).toLocaleString()}`;
                } else if (specPath === 'rating') {
                    displayValue = `${value}/5`;
                }
                
                // Highlight best values for numeric specs
                if (isNumeric && values.length > 1) {
                    const maxValue = Math.max(...values.filter(v => !isNaN(v)));
                    const minValue = Math.min(...values.filter(v => !isNaN(v)));
                    
                    if (specPath === 'price') {
                        // Lower price is better
                        if (parseFloat(value) === minValue) {
                            displayValue = `<span class="spec-value best">${displayValue}</span>`;
                        }
                    } else {
                        // Higher value is better for most specs
                        if (parseFloat(value) === maxValue) {
                            displayValue = `<span class="spec-value best">${displayValue}</span>`;
                        }
                    }
                }
                
                cell.innerHTML = displayValue;
            } else {
                cell.innerHTML = '-';
            }
        }
    }
}

// Update action buttons
function updateActionButtons() {
    for (let i = 1; i <= 4; i++) {
        const product = comparisonProducts[i - 1];
        
        // Cart buttons
        const cartCell = document.getElementById(`cart${i}`);
        if (cartCell) {
            if (product) {
                cartCell.innerHTML = `
                    <button class="action-btn primary" onclick="addToCart('${product.name}', ${product.price})">
                        <i class="fas fa-shopping-cart"></i>
                        Add to Cart
                    </button>
                `;
            } else {
                cartCell.innerHTML = '-';
            }
        }
        
        // Wishlist buttons
        const wishlistCell = document.getElementById(`wishlist${i}`);
        if (wishlistCell) {
            if (product) {
                wishlistCell.innerHTML = `
                    <button class="action-btn secondary" onclick="addToWishlist(${product.id}, '${product.name}', ${product.price}, '${product.image}')">
                        <i class="fas fa-heart"></i>
                        Wishlist
                    </button>
                `;
            } else {
                wishlistCell.innerHTML = '-';
            }
        }
        
        // Remove buttons
        const removeCell = document.getElementById(`remove${i}`);
        if (removeCell) {
            if (product) {
                removeCell.innerHTML = `
                    <button class="action-btn danger" onclick="removeFromComparison(${product.id})">
                        <i class="fas fa-times"></i>
                        Remove
                    </button>
                `;
            } else {
                removeCell.innerHTML = '-';
            }
        }
    }
}

// Get nested object value
function getNestedValue(obj, path) {
    return path.split('.').reduce((o, p) => o && o[p], obj);
}

// Generate stars for rating
function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    
    if (hasHalfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    
    return stars;
}

// Update search results
function updateSearchResults() {
    const searchTerm = document.getElementById('productSearch').value;
    if (searchTerm) {
        searchProducts();
    }
}

// Add to cart
function addToCart(productName, price) {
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

// Add to wishlist
function addToWishlist(id, name, price, image) {
    const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    
    if (wishlist.find(w => w.id === id)) {
        showMessage('Item already in wishlist!', 'info');
        return;
    }
    
    wishlist.push({
        id: id,
        name: name,
        price: price,
        image: image,
        addedDate: new Date().toISOString()
    });
    
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    showMessage('Added to wishlist!', 'success');
}

// Scroll to search
function scrollToSearch() {
    document.querySelector('.add-products-section').scrollIntoView({
        behavior: 'smooth'
    });
}

// Show message
function showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    const main = document.querySelector('.comparison-main');
    main.insertBefore(messageDiv, main.firstChild);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

// Initialize with sample data
setTimeout(() => {
    if (comparisonProducts.length === 0) {
        // Show some sample products in search results
        displaySearchResults(allProducts.slice(0, 4));
    }
}, 1000);
