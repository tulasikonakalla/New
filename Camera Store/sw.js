// Service Worker for LensCraft PWA
const CACHE_NAME = 'lenscraft-v1.0.0';
const STATIC_CACHE = 'lenscraft-static-v1';
const DYNAMIC_CACHE = 'lenscraft-dynamic-v1';

// Files to cache for offline functionality
const STATIC_FILES = [
    '/',
    '/index.html',
    '/checkout.html',
    '/comparison.html',
    '/user-dashboard.html',
    '/styles.css',
    '/script.js',
    '/checkout-styles.css',
    '/checkout-script.js',
    '/comparison-styles.css',
    '/comparison-script.js',
    '/user-dashboard-styles.css',
    '/user-dashboard-script.js',
    '/admin/index.html',
    '/admin/admin-styles.css',
    '/admin/admin-script.js',
    '/api.php',
    '/manifest.json',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css',
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap',
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    'https://js.stripe.com/v3/',
    'https://cdn.jsdelivr.net/npm/chart.js'
];

// Install event - cache static files
self.addEventListener('install', event => {
    console.log('Service Worker installing...');
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then(cache => {
                console.log('Caching static files...');
                return cache.addAll(STATIC_FILES);
            })
            .then(() => {
                console.log('Static files cached successfully');
                return self.skipWaiting();
            })
            .catch(error => {
                console.error('Error caching static files:', error);
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
    console.log('Service Worker activating...');
    event.waitUntil(
        caches.keys()
            .then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => {
                        if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
                            console.log('Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('Service Worker activated');
                return self.clients.claim();
            })
    );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', event => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }

    // Handle different types of requests
    if (url.pathname.startsWith('/api/')) {
        // API requests - network first, then cache
        event.respondWith(networkFirstStrategy(request));
    } else if (url.pathname.match(/\.(css|js|png|jpg|jpeg|gif|svg|woff|woff2)$/)) {
        // Static assets - cache first
        event.respondWith(cacheFirstStrategy(request));
    } else {
        // HTML pages - cache first, then network
        event.respondWith(cacheFirstStrategy(request));
    }
});

// Cache first strategy
async function cacheFirstStrategy(request) {
    try {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }

        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch (error) {
        console.error('Cache first strategy failed:', error);
        return new Response('Offline - Content not available', {
            status: 503,
            statusText: 'Service Unavailable'
        });
    }
}

// Network first strategy
async function networkFirstStrategy(request) {
    try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch (error) {
        console.error('Network first strategy failed:', error);
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        return new Response('Offline - API not available', {
            status: 503,
            statusText: 'Service Unavailable'
        });
    }
}

// Background sync for offline actions
self.addEventListener('sync', event => {
    if (event.tag === 'background-sync') {
        console.log('Background sync triggered');
        event.waitUntil(doBackgroundSync());
    }
});

// Handle background sync
async function doBackgroundSync() {
    try {
        // Sync offline cart items
        const offlineCart = await getOfflineData('offline-cart');
        if (offlineCart && offlineCart.length > 0) {
            console.log('Syncing offline cart items...');
            // Sync with server when online
            await syncOfflineCart(offlineCart);
        }

        // Sync offline wishlist
        const offlineWishlist = await getOfflineData('offline-wishlist');
        if (offlineWishlist && offlineWishlist.length > 0) {
            console.log('Syncing offline wishlist...');
            await syncOfflineWishlist(offlineWishlist);
        }

        // Sync offline interactions
        const offlineInteractions = await getOfflineData('offline-interactions');
        if (offlineInteractions && offlineInteractions.length > 0) {
            console.log('Syncing offline interactions...');
            await syncOfflineInteractions(offlineInteractions);
        }
    } catch (error) {
        console.error('Background sync failed:', error);
    }
}

// Get offline data from IndexedDB
async function getOfflineData(key) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('LensCraftOffline', 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(['offlineData'], 'readonly');
            const store = transaction.objectStore('offlineData');
            const getRequest = store.get(key);
            getRequest.onsuccess = () => resolve(getRequest.result);
            getRequest.onerror = () => reject(getRequest.error);
        };
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains('offlineData')) {
                db.createObjectStore('offlineData', { keyPath: 'key' });
            }
        };
    });
}

// Sync offline cart
async function syncOfflineCart(cartItems) {
    try {
        const response = await fetch('/api.php?action=sync_cart', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ cartItems })
        });
        
        if (response.ok) {
            console.log('Cart synced successfully');
            // Clear offline cart
            await clearOfflineData('offline-cart');
        }
    } catch (error) {
        console.error('Failed to sync cart:', error);
    }
}

// Sync offline wishlist
async function syncOfflineWishlist(wishlistItems) {
    try {
        const response = await fetch('/api.php?action=sync_wishlist', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ wishlistItems })
        });
        
        if (response.ok) {
            console.log('Wishlist synced successfully');
            await clearOfflineData('offline-wishlist');
        }
    } catch (error) {
        console.error('Failed to sync wishlist:', error);
    }
}

// Sync offline interactions
async function syncOfflineInteractions(interactions) {
    try {
        const response = await fetch('/api.php?action=sync_interactions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ interactions })
        });
        
        if (response.ok) {
            console.log('Interactions synced successfully');
            await clearOfflineData('offline-interactions');
        }
    } catch (error) {
        console.error('Failed to sync interactions:', error);
    }
}

// Clear offline data
async function clearOfflineData(key) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('LensCraftOffline', 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(['offlineData'], 'readwrite');
            const store = transaction.objectStore('offlineData');
            const deleteRequest = store.delete(key);
            deleteRequest.onsuccess = () => resolve();
            deleteRequest.onerror = () => reject(deleteRequest.error);
        };
    });
}

// Push notification handling
self.addEventListener('push', event => {
    console.log('Push notification received:', event);
    
    const options = {
        body: event.data ? event.data.text() : 'New update available!',
        icon: '/images/icon-192.png',
        badge: '/images/badge-72.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            {
                action: 'explore',
                title: 'View Store',
                icon: '/images/checkmark.png'
            },
            {
                action: 'close',
                title: 'Close',
                icon: '/images/xmark.png'
            }
        ]
    };

    event.waitUntil(
        self.registration.showNotification('LensCraft', options)
    );
});

// Notification click handling
self.addEventListener('notificationclick', event => {
    console.log('Notification clicked:', event);
    
    event.notification.close();

    if (event.action === 'explore') {
        event.waitUntil(
            clients.openWindow('/')
        );
    } else if (event.action === 'close') {
        // Just close the notification
    } else {
        // Default action - open the app
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Message handling for communication with main thread
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

console.log('Service Worker loaded successfully');
