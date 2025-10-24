// Checkout JavaScript with Payment Integration
let stripe;
let elements;
let cardElement;
let currentCoupon = null;
let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];

// Initialize checkout
document.addEventListener('DOMContentLoaded', function() {
    initializeCheckout();
    loadOrderSummary();
    initializePaymentMethods();
    initializeFormValidation();
});

// Initialize checkout
function initializeCheckout() {
    // Load cart items
    if (cartItems.length === 0) {
        window.location.href = 'index.html';
        return;
    }
    
    // Initialize Stripe (using test key)
    stripe = Stripe('pk_test_51234567890abcdefghijklmnopqrstuvwxyz');
    
    // Load user profile data if available
    const userProfile = JSON.parse(localStorage.getItem('userProfile'));
    if (userProfile) {
        document.getElementById('firstName').value = userProfile.firstName || '';
        document.getElementById('lastName').value = userProfile.lastName || '';
        document.getElementById('email').value = userProfile.email || '';
        document.getElementById('phone').value = userProfile.phone || '';
        document.getElementById('address').value = userProfile.address || '';
    }
    
    // Billing address toggle
    document.getElementById('sameAsShipping').addEventListener('change', function() {
        const billingFields = document.getElementById('billingFields');
        if (this.checked) {
            billingFields.style.display = 'none';
        } else {
            billingFields.style.display = 'block';
        }
    });
    
    // Payment method toggle
    document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const stripeForm = document.getElementById('stripePaymentForm');
            const paypalForm = document.getElementById('paypalPaymentForm');
            
            if (this.value === 'stripe') {
                stripeForm.style.display = 'block';
                paypalForm.style.display = 'none';
            } else {
                stripeForm.style.display = 'none';
                paypalForm.style.display = 'block';
                initializePayPal();
            }
        });
    });
    
    // Card input formatting
    document.getElementById('cardNumber').addEventListener('input', formatCardNumber);
    document.getElementById('expiryDate').addEventListener('input', formatExpiryDate);
    document.getElementById('cvv').addEventListener('input', formatCVV);
}

// Load order summary
function loadOrderSummary() {
    const summaryItems = document.getElementById('summaryItems');
    const orderSummary = document.getElementById('orderSummary');
    
    if (cartItems.length === 0) return;
    
    let subtotal = 0;
    
    // Load items for sidebar
    summaryItems.innerHTML = cartItems.map(item => {
        subtotal += item.price * item.quantity;
        return `
            <div class="summary-item">
                <img src="${item.image || 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=100&h=100&fit=crop'}" alt="${item.name}" class="summary-item-image">
                <div class="summary-item-info">
                    <div class="summary-item-name">${item.name}</div>
                    <div class="summary-item-details">Qty: ${item.quantity}</div>
                </div>
                <div class="summary-item-price">$${(item.price * item.quantity).toLocaleString()}</div>
            </div>
        `;
    }).join('');
    
    // Load items for main form
    orderSummary.innerHTML = cartItems.map(item => `
        <div class="order-item">
            <img src="${item.image || 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=100&h=100&fit=crop'}" alt="${item.name}" class="order-item-image">
            <div class="order-item-info">
                <div class="order-item-name">${item.name}</div>
                <div class="order-item-price">$${item.price.toLocaleString()}</div>
            </div>
            <div class="order-item-quantity">Qty: ${item.quantity}</div>
        </div>
    `).join('');
    
    // Calculate totals
    const shipping = subtotal > 100 ? 0 : 15; // Free shipping over $100
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + shipping + tax - (currentCoupon ? currentCoupon.discount : 0);
    
    // Update totals
    document.getElementById('subtotal').textContent = `$${subtotal.toLocaleString()}`;
    document.getElementById('shipping').textContent = shipping === 0 ? 'FREE' : `$${shipping.toLocaleString()}`;
    document.getElementById('tax').textContent = `$${tax.toLocaleString()}`;
    document.getElementById('total').textContent = `$${total.toLocaleString()}`;
    
    // Update discount if applicable
    if (currentCoupon) {
        document.getElementById('discountRow').style.display = 'flex';
        document.getElementById('discount').textContent = `-$${currentCoupon.discount.toLocaleString()}`;
    }
}

// Initialize payment methods
function initializePaymentMethods() {
    // Initialize Stripe Elements
    elements = stripe.elements();
    
    // Create card element
    cardElement = elements.create('card', {
        style: {
            base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': {
                    color: '#aab7c4',
                },
            },
        },
    });
    
    // Mount card element
    const cardContainer = document.getElementById('cardNumber').parentNode;
    cardElement.mount(cardContainer);
}

// Initialize PayPal
function initializePayPal() {
    // PayPal SDK would be loaded here
    // For demo purposes, we'll simulate PayPal integration
    const paypalButton = document.getElementById('paypalButton');
    paypalButton.innerHTML = `
        <button type="button" class="btn btn-primary" onclick="processPayPalPayment()">
            <i class="fab fa-paypal"></i>
            Pay with PayPal
        </button>
    `;
}

// Format card number
function formatCardNumber(e) {
    let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    if (formattedValue.length > 19) {
        formattedValue = formattedValue.substr(0, 19);
    }
    e.target.value = formattedValue;
}

// Format expiry date
function formatExpiryDate(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    e.target.value = value;
}

// Format CVV
function formatCVV(e) {
    let value = e.target.value.replace(/\D/g, '');
    e.target.value = value;
}

// Initialize form validation
function initializeFormValidation() {
    const form = document.getElementById('checkoutForm');
    form.addEventListener('submit', handleFormSubmit);
}

// Handle form submission
async function handleFormSubmit(e) {
    e.preventDefault();
    
    if (!validateForm()) {
        return;
    }
    
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    
    if (paymentMethod === 'stripe') {
        await processStripePayment();
    } else {
        await processPayPalPayment();
    }
}

// Validate form
function validateForm() {
    const requiredFields = [
        'firstName', 'lastName', 'email', 'phone', 'address', 'city', 'state', 'zipCode'
    ];
    
    let isValid = true;
    
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (!field.value.trim()) {
            field.classList.add('error');
            isValid = false;
        } else {
            field.classList.remove('error');
        }
    });
    
    // Validate email
    const email = document.getElementById('email').value;
    if (email && !isValidEmail(email)) {
        document.getElementById('email').classList.add('error');
        isValid = false;
    }
    
    // Validate phone
    const phone = document.getElementById('phone').value;
    if (phone && !isValidPhone(phone)) {
        document.getElementById('phone').classList.add('error');
        isValid = false;
    }
    
    return isValid;
}

// Validate email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Validate phone
function isValidPhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

// Process Stripe payment
async function processStripePayment() {
    showPaymentModal();
    
    try {
        // Create payment method
        const {error, paymentMethod} = await stripe.createPaymentMethod({
            type: 'card',
            card: cardElement,
            billing_details: {
                name: document.getElementById('firstName').value + ' ' + document.getElementById('lastName').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                address: {
                    line1: document.getElementById('address').value,
                    city: document.getElementById('city').value,
                    state: document.getElementById('state').value,
                    postal_code: document.getElementById('zipCode').value,
                },
            },
        });
        
        if (error) {
            hidePaymentModal();
            showMessage('Payment failed: ' + error.message, 'error');
            return;
        }
        
        // Simulate payment processing
        await simulatePaymentProcessing(paymentMethod.id);
        
    } catch (error) {
        hidePaymentModal();
        showMessage('Payment failed: ' + error.message, 'error');
    }
}

// Process PayPal payment
async function processPayPalPayment() {
    showPaymentModal();
    
    try {
        // Simulate PayPal payment processing
        await simulatePaymentProcessing('paypal_payment_id');
        
    } catch (error) {
        hidePaymentModal();
        showMessage('Payment failed: ' + error.message, 'error');
    }
}

// Simulate payment processing
async function simulatePaymentProcessing(paymentId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simulate 90% success rate
            if (Math.random() > 0.1) {
                resolve(paymentId);
            } else {
                reject(new Error('Payment was declined by the bank'));
            }
        }, 3000);
    }).then(() => {
        hidePaymentModal();
        completeOrder();
    }).catch((error) => {
        hidePaymentModal();
        showMessage('Payment failed: ' + error.message, 'error');
    });
}

// Complete order
function completeOrder() {
    const orderData = {
        id: 'ORD-' + Date.now(),
        date: new Date().toLocaleDateString(),
        status: 'processing',
        items: cartItems,
        total: calculateTotal(),
        shipping: getShippingInfo(),
        payment: getPaymentInfo(),
        customer: getCustomerInfo()
    };
    
    // Save order to localStorage
    const userOrders = JSON.parse(localStorage.getItem('userOrders')) || [];
    userOrders.unshift(orderData);
    localStorage.setItem('userOrders', JSON.stringify(userOrders));
    
    // Clear cart
    localStorage.removeItem('cartItems');
    
    // Show success modal
    showSuccessModal(orderData);
    
    // Track analytics
    trackOrderComplete(orderData);
}

// Calculate total
function calculateTotal() {
    let subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 100 ? 0 : 15;
    const tax = subtotal * 0.08;
    const discount = currentCoupon ? currentCoupon.discount : 0;
    return subtotal + shipping + tax - discount;
}

// Get shipping info
function getShippingInfo() {
    return {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        state: document.getElementById('state').value,
        zipCode: document.getElementById('zipCode').value
    };
}

// Get payment info
function getPaymentInfo() {
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    return {
        method: paymentMethod,
        cardNumber: paymentMethod === 'stripe' ? '**** **** **** 1234' : null,
        expiryDate: paymentMethod === 'stripe' ? '12/25' : null
    };
}

// Get customer info
function getCustomerInfo() {
    return {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value
    };
}

// Apply coupon
function applyCoupon() {
    const couponCode = document.getElementById('couponCode').value.trim().toUpperCase();
    const messageDiv = document.getElementById('couponMessage');
    
    if (!couponCode) {
        messageDiv.textContent = 'Please enter a coupon code';
        messageDiv.className = 'coupon-message error';
        return;
    }
    
    // Simulate coupon validation
    const validCoupons = {
        'SAVE20': { type: 'percentage', value: 20, minAmount: 100 },
        'WELCOME10': { type: 'fixed', value: 50, minAmount: 200 },
        'FREESHIP': { type: 'shipping', value: 15, minAmount: 50 }
    };
    
    const coupon = validCoupons[couponCode];
    if (!coupon) {
        messageDiv.textContent = 'Invalid coupon code';
        messageDiv.className = 'coupon-message error';
        return;
    }
    
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    if (subtotal < coupon.minAmount) {
        messageDiv.textContent = `Minimum order amount of $${coupon.minAmount} required`;
        messageDiv.className = 'coupon-message error';
        return;
    }
    
    // Calculate discount
    let discount = 0;
    if (coupon.type === 'percentage') {
        discount = subtotal * (coupon.value / 100);
    } else if (coupon.type === 'fixed') {
        discount = coupon.value;
    } else if (coupon.type === 'shipping') {
        discount = coupon.value;
    }
    
    currentCoupon = {
        code: couponCode,
        discount: discount,
        type: coupon.type
    };
    
    messageDiv.textContent = `Coupon applied! You saved $${discount.toFixed(2)}`;
    messageDiv.className = 'coupon-message success';
    
    // Reload order summary
    loadOrderSummary();
}

// Show payment modal
function showPaymentModal() {
    document.getElementById('paymentModal').style.display = 'block';
}

// Hide payment modal
function hidePaymentModal() {
    document.getElementById('paymentModal').style.display = 'none';
}

// Show success modal
function showSuccessModal(orderData) {
    document.getElementById('orderNumber').textContent = orderData.id;
    document.getElementById('orderTotal').textContent = `$${orderData.total.toLocaleString()}`;
    document.getElementById('successModal').style.display = 'block';
}

// View order
function viewOrder() {
    window.location.href = 'user-dashboard.html#orders';
}

// Continue shopping
function continueShopping() {
    window.location.href = 'index.html';
}

// Track order completion
function trackOrderComplete(orderData) {
    // Google Analytics tracking
    if (typeof gtag !== 'undefined') {
        gtag('event', 'purchase', {
            transaction_id: orderData.id,
            value: orderData.total,
            currency: 'USD',
            items: orderData.items.map(item => ({
                item_id: item.id || item.name,
                item_name: item.name,
                category: 'Camera',
                quantity: item.quantity,
                price: item.price
            }))
        });
    }
    
    // Custom analytics
    const analytics = JSON.parse(localStorage.getItem('analytics')) || {};
    analytics.totalOrders = (analytics.totalOrders || 0) + 1;
    analytics.totalRevenue = (analytics.totalRevenue || 0) + orderData.total;
    localStorage.setItem('analytics', JSON.stringify(analytics));
}

// Show message
function showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    const main = document.querySelector('.checkout-main');
    main.insertBefore(messageDiv, main.firstChild);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

// Close modals when clicking outside
window.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
});

// Initialize with sample cart data if empty
if (cartItems.length === 0) {
    cartItems = [
        {
            name: 'Canon EOS R5',
            price: 3899,
            quantity: 1,
            image: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=100&h=100&fit=crop'
        },
        {
            name: 'Sony Lens',
            price: 400,
            quantity: 1,
            image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=100&h=100&fit=crop'
        }
    ];
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
}
