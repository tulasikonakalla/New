// Global variables
let cartItems = [];
let currentUser = null;
let otpSent = false;
const API_BASE_URL = 'api.php';

// AI Features
let searchTimeout = null;
let chatbotSessionId = null;
let isRecording = false;
let mediaRecorder = null;

// Animation and 3D Features
let currentTheme = 'light';
let productViewer = null;
let isAutoRotating = false;
let currentProduct = null;

// E-commerce Features
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    loadCartFromStorage();
    updateCartDisplay();
    initializePWA();
    initializeMultilingual();
    initializeLazyLoading();
    initializePushNotifications();
    initializeReviews();
    initializeAdvancedDesign();
    initializeEventListeners();
    initializeAIFeatures();
    initializeAnimations();
    initializeThemeToggle();
    initializeScrollAnimations();
    initializeProductViewer();
    loadPersonalizedRecommendations();
});

// Event Listeners
function initializeEventListeners() {
    // Search functionality
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');
    
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
    
    // Newsletter subscription
    const subscribeBtn = document.querySelector('.subscribe-btn');
    subscribeBtn.addEventListener('click', handleNewsletterSubscription);
    
    // Login form submission
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', handleLogin);
}

// Cart functionality
function addToCart(productName, price) {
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
    
    updateCartDisplay();
    saveCartToStorage();
    showNotification(`${productName} added to cart!`);
}

function updateCartDisplay() {
    const cartCount = document.querySelector('.cart-count');
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

function toggleCart() {
    const cartModal = document.getElementById('cartModal');
    if (cartModal.style.display === 'block') {
        cartModal.style.display = 'none';
    } else {
        cartModal.style.display = 'block';
        loadCartItems();
    }
}

// Load cart items
function loadCartItems() {
    const cartBody = document.getElementById('cartBody');
    const cartTotal = document.getElementById('cartTotal');
    
    if (cartItems.length === 0) {
        cartBody.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <h3>Your cart is empty</h3>
                <p>Add some products to get started!</p>
            </div>
        `;
        cartTotal.textContent = '0.00';
        return;
    }
    
    cartBody.innerHTML = cartItems.map((item, index) => `
        <div class="cart-item">
            <img src="${item.image || 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=100&h=100&fit=crop'}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">$${item.price.toLocaleString()}</div>
            </div>
            <div class="cart-item-quantity">
                <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">-</button>
                <input type="number" class="quantity-input" value="${item.quantity}" min="1" onchange="updateQuantity(${index}, 0, this.value)">
                <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">+</button>
            </div>
            <button class="remove-item" onclick="removeFromCart(${index})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
    
    // Update total
    const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = total.toFixed(2);
}

// Update quantity
function updateQuantity(index, change, newValue = null) {
    if (newValue !== null) {
        cartItems[index].quantity = parseInt(newValue) || 1;
    } else {
        cartItems[index].quantity = Math.max(1, cartItems[index].quantity + change);
    }
    
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    loadCartItems();
    updateCartDisplay();
}

// Remove from cart
function removeFromCart(index) {
    cartItems.splice(index, 1);
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    loadCartItems();
    updateCartDisplay();
    showNotification('Item removed from cart', 'success');
}

// Proceed to checkout
function proceedToCheckout() {
    if (cartItems.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    window.location.href = 'checkout.html';
}

// Profile functionality
function openProfile() {
    const modal = document.getElementById('profileModal');
    modal.style.display = 'block';
    
    if (currentUser) {
        document.getElementById('userName').textContent = currentUser.name;
        document.getElementById('userEmail').textContent = currentUser.email;
    }
}

function closeProfile() {
    const modal = document.getElementById('profileModal');
    modal.style.display = 'none';
}

function openLogin() {
    closeProfile();
    const modal = document.getElementById('loginModal');
    modal.style.display = 'block';
}

function closeLogin() {
    const modal = document.getElementById('loginModal');
    modal.style.display = 'none';
    resetLoginForm();
}

function resetLoginForm() {
    otpSent = false;
    document.getElementById('otpGroup').style.display = 'none';
    document.getElementById('loginBtn').style.display = 'none';
    document.getElementById('email').value = '';
    document.getElementById('otp').value = '';
}

// OTP functionality
async function sendOTP() {
    const email = document.getElementById('email').value;
    
    if (!email || !isValidEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}?action=generate_otp`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: email })
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Show OTP input
            document.getElementById('otpGroup').style.display = 'block';
            document.getElementById('loginBtn').style.display = 'block';
            otpSent = true;
            
            showNotification(`OTP sent to ${email}. Demo OTP: ${result.otp}`);
        } else {
            showNotification(result.message, 'error');
        }
    } catch (error) {
        console.error('Error sending OTP:', error);
        showNotification('Failed to send OTP. Please try again.', 'error');
    }
}

async function handleLogin(e) {
    e.preventDefault();
    
    if (!otpSent) {
        await sendOTP();
        return;
    }
    
    const email = document.getElementById('email').value;
    const otp = document.getElementById('otp').value;
    
    if (!otp || otp.length !== 6) {
        showNotification('Please enter a valid 6-digit OTP', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}?action=verify_otp`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: email, otp: otp })
        });
        
        const result = await response.json();
        
        if (result.success) {
            currentUser = {
                id: result.user_id,
                email: email,
                name: email.split('@')[0],
                sessionToken: result.session_token,
                loginTime: new Date()
            };
            
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            closeLogin();
            showNotification('Login successful! Welcome back!');
            
            // Update profile display
            setTimeout(() => {
                openProfile();
            }, 1000);
        } else {
            showNotification(result.message, 'error');
        }
    } catch (error) {
        console.error('Error verifying OTP:', error);
        showNotification('Failed to verify OTP. Please try again.', 'error');
    }
}

// Search functionality
function performSearch() {
    const searchTerm = document.querySelector('.search-input').value.trim();
    
    if (searchTerm) {
        showNotification(`Searching for: ${searchTerm}`);
        // In a real application, this would filter products or make an API call
        console.log('Search term:', searchTerm);
    }
}

// Newsletter subscription
async function handleNewsletterSubscription() {
    const emailInput = document.querySelector('.email-input');
    const email = emailInput.value.trim();
    
    if (!email || !isValidEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}?action=subscribe_newsletter`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: email })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification(result.message);
            emailInput.value = '';
        } else {
            showNotification(result.message, 'error');
        }
    } catch (error) {
        console.error('Error subscribing to newsletter:', error);
        showNotification('Failed to subscribe. Please try again.', 'error');
    }
}

// Carousel functionality
function moveCarousel(direction) {
    const productGrid = document.querySelector('.product-grid');
    const scrollAmount = 300;
    
    if (direction === -1) {
        productGrid.scrollLeft -= scrollAmount;
    } else {
        productGrid.scrollLeft += scrollAmount;
    }
}

// Utility functions
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? '#ff4757' : '#2ed573'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 3000;
        font-weight: 500;
        max-width: 300px;
        animation: slideIn 0.3s ease;
    `;
    
    // Add animation keyframes
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Local storage functions
function saveCartToStorage() {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
}

function loadCartFromStorage() {
    const savedCart = localStorage.getItem('cartItems');
    if (savedCart) {
        cartItems = JSON.parse(savedCart);
    }
    
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
}

// Close modals when clicking outside
window.addEventListener('click', function(event) {
    const loginModal = document.getElementById('loginModal');
    const profileModal = document.getElementById('profileModal');
    
    if (event.target === loginModal) {
        closeLogin();
    }
    if (event.target === profileModal) {
        closeProfile();
    }
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add loading animation for images
document.querySelectorAll('img').forEach(img => {
    img.addEventListener('load', function() {
        this.style.opacity = '1';
    });
    
    img.style.opacity = '0';
    img.style.transition = 'opacity 0.3s ease';
});

// Initialize page animations
function initializeAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.product-card, .feature-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// ==================== ANIMATION & UI/UX FEATURES ====================

// Initialize GSAP Animations
function initializeAnimations() {
    // Register ScrollTrigger plugin
    gsap.registerPlugin(ScrollTrigger, TextPlugin);
    
    // Hero section animations
    animateHeroSection();
    
    // Page load animations
    animatePageLoad();
    
    // Product card hover animations
    initializeProductCardAnimations();
}

// Animate hero section
function animateHeroSection() {
    const tl = gsap.timeline();
    
    // Animate floating elements
    gsap.fromTo('.floating-element', 
        { opacity: 0, scale: 0, rotation: 0 },
        { 
            opacity: 0.1, 
            scale: 1, 
            rotation: 360,
            duration: 2,
            stagger: 0.3,
            ease: "back.out(1.7)"
        }
    );
    
    // Animate lens flares
    gsap.fromTo('.lens-flare',
        { opacity: 0, scale: 0 },
        {
            opacity: 0.3,
            scale: 1,
            duration: 1.5,
            stagger: 0.5,
            ease: "power2.out"
        }
    );
    
    // Animate hero content
    tl.from('#heroTitle', {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
    })
    .from('#heroSubtitle', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out"
    }, "-=0.5")
    .from('#ctaBtn', {
        y: 30,
        opacity: 0,
        scale: 0.8,
        duration: 0.8,
        ease: "back.out(1.7)"
    }, "-=0.3")
    .from('#heroImg', {
        x: 100,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out"
    }, "-=0.8");
}

// Animate page load
function animatePageLoad() {
    // Animate header
    gsap.from('.header', {
        y: -100,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out"
    });
    
    // Animate features section
    gsap.from('.feature-item', {
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: "power2.out",
        scrollTrigger: {
            trigger: '.features',
            start: "top 80%",
            end: "bottom 20%",
            toggleActions: "play none none reverse"
        }
    });
    
    // Animate product cards
    gsap.from('.product-card', {
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "power2.out",
        scrollTrigger: {
            trigger: '.products',
            start: "top 80%",
            end: "bottom 20%",
            toggleActions: "play none none reverse"
        }
    });
}

// Initialize product card animations
function initializeProductCardAnimations() {
    document.querySelectorAll('.product-card').forEach(card => {
        // Add 3D viewer button
        const viewerBtn = document.createElement('button');
        viewerBtn.className = 'viewer-btn';
        viewerBtn.innerHTML = '<i class="fas fa-cube"></i>';
        viewerBtn.title = '3D View';
        viewerBtn.onclick = (e) => {
            e.stopPropagation();
            openProductViewer(card.dataset.productId);
        };
        
        const productImage = card.querySelector('.product-image');
        productImage.style.position = 'relative';
        productImage.appendChild(viewerBtn);
        
        // Enhanced hover effects
        card.addEventListener('mouseenter', () => {
            gsap.to(card, {
                scale: 1.05,
                rotationY: 5,
                duration: 0.3,
                ease: "power2.out"
            });
            
            gsap.to(card.querySelector('.product-image img'), {
                scale: 1.1,
                duration: 0.3,
                ease: "power2.out"
            });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                scale: 1,
                rotationY: 0,
                duration: 0.3,
                ease: "power2.out"
            });
            
            gsap.to(card.querySelector('.product-image img'), {
                scale: 1,
                duration: 0.3,
                ease: "power2.out"
            });
        });
    });
}

// Initialize theme toggle
function initializeThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    if (!themeToggle) return;
    
    // Load saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
    
    themeToggle.addEventListener('click', toggleTheme);
}

// Toggle theme
function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(currentTheme);
    localStorage.setItem('theme', currentTheme);
}

// Set theme
function setTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        const icon = themeToggle.querySelector('i');
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        themeToggle.classList.toggle('active', theme === 'dark');
    }
    
    // Animate theme transition
    gsap.to('body', {
        duration: 0.3,
        ease: "power2.out"
    });
}

// Initialize scroll animations
function initializeScrollAnimations() {
    // Add animation classes to elements
    document.querySelectorAll('.feature-item').forEach((item, index) => {
        item.classList.add('fade-in', `stagger-${index + 1}`);
    });
    
    document.querySelectorAll('.product-card').forEach((card, index) => {
        card.classList.add('scale-in', `stagger-${index + 1}`);
    });
    
    // Intersection Observer for scroll animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right, .scale-in').forEach(el => {
        observer.observe(el);
    });
}

// ==================== 3D PRODUCT VIEWER ====================

// Initialize 3D product viewer
function initializeProductViewer() {
    // Set up Three.js scene
    const canvas = document.getElementById('productCanvas');
    if (!canvas) return;
    
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setClearColor(0xf0f0f0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
    
    // Create a simple camera model for demo
    createCameraModel(scene);
    
    camera.position.z = 5;
    
    // Controls
    let mouseX = 0, mouseY = 0;
    let isMouseDown = false;
    
    canvas.addEventListener('mousedown', (e) => {
        isMouseDown = true;
        mouseX = e.clientX;
        mouseY = e.clientY;
    });
    
    canvas.addEventListener('mouseup', () => {
        isMouseDown = false;
    });
    
    canvas.addEventListener('mousemove', (e) => {
        if (!isMouseDown) return;
        
        const deltaX = e.clientX - mouseX;
        const deltaY = e.clientY - mouseY;
        
        scene.rotation.y += deltaX * 0.01;
        scene.rotation.x += deltaY * 0.01;
        
        mouseX = e.clientX;
        mouseY = e.clientY;
    });
    
    // Auto rotate
    const rotateBtn = document.getElementById('rotateBtn');
    if (rotateBtn) {
        rotateBtn.addEventListener('click', () => {
            isAutoRotating = !isAutoRotating;
            rotateBtn.classList.toggle('active', isAutoRotating);
        });
    }
    
    // Reset view
    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            gsap.to(scene.rotation, {
                x: 0,
                y: 0,
                z: 0,
                duration: 1,
                ease: "power2.out"
            });
        });
    }
    
    // Animation loop
    function animate() {
        requestAnimationFrame(animate);
        
        if (isAutoRotating) {
            scene.rotation.y += 0.01;
        }
        
        renderer.render(scene, camera);
    }
    
    animate();
    
    // Store references
    productViewer = { scene, camera, renderer };
}

// Create a simple camera model
function createCameraModel(scene) {
    const group = new THREE.Group();
    
    // Camera body
    const bodyGeometry = new THREE.BoxGeometry(2, 1.5, 3);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.set(0, 0, 0);
    group.add(body);
    
    // Lens
    const lensGeometry = new THREE.CylinderGeometry(0.8, 0.8, 0.3, 16);
    const lensMaterial = new THREE.MeshLambertMaterial({ color: 0x666666 });
    const lens = new THREE.Mesh(lensGeometry, lensMaterial);
    lens.position.set(0, 0, 1.8);
    lens.rotation.x = Math.PI / 2;
    group.add(lens);
    
    // Viewfinder
    const viewfinderGeometry = new THREE.BoxGeometry(0.5, 0.3, 0.2);
    const viewfinderMaterial = new THREE.MeshLambertMaterial({ color: 0x222222 });
    const viewfinder = new THREE.Mesh(viewfinderGeometry, viewfinderMaterial);
    viewfinder.position.set(0, 0.8, 1.5);
    group.add(viewfinder);
    
    // Flash
    const flashGeometry = new THREE.BoxGeometry(0.3, 0.2, 0.1);
    const flashMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const flash = new THREE.Mesh(flashGeometry, flashMaterial);
    flash.position.set(0.5, 0.6, 1.5);
    group.add(flash);
    
    scene.add(group);
}

// Open product viewer
function openProductViewer(productId) {
    const modal = document.getElementById('productViewerModal');
    if (!modal) return;
    
    currentProduct = getProductById(productId);
    if (!currentProduct) return;
    
    // Update modal content
    document.getElementById('viewerProductName').textContent = `${currentProduct.name} - 3D View`;
    document.getElementById('viewerProductTitle').textContent = currentProduct.name;
    document.getElementById('viewerProductDescription').textContent = currentProduct.description || 'Professional camera with advanced features';
    
    // Update specifications
    const specsContainer = document.getElementById('viewerProductSpecs');
    specsContainer.innerHTML = `
        <div class="spec-item">
            <span class="spec-label">Brand</span>
            <span class="spec-value">${currentProduct.brand}</span>
        </div>
        <div class="spec-item">
            <span class="spec-label">Price</span>
            <span class="spec-value">$${currentProduct.price}</span>
        </div>
        <div class="spec-item">
            <span class="spec-label">Rating</span>
            <span class="spec-value">${currentProduct.rating}/5</span>
        </div>
        <div class="spec-item">
            <span class="spec-label">Type</span>
            <span class="spec-value">${currentProduct.camera_type || 'Mirrorless'}</span>
        </div>
    `;
    
    // Show modal with animation
    modal.style.display = 'block';
    gsap.fromTo('.viewer-content', 
        { scale: 0.8, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(1.7)" }
    );
    
    // Hide loading
    const loading = document.getElementById('viewerLoading');
    if (loading) {
        gsap.to(loading, { opacity: 0, duration: 0.5 });
    }
}

// Close product viewer
function closeProductViewer() {
    const modal = document.getElementById('productViewerModal');
    if (!modal) return;
    
    gsap.to('.viewer-content', {
        scale: 0.8,
        opacity: 0,
        duration: 0.3,
        ease: "back.in(1.7)",
        onComplete: () => {
            modal.style.display = 'none';
        }
    });
}

// Get product by ID (mock data)
function getProductById(id) {
    const products = [
        {
            id: 1,
            name: 'Canon EOS R5',
            brand: 'Canon',
            price: '3,899.00',
            rating: 4.2,
            camera_type: 'Mirrorless',
            description: 'Professional mirrorless camera with 45MP sensor and 8K video recording'
        },
        {
            id: 2,
            name: 'Sony A7 IV',
            brand: 'Sony',
            price: '2,498.00',
            rating: 4.8,
            camera_type: 'Mirrorless',
            description: 'Advanced mirrorless camera with 33MP sensor and excellent autofocus'
        },
        {
            id: 3,
            name: 'Nikon Z9',
            brand: 'Nikon',
            price: '5,496.00',
            rating: 4.9,
            camera_type: 'Mirrorless',
            description: 'Professional mirrorless camera with 45.7MP sensor and advanced video capabilities'
        },
        {
            id: 4,
            name: 'Fujifilm X-T5',
            brand: 'Fujifilm',
            price: '1,699.00',
            rating: 4.5,
            camera_type: 'Mirrorless',
            description: 'Retro-styled mirrorless camera with 40MP sensor and film simulation modes'
        }
    ];
    
    return products.find(p => p.id == id);
}

// Add to cart from viewer
function addToCartFromViewer() {
    if (currentProduct) {
        addToCart(currentProduct.name, parseFloat(currentProduct.price.replace(',', '')));
        closeProductViewer();
    }
}

// ==================== AI FEATURES ====================

// Initialize AI Features
function initializeAIFeatures() {
    initializeSmartSearch();
    initializeVoiceSearch();
    initializeChatbot();
    initializeInteractionTracking();
}

// Smart Search Implementation
function initializeSmartSearch() {
    const searchInput = document.getElementById('smartSearchInput');
    const searchBtn = document.getElementById('searchBtn');
    const suggestionsContainer = document.getElementById('searchSuggestions');
    
    if (!searchInput) return;
    
    // Real-time search suggestions
    searchInput.addEventListener('input', function() {
        const query = this.value.trim();
        
        if (searchTimeout) {
            clearTimeout(searchTimeout);
        }
        
        if (query.length >= 2) {
            searchTimeout = setTimeout(() => {
                getSearchSuggestions(query);
            }, 300);
        } else {
            hideSuggestions();
        }
    });
    
    // Search on enter
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSmartSearch();
        }
    });
    
    // Search button click
    searchBtn.addEventListener('click', performSmartSearch);
    
    // Hide suggestions when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.smart-search-wrapper')) {
            hideSuggestions();
        }
    });
}

// Get search suggestions
async function getSearchSuggestions(query) {
    try {
        const userId = currentUser ? currentUser.id : null;
        const response = await fetch(`${API_BASE_URL}?action=smart_search&q=${encodeURIComponent(query)}&user_id=${userId || ''}`);
        const result = await response.json();
        
        if (result.success) {
            displaySearchSuggestions(result.suggestions);
        }
    } catch (error) {
        console.error('Error getting search suggestions:', error);
    }
}

// Display search suggestions
function displaySearchSuggestions(suggestions) {
    const container = document.getElementById('searchSuggestions');
    if (!container) return;
    
    if (suggestions.length === 0) {
        hideSuggestions();
        return;
    }
    
    container.innerHTML = suggestions.map(suggestion => `
        <div class="suggestion-item" onclick="selectSuggestion('${suggestion.suggestion}')">
            ${suggestion.image_url ? `<img src="${suggestion.image_url}" alt="${suggestion.suggestion}" class="suggestion-image">` : ''}
            <div class="suggestion-content">
                <div class="suggestion-title">${suggestion.suggestion}</div>
                <div class="suggestion-type">${suggestion.type}</div>
            </div>
            ${suggestion.price ? `<div class="suggestion-price">$${suggestion.price}</div>` : ''}
        </div>
    `).join('');
    
    container.style.display = 'block';
}

// Select suggestion
function selectSuggestion(suggestion) {
    const searchInput = document.getElementById('smartSearchInput');
    searchInput.value = suggestion;
    hideSuggestions();
    performSmartSearch();
}

// Hide suggestions
function hideSuggestions() {
    const container = document.getElementById('searchSuggestions');
    if (container) {
        container.style.display = 'none';
    }
}

// Perform smart search
async function performSmartSearch() {
    const searchInput = document.getElementById('smartSearchInput');
    const query = searchInput.value.trim();
    
    if (!query) return;
    
    hideSuggestions();
    
    try {
        const userId = currentUser ? currentUser.id : null;
        const response = await fetch(`${API_BASE_URL}?action=smart_search&q=${encodeURIComponent(query)}&user_id=${userId || ''}`);
        const result = await response.json();
        
        if (result.success) {
            displaySearchResults(result.results);
            showNotification(`Found ${result.total_results} results for "${query}"`);
        } else {
            showNotification('Search failed. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Error performing search:', error);
        showNotification('Search failed. Please try again.', 'error');
    }
}

// Display search results
function displaySearchResults(results) {
    // This would typically navigate to a search results page
    // For now, we'll just show a notification
    console.log('Search results:', results);
}

// Voice Search Implementation
function initializeVoiceSearch() {
    const voiceBtn = document.getElementById('voiceSearchBtn');
    if (!voiceBtn) return;
    
    voiceBtn.addEventListener('click', toggleVoiceRecording);
    
    // Check for browser support
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        voiceBtn.style.display = 'none';
    }
}

// Toggle voice recording
async function toggleVoiceRecording() {
    if (isRecording) {
        stopVoiceRecording();
    } else {
        await startVoiceRecording();
    }
}

// Start voice recording
async function startVoiceRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);
        const audioChunks = [];
        
        mediaRecorder.ondataavailable = event => {
            audioChunks.push(event.data);
        };
        
        mediaRecorder.onstop = () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
            processVoiceSearch(audioBlob);
        };
        
        mediaRecorder.start();
        isRecording = true;
        
        const voiceBtn = document.getElementById('voiceSearchBtn');
        voiceBtn.classList.add('recording');
        voiceBtn.innerHTML = '<i class="fas fa-stop"></i>';
        
        showNotification('Listening... Speak now!');
        
    } catch (error) {
        console.error('Error accessing microphone:', error);
        showNotification('Microphone access denied. Please allow microphone access.', 'error');
    }
}

// Stop voice recording
function stopVoiceRecording() {
    if (mediaRecorder && isRecording) {
        mediaRecorder.stop();
        isRecording = false;
        
        const voiceBtn = document.getElementById('voiceSearchBtn');
        voiceBtn.classList.remove('recording');
        voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
        
        // Stop all audio tracks
        mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
}

// Process voice search
async function processVoiceSearch(audioBlob) {
    try {
        // Convert audio to base64 for demo
        const reader = new FileReader();
        reader.onload = async function() {
            const audioData = reader.result.split(',')[1]; // Remove data:audio/wav;base64, prefix
            
            const userId = currentUser ? currentUser.id : null;
            const response = await fetch(`${API_BASE_URL}?action=voice_search`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    audio_data: audioData,
                    user_id: userId
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                const searchInput = document.getElementById('smartSearchInput');
                searchInput.value = result.transcribed_text;
                showNotification(`Voice search: "${result.transcribed_text}"`);
                performSmartSearch();
            } else {
                showNotification('Voice search failed. Please try again.', 'error');
            }
        };
        reader.readAsDataURL(audioBlob);
        
    } catch (error) {
        console.error('Error processing voice search:', error);
        showNotification('Voice search failed. Please try again.', 'error');
    }
}

// AI Chatbot Implementation
function initializeChatbot() {
    const chatbotToggle = document.getElementById('chatbotToggle');
    const chatbotToggleBtn = document.getElementById('chatbotToggleBtn');
    const chatbotInput = document.getElementById('chatbotInput');
    const chatbotSendBtn = document.getElementById('chatbotSendBtn');
    
    if (!chatbotToggle || !chatbotToggleBtn) return;
    
    // Toggle chatbot visibility
    chatbotToggleBtn.addEventListener('click', () => {
        const chatbot = document.getElementById('chatbot');
        chatbot.classList.toggle('active');
        chatbotToggleBtn.style.display = chatbot.classList.contains('active') ? 'none' : 'block';
    });
    
    chatbotToggle.addEventListener('click', () => {
        const chatbot = document.getElementById('chatbot');
        chatbot.classList.remove('active');
        chatbotToggleBtn.style.display = 'block';
    });
    
    // Send message on enter
    if (chatbotInput) {
        chatbotInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendChatbotMessage(this.value);
                this.value = '';
            }
        });
    }
    
    // Send message on button click
    if (chatbotSendBtn) {
        chatbotSendBtn.addEventListener('click', () => {
            if (chatbotInput) {
                sendChatbotMessage(chatbotInput.value);
                chatbotInput.value = '';
            }
        });
    }
}

// Send chatbot message
async function sendChatbotMessage(message) {
    if (!message.trim()) return;
    
    // Add user message to chat
    addChatbotMessage(message, 'user');
    
    try {
        const userId = currentUser ? currentUser.id : null;
        const response = await fetch(`${API_BASE_URL}?action=chatbot_message`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                user_id: userId,
                session_id: chatbotSessionId
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            chatbotSessionId = result.session_id;
            addChatbotMessage(result.response, 'bot', result.suggestions);
        } else {
            addChatbotMessage('Sorry, I encountered an error. Please try again.', 'bot');
        }
    } catch (error) {
        console.error('Error sending chatbot message:', error);
        addChatbotMessage('Sorry, I encountered an error. Please try again.', 'bot');
    }
}

// Add message to chatbot
function addChatbotMessage(message, sender, suggestions = []) {
    const messagesContainer = document.getElementById('chatbotMessages');
    if (!messagesContainer) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `${sender}-message`;
    
    const avatarIcon = sender === 'user' ? 'fas fa-user' : 'fas fa-robot';
    
    let suggestionsHtml = '';
    if (suggestions && suggestions.length > 0) {
        suggestionsHtml = `
            <div class="message-suggestions">
                ${suggestions.map(suggestion => 
                    `<button class="suggestion-btn" onclick="sendChatbotMessage('${suggestion}')">${suggestion}</button>`
                ).join('')}
            </div>
        `;
    }
    
    messageDiv.innerHTML = `
        <div class="message-avatar">
            <i class="${avatarIcon}"></i>
        </div>
        <div class="message-content">
            <p>${message}</p>
            ${suggestionsHtml}
        </div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Interaction Tracking
function initializeInteractionTracking() {
    // Track product views
    document.addEventListener('click', function(e) {
        const productCard = e.target.closest('.product-card');
        if (productCard && currentUser) {
            const productId = productCard.dataset.productId;
            if (productId) {
                trackInteraction(productId, 'view');
            }
        }
    });
    
    // Track add to cart interactions
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('add-to-cart') && currentUser) {
            const productCard = e.target.closest('.product-card');
            if (productCard) {
                const productId = productCard.dataset.productId;
                if (productId) {
                    trackInteraction(productId, 'add_to_cart');
                }
            }
        }
    });
}

// Track user interaction
async function trackInteraction(productId, interactionType, interactionData = null) {
    if (!currentUser) return;
    
    try {
        await fetch(`${API_BASE_URL}?action=track_interaction`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user_id: currentUser.id,
                product_id: productId,
                interaction_type: interactionType,
                interaction_data: interactionData
            })
        });
    } catch (error) {
        console.error('Error tracking interaction:', error);
    }
}

// Load personalized recommendations
async function loadPersonalizedRecommendations() {
    if (!currentUser) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}?action=get_recommendations&user_id=${currentUser.id}`);
        const result = await response.json();
        
        if (result.success && result.products) {
            updateProductDisplayWithRecommendations(result.products);
        }
    } catch (error) {
        console.error('Error loading recommendations:', error);
    }
}

// Update product display with AI recommendations
function updateProductDisplayWithRecommendations(products) {
    const productGrid = document.querySelector('.product-grid');
    if (!productGrid) return;
    
    // Add recommendation badges and reasons to products
    productGrid.querySelectorAll('.product-card').forEach((card, index) => {
        const product = products[index];
        if (product && product.recommendation_score) {
            // Add recommendation badge
            const badge = document.createElement('div');
            badge.className = 'recommendation-badge';
            badge.textContent = 'AI Recommended';
            card.style.position = 'relative';
            card.appendChild(badge);
            
            // Add recommendation reason
            if (product.recommendation_reason) {
                const reason = document.createElement('div');
                reason.className = 'recommendation-reason';
                reason.textContent = product.recommendation_reason;
                card.appendChild(reason);
            }
            
            // Add data attributes for tracking
            card.dataset.productId = product.id;
            card.dataset.recommendationScore = product.recommendation_score;
            card.dataset.recommendationType = product.recommendation_type;
        }
    });
}

// ==================== ADVANCED FUNCTIONALITY ====================

// PWA Initialization
function initializePWA() {
    // Register service worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('SW registered: ', registration);
                })
                .catch(registrationError => {
                    console.log('SW registration failed: ', registrationError);
                });
        });
    }

    // Handle install prompt
    let deferredPrompt;
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        showInstallButton();
    });

    // Handle app installed
    window.addEventListener('appinstalled', () => {
        console.log('PWA was installed');
        hideInstallButton();
    });
}

// Show install button
function showInstallButton() {
    const installBtn = document.createElement('button');
    installBtn.id = 'installBtn';
    installBtn.className = 'install-btn';
    installBtn.innerHTML = '<i class="fas fa-download"></i> Install App';
    installBtn.onclick = installApp;
    document.querySelector('.header .container').appendChild(installBtn);
}

// Install app
async function installApp() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log(`User response to the install prompt: ${outcome}`);
        deferredPrompt = null;
        hideInstallButton();
    }
}

// Hide install button
function hideInstallButton() {
    const installBtn = document.getElementById('installBtn');
    if (installBtn) {
        installBtn.remove();
    }
}

// Multilingual Support
let currentLanguage = localStorage.getItem('language') || 'en';
const translations = {
    en: {
        'nav.home': 'Home',
        'nav.products': 'Products',
        'nav.about': 'About',
        'nav.contact': 'Contact',
        'hero.title': 'Capture Your World',
        'hero.subtitle': 'Upgrade Your Camera Today!',
        'cart.title': 'Shopping Cart',
        'cart.empty': 'Your cart is empty',
        'cart.total': 'Total',
        'btn.addToCart': 'Add to Cart',
        'btn.buyNow': 'Buy Now',
        'btn.viewDetails': 'View Details'
    },
    es: {
        'nav.home': 'Inicio',
        'nav.products': 'Productos',
        'nav.about': 'Acerca de',
        'nav.contact': 'Contacto',
        'hero.title': 'Captura Tu Mundo',
        'hero.subtitle': '¡Actualiza Tu Cámara Hoy!',
        'cart.title': 'Carrito de Compras',
        'cart.empty': 'Tu carrito está vacío',
        'cart.total': 'Total',
        'btn.addToCart': 'Agregar al Carrito',
        'btn.buyNow': 'Comprar Ahora',
        'btn.viewDetails': 'Ver Detalles'
    },
    fr: {
        'nav.home': 'Accueil',
        'nav.products': 'Produits',
        'nav.about': 'À propos',
        'nav.contact': 'Contact',
        'hero.title': 'Capturez Votre Monde',
        'hero.subtitle': 'Améliorez Votre Appareil Photo Aujourd\'hui!',
        'cart.title': 'Panier d\'Achat',
        'cart.empty': 'Votre panier est vide',
        'cart.total': 'Total',
        'btn.addToCart': 'Ajouter au Panier',
        'btn.buyNow': 'Acheter Maintenant',
        'btn.viewDetails': 'Voir les Détails'
    }
};

function initializeMultilingual() {
    // Create language selector
    const languageSelector = document.createElement('div');
    languageSelector.className = 'language-selector';
    languageSelector.innerHTML = `
        <select id="languageSelect" onchange="changeLanguage(this.value)">
            <option value="en">English</option>
            <option value="es">Español</option>
            <option value="fr">Français</option>
        </select>
    `;
    document.querySelector('.header .container').appendChild(languageSelector);
    
    // Set current language
    document.getElementById('languageSelect').value = currentLanguage;
    
    // Apply translations
    applyTranslations();
}

function changeLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('language', lang);
    applyTranslations();
    
    // Trigger auto-translation for dynamic content
    if (window.google && window.google.translate) {
        autoTranslateContent(lang);
    }
}

function applyTranslations() {
    const elements = document.querySelectorAll('[data-translate]');
    elements.forEach(element => {
        const key = element.dataset.translate;
        if (translations[currentLanguage] && translations[currentLanguage][key]) {
            element.textContent = translations[currentLanguage][key];
        }
    });
}

function autoTranslateContent(targetLang) {
    // Google Translate API integration
    if (window.google && window.google.translate) {
        const elements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, div');
        elements.forEach(element => {
            if (!element.dataset.translate && element.textContent.trim()) {
                element.setAttribute('data-translate', 'true');
            }
        });
    }
}

// Lazy Loading
function initializeLazyLoading() {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                observer.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// Push Notifications
function initializePushNotifications() {
    if ('Notification' in window && 'serviceWorker' in navigator) {
        if (Notification.permission === 'default') {
            showNotificationPermission();
        }
    }
}

function showNotificationPermission() {
    const permissionBanner = document.createElement('div');
    permissionBanner.className = 'notification-permission-banner';
    permissionBanner.innerHTML = `
        <div class="permission-content">
            <i class="fas fa-bell"></i>
            <span>Get notified about new products and deals!</span>
            <button onclick="requestNotificationPermission()">Enable</button>
            <button onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    document.body.appendChild(permissionBanner);
}

async function requestNotificationPermission() {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
        console.log('Notification permission granted');
        document.querySelector('.notification-permission-banner')?.remove();
        subscribeToNotifications();
    }
}

async function subscribeToNotifications() {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: 'YOUR_VAPID_PUBLIC_KEY'
    });
    
    // Send subscription to server
    await fetch('/api.php?action=subscribe_notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription })
    });
}

// Reviews and Ratings System
function initializeReviews() {
    // Add review functionality to product cards
    document.querySelectorAll('.product-card').forEach(card => {
        const productId = card.dataset.productId;
        if (productId) {
            addReviewSection(card, productId);
        }
    });
}

function addReviewSection(card, productId) {
    const reviewSection = document.createElement('div');
    reviewSection.className = 'review-section';
    reviewSection.innerHTML = `
        <div class="product-rating">
            <div class="stars" data-product-id="${productId}">
                ${generateStars(4.5)}
            </div>
            <span class="rating-count">(24 reviews)</span>
        </div>
        <button class="btn btn-small btn-secondary" onclick="openReviewModal(${productId})">
            <i class="fas fa-star"></i> Write Review
        </button>
    `;
    card.appendChild(reviewSection);
}

function openReviewModal(productId) {
    const modal = document.createElement('div');
    modal.className = 'modal review-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h2>Write a Review</h2>
            <form id="reviewForm" onsubmit="submitReview(event, ${productId})">
                <div class="form-group">
                    <label>Rating</label>
                    <div class="star-rating" id="starRating">
                        <i class="far fa-star" data-rating="1"></i>
                        <i class="far fa-star" data-rating="2"></i>
                        <i class="far fa-star" data-rating="3"></i>
                        <i class="far fa-star" data-rating="4"></i>
                        <i class="far fa-star" data-rating="5"></i>
                    </div>
                </div>
                <div class="form-group">
                    <label>Review Title</label>
                    <input type="text" name="title" required class="form-input">
                </div>
                <div class="form-group">
                    <label>Your Review</label>
                    <textarea name="review" rows="4" required class="form-textarea"></textarea>
                </div>
                <div class="form-group">
                    <label>Upload Photos (Optional)</label>
                    <input type="file" name="photos" multiple accept="image/*" class="form-input">
                </div>
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="this.closest('.modal').remove()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Submit Review</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    
    // Initialize star rating
    initializeStarRating();
}

function initializeStarRating() {
    const stars = document.querySelectorAll('.star-rating i');
    let currentRating = 0;
    
    stars.forEach((star, index) => {
        star.addEventListener('mouseenter', () => {
            highlightStars(index + 1);
        });
        
        star.addEventListener('click', () => {
            currentRating = index + 1;
            highlightStars(currentRating);
        });
    });
    
    document.querySelector('.star-rating').addEventListener('mouseleave', () => {
        highlightStars(currentRating);
    });
}

function highlightStars(rating) {
    const stars = document.querySelectorAll('.star-rating i');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.className = 'fas fa-star';
        } else {
            star.className = 'far fa-star';
        }
    });
}

function submitReview(event, productId) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const review = {
        productId: productId,
        rating: document.querySelectorAll('.star-rating .fas').length,
        title: formData.get('title'),
        review: formData.get('review'),
        photos: formData.getAll('photos'),
        date: new Date().toISOString()
    };
    
    // Save review
    const reviews = JSON.parse(localStorage.getItem('reviews')) || [];
    reviews.push(review);
    localStorage.setItem('reviews', JSON.stringify(reviews));
    
    showNotification('Review submitted successfully!', 'success');
    event.target.closest('.modal').remove();
}

// Advanced Design Features
function initializeAdvancedDesign() {
    initializeNeumorphism();
    initializeCustomCursor();
    initializeAnimatedBackgrounds();
    initializeFilterAnimations();
    initializeSkeletonUI();
}

// Neumorphism and Glassmorphism
function initializeNeumorphism() {
    // Add neumorphism classes to elements
    document.querySelectorAll('.product-card').forEach(card => {
        card.classList.add('neumorphic');
    });
    
    document.querySelectorAll('.btn').forEach(btn => {
        if (!btn.classList.contains('glassmorphic')) {
            btn.classList.add('neumorphic');
        }
    });
}

// Custom Cursor Effects
function initializeCustomCursor() {
    if (window.innerWidth > 768) { // Desktop only
        const cursor = document.createElement('div');
        cursor.className = 'custom-cursor';
        cursor.innerHTML = '<div class="cursor-dot"></div>';
        document.body.appendChild(cursor);
        
        let mouseX = 0, mouseY = 0;
        let cursorX = 0, cursorY = 0;
        
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });
        
        function animateCursor() {
            cursorX += (mouseX - cursorX) * 0.1;
            cursorY += (mouseY - cursorY) * 0.1;
            
            cursor.style.left = cursorX + 'px';
            cursor.style.top = cursorY + 'px';
            
            requestAnimationFrame(animateCursor);
        }
        animateCursor();
        
        // Cursor interactions
        document.querySelectorAll('a, button, .product-card').forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
        });
    }
}

// Animated Background Gradients
function initializeAnimatedBackgrounds() {
    const hero = document.querySelector('.hero');
    if (hero) {
        hero.style.background = `
            linear-gradient(45deg, 
                #667eea 0%, 
                #764ba2 25%, 
                #f093fb 50%, 
                #f5576c 75%, 
                #4facfe 100%
            )
        `;
        hero.style.backgroundSize = '400% 400%';
        hero.style.animation = 'gradientShift 15s ease infinite';
    }
}

// Filter Animations
function initializeFilterAnimations() {
    // Add smooth transitions to filter buttons
    document.querySelectorAll('.filter-btn, .sort-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            // Add ripple effect
            const ripple = document.createElement('span');
            ripple.className = 'ripple';
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });
}

// Skeleton UI
function initializeSkeletonUI() {
    // Add skeleton loading to product cards
    document.querySelectorAll('.product-card').forEach(card => {
        const image = card.querySelector('.product-image img');
        if (image && !image.complete) {
            image.style.background = 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)';
            image.style.backgroundSize = '200% 100%';
            image.style.animation = 'skeleton-loading 1.5s infinite';
            
            image.addEventListener('load', () => {
                image.style.background = 'none';
                image.style.animation = 'none';
            });
        }
    });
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
