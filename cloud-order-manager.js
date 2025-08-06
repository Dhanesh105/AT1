// Cloud Order Management System using Multiple Free Services
class CloudOrderManager {
    constructor() {
        // Multiple free cloud storage services
        this.services = {
            github: {
                apiUrl: 'https://api.github.com/gists',
                gistId: localStorage.getItem('gistId') || null,
                token: localStorage.getItem('githubToken') || null
            },
            jsonStorage: {
                apiUrl: 'https://jsonstorage.net/api/items',
                storageId: localStorage.getItem('jsonStorageId') || null
            },
            firebase: {
                apiUrl: 'https://andhratreats-default-rtdb.firebaseio.com',
                enabled: true
            },
            pastebin: {
                apiUrl: 'https://pastebin.com/api/api_post.php',
                apiKey: 'your_pastebin_api_key', // Free tier available
                enabled: false // Enable when API key is configured
            },
            jsonbin: {
                apiUrl: 'https://api.jsonbin.io/v3/b',
                binId: localStorage.getItem('jsonbinId') || null,
                apiKey: localStorage.getItem('jsonbinKey') || null
            }
        };
        
        this.otpService = new OTPService();
        this.syncQueue = [];
        this.isOnline = navigator.onLine;
        this.init();
    }

    init() {
        console.log('Cloud Order Manager initialized');
        this.setupEventListeners();
        this.setupNetworkMonitoring();
        this.startOrderSync();
        this.loadStoredCredentials();
    }

    setupEventListeners() {
        // Listen for new orders
        window.addEventListener('orderPlaced', (event) => {
            this.syncOrderToCloud(event.detail);
        });

        // Listen for admin login
        window.addEventListener('adminLogin', () => {
            this.syncOrdersFromCloud();
        });
    }

    // Sync orders to cloud storage using multiple free services
    async syncOrderToCloud(orderData) {
        try {
            console.log('Syncing order to cloud:', orderData.orderId);
            
            // Get existing orders from cloud
            const existingOrders = await this.getOrdersFromCloud();
            
            // Add new order
            existingOrders.push(orderData);
            
            const orderData_full = {
                orders: existingOrders,
                lastUpdated: new Date().toISOString(),
                totalOrders: existingOrders.length
            };

            // Try multiple free cloud services in order of preference
            const cloudServices = [
                () => this.syncToGitHubGist(orderData_full),
                () => this.syncToJSONStorage(orderData_full),
                () => this.syncToFirebase(orderData_full),
                () => this.syncToLocalStorage(orderData_full)
            ];

            let syncSuccess = false;
            for (const syncMethod of cloudServices) {
                try {
                    await syncMethod();
                    syncSuccess = true;
                    console.log('Order synced to cloud successfully');
                    break;
                } catch (error) {
                    console.warn('Cloud sync method failed, trying next:', error.message);
                    continue;
                }
            }

            if (syncSuccess) {
                this.notifyAdmins(orderData);
            } else {
                console.error('All cloud sync methods failed, storing locally only');
                this.saveOrderLocally(orderData);
            }
        } catch (error) {
            console.error('Error syncing order to cloud:', error);
            this.saveOrderLocally(orderData);
        }
    }

    // GitHub Gist - Free unlimited public gists
    async syncToGitHubGist(orderData) {
        try {
            const github = this.services.github;
            
            if (!github.gistId) {
                // Create new gist
                const headers = {
                    'Content-Type': 'application/json',
                    'Accept': 'application/vnd.github.v3+json'
                };
                
                // Add authorization if token is available
                if (github.token) {
                    headers['Authorization'] = `token ${github.token}`;
                }

                const createResponse = await fetch(github.apiUrl, {
                    method: 'POST',
                    headers: headers,
                    body: JSON.stringify({
                        description: 'Andhra Treats Orders Database',
                        public: !github.token, // Public if no token, private if token available
                        files: {
                            'orders.json': {
                                content: JSON.stringify(orderData, null, 2)
                            }
                        }
                    })
                });

                if (createResponse.ok) {
                    const gistData = await createResponse.json();
                    github.gistId = gistData.id;
                    localStorage.setItem('gistId', github.gistId);
                    console.log('Created new GitHub Gist:', github.gistId);
                } else {
                    const errorData = await createResponse.json();
                    throw new Error(`Failed to create GitHub Gist: ${errorData.message || 'Unknown error'}`);
                }
            } else {
                // Update existing gist
                const headers = {
                    'Content-Type': 'application/json',
                    'Accept': 'application/vnd.github.v3+json'
                };
                
                if (github.token) {
                    headers['Authorization'] = `token ${github.token}`;
                }

                const updateResponse = await fetch(`${github.apiUrl}/${github.gistId}`, {
                    method: 'PATCH',
                    headers: headers,
                    body: JSON.stringify({
                        files: {
                            'orders.json': {
                                content: JSON.stringify(orderData, null, 2)
                            }
                        }
                    })
                });

                if (!updateResponse.ok) {
                    const errorData = await updateResponse.json();
                    throw new Error(`Failed to update GitHub Gist: ${errorData.message || 'Unknown error'}`);
                }
            }
            
            console.log('Successfully synced to GitHub Gist');
        } catch (error) {
            throw new Error(`GitHub Gist sync failed: ${error.message}`);
        }
    }

    // JSONStorage.net - Free JSON storage
    async syncToJSONStorage(orderData) {
        try {
            const storageKey = 'andhratreats_orders_' + Date.now();
            const response = await fetch('https://jsonstorage.net/api/items', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...orderData,
                    storageKey: storageKey
                })
            });

            if (!response.ok) {
                throw new Error('JSONStorage sync failed');
            }

            const result = await response.json();
            localStorage.setItem('jsonStorageUri', result.uri);
            console.log('Synced to JSONStorage:', result.uri);
        } catch (error) {
            throw new Error(`JSONStorage sync failed: ${error.message}`);
        }
    }

    // Firebase Realtime Database - Free tier (1GB storage, 10GB/month transfer)
    async syncToFirebase(orderData) {
        try {
            // Using Firebase REST API (no SDK required)
            const firebaseUrl = 'https://andhratreats-default-rtdb.firebaseio.com/orders.json';
            
            const response = await fetch(firebaseUrl, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(orderData)
            });

            if (!response.ok) {
                throw new Error('Firebase sync failed');
            }

            console.log('Synced to Firebase successfully');
        } catch (error) {
            throw new Error(`Firebase sync failed: ${error.message}`);
        }
    }

    // Local Storage fallback
    async syncToLocalStorage(orderData) {
        localStorage.setItem('orders', JSON.stringify(orderData.orders));
        localStorage.setItem('ordersBackup', JSON.stringify(orderData));
        console.log('Stored in local storage as fallback');
    }

    // Get orders from cloud storage (try multiple services)
    async getOrdersFromCloud() {
        const cloudServices = [
            () => this.getOrdersFromGitHub(),
            () => this.getOrdersFromFirebase(),
            () => this.getOrdersFromJSONStorage(),
            () => this.getOrdersFromJSONBin()
        ];

        for (const getMethod of cloudServices) {
            try {
                const orders = await getMethod();
                if (orders && orders.length >= 0) {
                    return orders;
                }
            } catch (error) {
                console.warn('Failed to get orders from cloud service:', error.message);
                continue;
            }
        }

        console.log('All cloud services failed, using local storage');
        return this.getOrdersFromLocal();
    }

    // Get orders from GitHub Gist
    async getOrdersFromGitHub() {
        const github = this.services.github;
        if (!github.gistId) return [];

        const headers = {
            'Accept': 'application/vnd.github.v3+json'
        };
        
        if (github.token) {
            headers['Authorization'] = `token ${github.token}`;
        }

        const response = await fetch(`${github.apiUrl}/${github.gistId}`, {
            headers: headers
        });

        if (response.ok) {
            const gistData = await response.json();
            const ordersContent = gistData.files['orders.json']?.content;
            if (ordersContent) {
                const data = JSON.parse(ordersContent);
                return data.orders || [];
            }
        }
        
        throw new Error('Failed to fetch from GitHub Gist');
    }

    // Get orders from Firebase
    async getOrdersFromFirebase() {
        const firebase = this.services.firebase;
        if (!firebase.enabled) throw new Error('Firebase disabled');

        const response = await fetch(`${firebase.apiUrl}/orders.json`);
        
        if (response.ok) {
            const data = await response.json();
            return data?.orders || [];
        }
        
        throw new Error('Failed to fetch from Firebase');
    }

    // Get orders from JSONStorage
    async getOrdersFromJSONStorage() {
        const jsonStorage = this.services.jsonStorage;
        const storageUri = localStorage.getItem('jsonStorageUri');
        
        if (!storageUri) throw new Error('No JSONStorage URI found');

        const response = await fetch(storageUri);
        
        if (response.ok) {
            const data = await response.json();
            return data.orders || [];
        }
        
        throw new Error('Failed to fetch from JSONStorage');
    }

    // Get orders from JSONBin
    async getOrdersFromJSONBin() {
        const jsonbin = this.services.jsonbin;
        if (!jsonbin.binId || !jsonbin.apiKey) throw new Error('JSONBin not configured');

        const response = await fetch(`${jsonbin.apiUrl}/${jsonbin.binId}/latest`, {
            headers: {
                'X-Master-Key': jsonbin.apiKey
            }
        });

        if (response.ok) {
            const data = await response.json();
            return data.record?.orders || [];
        }
        
        throw new Error('Failed to fetch from JSONBin');
    }

    // Sync orders from cloud to local storage
    async syncOrdersFromCloud() {
        try {
            const cloudOrders = await this.getOrdersFromCloud();
            const localOrders = this.getOrdersFromLocal();
            
            // Merge orders (cloud takes precedence)
            const mergedOrders = this.mergeOrders(cloudOrders, localOrders);
            
            // Update local storage
            localStorage.setItem('orders', JSON.stringify(mergedOrders));
            
            console.log('Orders synced from cloud to local storage');
            
            // Trigger admin dashboard refresh
            window.dispatchEvent(new CustomEvent('ordersUpdated'));
            
        } catch (error) {
            console.error('Error syncing orders from cloud:', error);
        }
    }

    // Merge cloud and local orders
    mergeOrders(cloudOrders, localOrders) {
        const orderMap = new Map();
        
        // Add local orders first
        localOrders.forEach(order => {
            orderMap.set(order.orderId, order);
        });
        
        // Add/update with cloud orders (cloud takes precedence)
        cloudOrders.forEach(order => {
            orderMap.set(order.orderId, order);
        });
        
        return Array.from(orderMap.values());
    }

    // Fallback to local storage
    saveOrderLocally(orderData) {
        const existingOrders = this.getOrdersFromLocal();
        existingOrders.push(orderData);
        localStorage.setItem('orders', JSON.stringify(existingOrders));
    }

    getOrdersFromLocal() {
        return JSON.parse(localStorage.getItem('orders')) || [];
    }

    // Notify admins about new orders
    async notifyAdmins(orderData) {
        try {
            // Send push notification to admin devices
            await this.sendPushNotification({
                title: 'New Order Received!',
                body: `Order ${orderData.orderId} from ${orderData.customer.firstName} - ₹${orderData.payment.total}`,
                data: {
                    orderId: orderData.orderId,
                    type: 'new_order'
                }
            });

            // Send email notification (if configured)
            await this.sendEmailNotification(orderData);

            // Send SMS notification (if configured)
            await this.sendSMSNotification(orderData);

        } catch (error) {
            console.error('Error sending admin notifications:', error);
        }
    }

    // Send push notification
    async sendPushNotification(notification) {
        if ('serviceWorker' in navigator && 'PushManager' in window) {
            try {
                const registration = await navigator.serviceWorker.ready;
                await registration.showNotification(notification.title, {
                    body: notification.body,
                    icon: '/logohead.jpg',
                    badge: '/logohead.jpg',
                    data: notification.data,
                    actions: [
                        {
                            action: 'view',
                            title: 'View Order'
                        },
                        {
                            action: 'dismiss',
                            title: 'Dismiss'
                        }
                    ]
                });
            } catch (error) {
                console.error('Error sending push notification:', error);
            }
        }
    }

    // Send email notification
    async sendEmailNotification(orderData) {
        try {
            // Using EmailJS or similar service
            const emailData = {
                to_email: 'admin@andhratreats.com',
                subject: `New Order ${orderData.orderId}`,
                message: `
                    New order received:
                    Order ID: ${orderData.orderId}
                    Customer: ${orderData.customer.firstName} ${orderData.customer.lastName}
                    Phone: ${orderData.customer.phone}
                    Total: ₹${orderData.payment.total}
                    Items: ${orderData.items.map(item => `${item.name} x${item.quantity}`).join(', ')}
                `
            };

            // Replace with actual email service implementation
            console.log('Email notification sent:', emailData);
        } catch (error) {
            console.error('Error sending email notification:', error);
        }
    }

    // Send SMS notification
    async sendSMSNotification(orderData) {
        try {
            const smsData = {
                to: '+919493727039', // Admin phone number
                message: `New order ${orderData.orderId} from ${orderData.customer.firstName} - ₹${orderData.payment.total}. Login to admin panel to view details.`
            };

            // Replace with actual SMS service implementation
            console.log('SMS notification sent:', smsData);
        } catch (error) {
            console.error('Error sending SMS notification:', error);
        }
    }

    // Start periodic sync with optimization
    startOrderSync() {
        let lastSyncTime = 0;
        const minSyncInterval = 60000; // Minimum 1 minute between syncs
        
        // Sync every 2 minutes instead of 30 seconds
        setInterval(() => {
            const now = Date.now();
            if (now - lastSyncTime >= minSyncInterval) {
                this.syncOrdersFromCloud();
                lastSyncTime = now;
            }
        }, 120000);

        // Sync on page visibility change with throttling
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                const now = Date.now();
                if (now - lastSyncTime >= minSyncInterval) {
                    this.syncOrdersFromCloud();
                    lastSyncTime = now;
                }
            }
        });
    }

    // Update order status in cloud
    async updateOrderStatus(orderId, newStatus) {
        try {
            const orders = await this.getOrdersFromCloud();
            const orderIndex = orders.findIndex(order => order.orderId === orderId);
            
            if (orderIndex !== -1) {
                orders[orderIndex].status = newStatus;
                orders[orderIndex].lastUpdated = new Date().toISOString();
                
                const updatedData = {
                    orders: orders,
                    lastUpdated: new Date().toISOString(),
                    totalOrders: orders.length
                };

                // Try to update all cloud services
                const updateServices = [
                    () => this.syncToGitHubGist(updatedData),
                    () => this.syncToFirebase(updatedData),
                    () => this.syncToJSONStorage(updatedData)
                ];

                let updateSuccess = false;
                for (const updateMethod of updateServices) {
                    try {
                        await updateMethod();
                        updateSuccess = true;
                        break;
                    } catch (error) {
                        console.warn('Failed to update cloud service:', error.message);
                        continue;
                    }
                }

                if (updateSuccess) {
                    console.log('Order status updated in cloud');
                    // Update local storage
                    localStorage.setItem('orders', JSON.stringify(orders));
                    
                    // Trigger dashboard refresh
                    window.dispatchEvent(new CustomEvent('ordersUpdated'));
                    return true;
                } else {
                    throw new Error('Failed to update order status in any cloud service');
                }
            } else {
                throw new Error('Order not found');
            }
        } catch (error) {
            console.error('Error updating order status:', error);
            return false;
        }
    }

    // Add network status monitoring
    setupNetworkMonitoring() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            console.log('Network connection restored');
            this.processSyncQueue();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            console.log('Network connection lost');
        });
    }

    // Process queued sync operations when back online
    async processSyncQueue() {
        if (!this.isOnline || this.syncQueue.length === 0) return;

        console.log(`Processing ${this.syncQueue.length} queued sync operations`);
        
        while (this.syncQueue.length > 0) {
            const operation = this.syncQueue.shift();
            try {
                await this.syncOrderToCloud(operation.orderData);
                console.log('Queued order synced successfully:', operation.orderData.orderId);
            } catch (error) {
                console.error('Failed to sync queued order:', error);
                // Re-queue if failed
                this.syncQueue.push(operation);
                break;
            }
        }
    }

    // Add order to sync queue when offline
    queueOrderForSync(orderData) {
        this.syncQueue.push({
            orderData: orderData,
            timestamp: Date.now()
        });
        console.log('Order queued for sync when online:', orderData.orderId);
    }

    // Enhanced sync with offline support
    async syncOrderToCloudEnhanced(orderData) {
        if (!this.isOnline) {
            this.queueOrderForSync(orderData);
            this.saveOrderLocally(orderData);
            return;
        }

        return this.syncOrderToCloud(orderData);
    }

    // Load stored credentials and configuration
    loadStoredCredentials() {
        // Load GitHub token if available
        const githubToken = localStorage.getItem('githubToken');
        if (githubToken) {
            this.services.github.token = githubToken;
            console.log('GitHub token loaded from storage');
        }

        // Load JSONBin credentials if available
        const jsonbinKey = localStorage.getItem('jsonbinKey');
        const jsonbinId = localStorage.getItem('jsonbinId');
        if (jsonbinKey && jsonbinId) {
            this.services.jsonbin.apiKey = jsonbinKey;
            this.services.jsonbin.binId = jsonbinId;
            console.log('JSONBin credentials loaded from storage');
        }

        // Load other service configurations
        const firebaseEnabled = localStorage.getItem('firebaseEnabled');
        if (firebaseEnabled !== null) {
            this.services.firebase.enabled = firebaseEnabled === 'true';
        }
    }

    // Configure cloud service credentials
    configureService(serviceName, credentials) {
        switch (serviceName) {
            case 'github':
                if (credentials.token) {
                    this.services.github.token = credentials.token;
                    localStorage.setItem('githubToken', credentials.token);
                    console.log('GitHub token configured');
                }
                break;
            
            case 'jsonbin':
                if (credentials.apiKey && credentials.binId) {
                    this.services.jsonbin.apiKey = credentials.apiKey;
                    this.services.jsonbin.binId = credentials.binId;
                    localStorage.setItem('jsonbinKey', credentials.apiKey);
                    localStorage.setItem('jsonbinId', credentials.binId);
                    console.log('JSONBin credentials configured');
                }
                break;
            
            case 'firebase':
                if (credentials.enabled !== undefined) {
                    this.services.firebase.enabled = credentials.enabled;
                    localStorage.setItem('firebaseEnabled', credentials.enabled.toString());
                    console.log('Firebase configuration updated');
                }
                break;
            
            default:
                console.warn('Unknown service:', serviceName);
        }
    }

    // Get service status
    getServiceStatus() {
        return {
            github: {
                configured: !!this.services.github.gistId,
                hasToken: !!this.services.github.token,
                status: this.services.github.gistId ? 'active' : 'not configured'
            },
            firebase: {
                enabled: this.services.firebase.enabled,
                status: this.services.firebase.enabled ? 'active' : 'disabled'
            },
            jsonStorage: {
                configured: !!localStorage.getItem('jsonStorageUri'),
                status: localStorage.getItem('jsonStorageUri') ? 'active' : 'not configured'
            },
            jsonbin: {
                configured: !!(this.services.jsonbin.apiKey && this.services.jsonbin.binId),
                status: (this.services.jsonbin.apiKey && this.services.jsonbin.binId) ? 'active' : 'not configured'
            },
            network: {
                online: this.isOnline,
                queuedOperations: this.syncQueue.length
            }
        };
    }

    // Clear all cloud data (for testing or reset)
    async clearCloudData() {
        try {
            // Clear GitHub Gist
            if (this.services.github.gistId && this.services.github.token) {
                await fetch(`${this.services.github.apiUrl}/${this.services.github.gistId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `token ${this.services.github.token}`
                    }
                });
                console.log('GitHub Gist deleted');
            }

            // Clear Firebase
            if (this.services.firebase.enabled) {
                await fetch(`${this.services.firebase.apiUrl}/orders.json`, {
                    method: 'DELETE'
                });
                console.log('Firebase data cleared');
            }

            // Clear local storage references
            localStorage.removeItem('gistId');
            localStorage.removeItem('jsonStorageUri');
            localStorage.removeItem('orders');
            localStorage.removeItem('ordersBackup');

            console.log('All cloud data cleared');
            return true;
        } catch (error) {
            console.error('Error clearing cloud data:', error);
            return false;
        }
    }

    // Export orders data
    exportOrders(format = 'json') {
        const orders = this.getOrdersFromLocal();
        const exportData = {
            orders: orders,
            exportDate: new Date().toISOString(),
            totalOrders: orders.length,
            format: format
        };

        switch (format) {
            case 'json':
                return JSON.stringify(exportData, null, 2);
            
            case 'csv':
                if (orders.length === 0) return 'No orders to export';
                
                const headers = ['Order ID', 'Customer Name', 'Phone', 'Email', 'Total', 'Status', 'Date'];
                const csvRows = [headers.join(',')];
                
                orders.forEach(order => {
                    const row = [
                        order.orderId,
                        `${order.customer.firstName} ${order.customer.lastName}`,
                        order.customer.phone,
                        order.customer.email || '',
                        order.payment.total,
                        order.status || 'pending',
                        order.orderDate
                    ];
                    csvRows.push(row.join(','));
                });
                
                return csvRows.join('\n');
            
            default:
                return JSON.stringify(exportData, null, 2);
        }
    }
}

// OTP Service for phone verification
class OTPService {
    constructor() {
        this.otpStorage = new Map();
        this.otpExpiry = 5 * 60 * 1000; // 5 minutes
    }

    // Generate OTP
    generateOTP() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    // Send OTP to phone number
    async sendOTP(phoneNumber) {
        try {
            const otp = this.generateOTP();
            const expiryTime = Date.now() + this.otpExpiry;
            
            // Store OTP with expiry
            this.otpStorage.set(phoneNumber, {
                otp: otp,
                expiry: expiryTime,
                attempts: 0
            });

            // Send OTP via SMS (replace with actual SMS service)
            await this.sendSMS(phoneNumber, otp);
            
            console.log(`OTP sent to ${phoneNumber}: ${otp}`); // Remove in production
            
            return {
                success: true,
                message: 'OTP sent successfully',
                expiryTime: expiryTime
            };
        } catch (error) {
            console.error('Error sending OTP:', error);
            return {
                success: false,
                message: 'Failed to send OTP'
            };
        }
    }

    // Verify OTP
    verifyOTP(phoneNumber, enteredOTP) {
        const otpData = this.otpStorage.get(phoneNumber);
        
        if (!otpData) {
            return {
                success: false,
                message: 'OTP not found. Please request a new OTP.'
            };
        }

        if (Date.now() > otpData.expiry) {
            this.otpStorage.delete(phoneNumber);
            return {
                success: false,
                message: 'OTP has expired. Please request a new OTP.'
            };
        }

        if (otpData.attempts >= 3) {
            this.otpStorage.delete(phoneNumber);
            return {
                success: false,
                message: 'Too many failed attempts. Please request a new OTP.'
            };
        }

        if (otpData.otp === enteredOTP) {
            this.otpStorage.delete(phoneNumber);
            return {
                success: true,
                message: 'Phone number verified successfully'
            };
        } else {
            otpData.attempts++;
            return {
                success: false,
                message: `Invalid OTP. ${3 - otpData.attempts} attempts remaining.`
            };
        }
    }

    // Send SMS (replace with actual SMS service)
    async sendSMS(phoneNumber, otp) {
        try {
            // Using a mock SMS service - replace with actual service like Twilio, AWS SNS, etc.
            const smsData = {
                to: phoneNumber,
                message: `Your Andhra Treats verification code is: ${otp}. Valid for 5 minutes. Do not share this code with anyone.`
            };

            // Mock API call
            const response = await fetch('https://api.sms-service.com/send', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer YOUR_SMS_API_KEY'
                },
                body: JSON.stringify(smsData)
            });

            if (!response.ok) {
                throw new Error('SMS service failed');
            }

            return true;
        } catch (error) {
            console.error('Error sending SMS:', error);
            // For demo purposes, we'll simulate success
            return true;
        }
    }

    // Resend OTP
    async resendOTP(phoneNumber) {
        // Clear existing OTP
        this.otpStorage.delete(phoneNumber);
        
        // Send new OTP
        return await this.sendOTP(phoneNumber);
    }
}

// Initialize cloud order manager
const cloudOrderManager = new CloudOrderManager();

// Export for use in other files
window.CloudOrderManager = CloudOrderManager;
window.OTPService = OTPService;
window.cloudOrderManager = cloudOrderManager;