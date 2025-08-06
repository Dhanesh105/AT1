// Service Worker for Push Notifications
const CACHE_NAME = 'andhra-treats-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/admin.html',
  '/admin-login.html',
  '/style.css',
  '/script.js',
  '/admin-script.js',
  '/logohead.jpg'
];

// Install service worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        return response || fetch(event.request);
      }
    )
  );
});

// Push event for notifications
self.addEventListener('push', (event) => {
  console.log('Push event received:', event);
  
  let notificationData = {
    title: 'Andhra Treats',
    body: 'New notification',
    icon: '/logohead.jpg',
    badge: '/logohead.jpg'
  };

  if (event.data) {
    try {
      notificationData = event.data.json();
    } catch (error) {
      notificationData.body = event.data.text();
    }
  }

  const notificationOptions = {
    body: notificationData.body,
    icon: notificationData.icon || '/logohead.jpg',
    badge: notificationData.badge || '/logohead.jpg',
    data: notificationData.data || {},
    actions: [
      {
        action: 'view',
        title: 'View Order',
        icon: '/logohead.jpg'
      },
      {
        action: 'dismiss',
        title: 'Dismiss'
      }
    ],
    requireInteraction: true,
    vibrate: [200, 100, 200]
  };

  event.waitUntil(
    self.registration.showNotification(notificationData.title, notificationOptions)
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event);
  
  event.notification.close();

  if (event.action === 'view') {
    // Open admin dashboard
    event.waitUntil(
      clients.openWindow('/admin.html')
    );
  } else if (event.action === 'dismiss') {
    // Just close the notification
    return;
  } else {
    // Default action - open admin dashboard
    event.waitUntil(
      clients.openWindow('/admin.html')
    );
  }
});

// Background sync for offline order submission
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync-orders') {
    event.waitUntil(syncOrders());
  }
});

async function syncOrders() {
  try {
    // Get pending orders from IndexedDB or localStorage
    const pendingOrders = await getPendingOrders();
    
    for (const order of pendingOrders) {
      try {
        // Attempt to sync order to cloud
        await syncOrderToCloud(order);
        // Remove from pending orders
        await removePendingOrder(order.orderId);
      } catch (error) {
        console.error('Failed to sync order:', order.orderId, error);
      }
    }
  } catch (error) {
    console.error('Background sync failed:', error);
  }
}

async function getPendingOrders() {
  // Implementation to get pending orders from storage
  return [];
}

async function removePendingOrder(orderId) {
  // Implementation to remove synced order from pending list
}

async function syncOrderToCloud(order) {
  // Implementation to sync order to cloud storage
}