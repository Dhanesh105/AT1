// Admin Dashboard JavaScript
class AdminDashboard {
  constructor() {
    this.currentSection = 'dashboard';
    this.products = JSON.parse(localStorage.getItem('adminProducts')) || this.getDefaultProducts();
    this.orders = JSON.parse(localStorage.getItem('orders')) || [];
    this.customers = this.extractCustomersFromOrders();
    this.init();
  }

  init() {
    this.bindEvents();
    this.loadDashboardData();
    this.showSection('dashboard');
    this.updateStats();
    this.startAutoRefresh();
  }

  getDefaultProducts() {
    return [
      {
        id: 'putharekulu',
        name: 'Sugar Putharekulu',
        category: 'sweets',
        price: 250,
        status: 'active',
        description: 'Traditional paper-thin sweet delicacy made with rice starch and jaggery',
        image: 'Sugar Putharekulu.png',
        createdDate: '2024-01-15'
      },
      {
        id: 'kaja',
        name: 'Madatha Kaja',
        category: 'sweets',
        price: 180,
        status: 'active',
        description: 'Crispy layered sweet made with flour, ghee, and sugar syrup',
        image: 'kaja.jpg',
        createdDate: '2024-01-15'
      },
      {
        id: 'thandra',
        name: 'Mamadi Thandra',
        category: 'snacks',
        price: 120,
        status: 'active',
        description: 'Sweet and tangy fruit leather made from mango pulp',
        image: 'Tandra.png',
        createdDate: '2024-01-15'
      },
      {
        id: 'pickle',
        name: 'Andhra Mixed Pickle',
        category: 'pickles',
        price: 150,
        status: 'active',
        description: 'Spicy and flavorful traditional pickle with mixed vegetables',
        image: 'pickle.jpg',
        createdDate: '2024-01-15'
      },
      {
        id: 'ghee-putharekulu',
        name: 'Ghee Putharekulu',
        category: 'sweets',
        price: 300,
        status: 'active',
        description: 'Rich ghee-flavored version of traditional Putharekulu',
        image: 'Sugar Putharekulu.png',
        createdDate: '2024-01-20'
      },
      {
        id: 'mango-pickle',
        name: 'Andhra Mango Pickle',
        category: 'pickles',
        price: 180,
        status: 'active',
        description: 'Tangy and spicy mango pickle with authentic Andhra spices',
        image: 'pickle.jpg',
        createdDate: '2024-01-20'
      }
    ];
  }

  bindEvents() {
    // Navigation events
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        const section = e.currentTarget.getAttribute('data-section');
        this.showSection(section);
      });
    });

    // Product form events
    document.getElementById('addProductForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleAddProduct();
    });

    document.getElementById('editProductForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleEditProduct();
    });

    // Image preview events
    document.getElementById('productImage').addEventListener('change', (e) => {
      this.handleImagePreview(e, 'imagePreview');
    });

    document.getElementById('editProductImage').addEventListener('change', (e) => {
      this.handleImagePreview(e, 'editImagePreview');
    });

    // Search and filter events
    document.getElementById('productSearch').addEventListener('input', () => {
      this.filterProducts();
    });

    document.getElementById('categoryFilter').addEventListener('change', () => {
      this.filterProducts();
    });

    document.getElementById('statusFilter').addEventListener('change', () => {
      this.filterProducts();
    });

    document.getElementById('orderSearch').addEventListener('input', () => {
      this.filterOrders();
    });

    document.getElementById('orderStatusFilter').addEventListener('change', () => {
      this.filterOrders();
    });

    document.getElementById('customerSearch').addEventListener('input', () => {
      this.filterCustomers();
    });

    // Settings form events
    document.getElementById('generalSettingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleGeneralSettings();
    });

    document.getElementById('adminAccountForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.handlePasswordChange();
    });
  }

  showSection(sectionName) {
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('active');
    });
    document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

    // Update sections
    document.querySelectorAll('.admin-section').forEach(section => {
      section.classList.remove('active');
    });
    document.getElementById(sectionName).classList.add('active');

    this.currentSection = sectionName;

    // Load section-specific data
    switch (sectionName) {
      case 'dashboard':
        this.loadDashboardData();
        break;
      case 'products':
        this.loadProductsTable();
        break;
      case 'orders':
        this.loadOrdersTable();
        break;
      case 'customers':
        this.loadCustomersTable();
        break;
      case 'analytics':
        this.loadAnalytics();
        break;
    }
  }

  loadDashboardData() {
    this.updateStats();
    this.loadRecentOrders();
    this.loadTopProducts();
  }

  updateStats() {
    const totalOrders = this.orders.length;
    const totalRevenue = this.orders.reduce((sum, order) => {
      return sum + (order.payment ? order.payment.total : 0);
    }, 0);
    const totalProducts = this.products.filter(p => p.status === 'active').length;
    const totalCustomers = this.customers.length;

    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('totalRevenue').textContent = `₹${totalRevenue.toLocaleString()}`;
    document.getElementById('totalProducts').textContent = totalProducts;
    document.getElementById('totalCustomers').textContent = totalCustomers;
  }

  loadRecentOrders() {
    const recentOrders = this.orders
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 5);

    const container = document.getElementById('recentOrdersList');
    
    if (recentOrders.length === 0) {
      container.innerHTML = '<div class="empty-state"><p>No recent orders</p></div>';
      return;
    }

    container.innerHTML = recentOrders.map(order => `
      <div class="recent-order-item">
        <div class="recent-order-info">
          <h4>${order.orderId}</h4>
          <p>${order.customer ? order.customer.firstName + ' ' + order.customer.lastName : 'Unknown Customer'}</p>
        </div>
        <div class="recent-order-amount">₹${order.payment ? order.payment.total : 0}</div>
      </div>
    `).join('');
  }

  loadTopProducts() {
    // Calculate product sales from orders
    const productSales = {};
    this.orders.forEach(order => {
      if (order.items) {
        order.items.forEach(item => {
          if (!productSales[item.id]) {
            productSales[item.id] = {
              name: item.name,
              image: item.image,
              quantity: 0,
              revenue: 0
            };
          }
          productSales[item.id].quantity += item.quantity;
          productSales[item.id].revenue += item.price * item.quantity;
        });
      }
    });

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const container = document.getElementById('topProductsList');
    
    if (topProducts.length === 0) {
      container.innerHTML = '<div class="empty-state"><p>No sales data available</p></div>';
      return;
    }

    container.innerHTML = topProducts.map(product => `
      <div class="top-product-item">
        <img src="${product.image}" alt="${product.name}">
        <div class="top-product-info">
          <h4>${product.name}</h4>
          <p>${product.quantity} sold</p>
        </div>
        <div class="top-product-sales">₹${product.revenue}</div>
      </div>
    `).join('');
  }

  loadProductsTable() {
    const tbody = document.getElementById('productsTableBody');
    
    if (this.products.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No products found</td></tr>';
      return;
    }

    tbody.innerHTML = this.products.map(product => `
      <tr>
        <td><img src="${product.image}" alt="${product.name}"></td>
        <td>${product.name}</td>
        <td>${this.getCategoryName(product.category)}</td>
        <td>₹${product.price}</td>
        <td><span class="status-badge ${product.status}">${product.status}</span></td>
        <td>${this.formatDate(product.createdDate)}</td>
        <td>
          <div class="action-buttons">
            <button class="action-btn edit" onclick="adminDashboard.editProduct('${product.id}')" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete" onclick="adminDashboard.deleteProduct('${product.id}')" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  loadOrdersTable() {
    const tbody = document.getElementById('ordersTableBody');
    
    if (this.orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No orders found</td></tr>';
      return;
    }

    tbody.innerHTML = this.orders
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .map(order => `
        <tr>
          <td>${order.orderId}</td>
          <td>${order.customer ? order.customer.firstName + ' ' + order.customer.lastName : 'Unknown'}</td>
          <td>${order.items ? order.items.length : 0} items</td>
          <td>₹${order.payment ? order.payment.total : 0}</td>
          <td><span class="status-badge ${order.status || 'pending'}">${order.status || 'pending'}</span></td>
          <td>${this.formatDate(order.timestamp)}</td>
          <td>
            <div class="action-buttons">
              <button class="action-btn view" onclick="adminDashboard.viewOrder('${order.orderId}')" title="View Details">
                <i class="fas fa-eye"></i>
              </button>
              <button class="action-btn edit" onclick="adminDashboard.updateOrderStatus('${order.orderId}')" title="Update Status">
                <i class="fas fa-edit"></i>
              </button>
            </div>
          </td>
        </tr>
      `).join('');
  }

  loadCustomersTable() {
    const tbody = document.getElementById('customersTableBody');
    
    if (this.customers.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No customers found</td></tr>';
      return;
    }

    tbody.innerHTML = this.customers.map(customer => `
      <tr>
        <td>${customer.name}</td>
        <td>${customer.email}</td>
        <td>${customer.phone}</td>
        <td>${customer.totalOrders}</td>
        <td>₹${customer.totalSpent}</td>
        <td>${this.formatDate(customer.lastOrder)}</td>
        <td>
          <div class="action-buttons">
            <button class="action-btn view" onclick="adminDashboard.viewCustomer('${customer.email}')" title="View Details">
              <i class="fas fa-eye"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  extractCustomersFromOrders() {
    const customerMap = {};
    
    this.orders.forEach(order => {
      if (order.customer) {
        const email = order.customer.email;
        if (!customerMap[email]) {
          customerMap[email] = {
            name: order.customer.firstName + ' ' + order.customer.lastName,
            email: email,
            phone: order.customer.phone || 'N/A',
            totalOrders: 0,
            totalSpent: 0,
            lastOrder: order.timestamp
          };
        }
        
        customerMap[email].totalOrders++;
        customerMap[email].totalSpent += order.payment ? order.payment.total : 0;
        
        if (new Date(order.timestamp) > new Date(customerMap[email].lastOrder)) {
          customerMap[email].lastOrder = order.timestamp;
        }
      }
    });
    
    return Object.values(customerMap);
  }

  // Product Management
  handleAddProduct() {
    const formData = new FormData(document.getElementById('addProductForm'));
    const imageFile = document.getElementById('productImage').files[0];
    
    const product = {
      id: this.generateProductId(),
      name: formData.get('productName'),
      category: formData.get('productCategory'),
      price: parseFloat(formData.get('productPrice')),
      status: formData.get('productStatus'),
      description: formData.get('productDescription') || '',
      image: imageFile ? this.handleImageUpload(imageFile) : 'placeholder.jpg',
      createdDate: new Date().toISOString().split('T')[0]
    };

    this.products.push(product);
    this.saveProducts();
    this.loadProductsTable();
    this.updateStats();
    this.closeModal('addProductModal');
    this.showNotification('Product added successfully!', 'success');
    
    // Reset form
    document.getElementById('addProductForm').reset();
    document.getElementById('imagePreview').innerHTML = '';
  }

  editProduct(productId) {
    const product = this.products.find(p => p.id === productId);
    if (!product) return;

    // Populate edit form with null checks and default values
    document.getElementById('editProductId').value = product.id || '';
    document.getElementById('editProductName').value = product.name || '';
    document.getElementById('editProductCategory').value = product.category || '';
    document.getElementById('editProductPrice').value = product.price || 0;
    document.getElementById('editProductStatus').value = product.status || 'active';
    document.getElementById('editProductDescription').value = product.description || '';
    
    // Show current image with fallback
    const preview = document.getElementById('editImagePreview');
    if (product.image) {
      preview.innerHTML = `<img src="${product.image}" alt="${product.name || 'Product'}" style="max-width: 100px; max-height: 100px; object-fit: cover; border-radius: 8px;">`;
    } else {
      preview.innerHTML = '<p style="color: #666; font-style: italic;">No image available</p>';
    }

    this.showModal('editProductModal');
  }

  handleEditProduct() {
    const productId = document.getElementById('editProductId').value;
    const productIndex = this.products.findIndex(p => p.id === productId);
    
    if (productIndex === -1) {
      this.showNotification('Product not found!', 'error');
      return;
    }

    const formData = new FormData(document.getElementById('editProductForm'));
    const imageFile = document.getElementById('editProductImage').files[0];
    
    // Get form values with proper validation and defaults
    const name = formData.get('editProductName') || '';
    const category = formData.get('editProductCategory') || '';
    const priceValue = formData.get('editProductPrice');
    const price = priceValue && !isNaN(parseFloat(priceValue)) ? parseFloat(priceValue) : 0;
    const status = formData.get('editProductStatus') || 'active';
    const description = formData.get('editProductDescription') || '';
    
    // Validate required fields
    if (!name.trim()) {
      this.showNotification('Product name is required!', 'error');
      return;
    }
    
    if (!category) {
      this.showNotification('Product category is required!', 'error');
      return;
    }
    
    if (price <= 0) {
      this.showNotification('Product price must be greater than 0!', 'error');
      return;
    }
    
    this.products[productIndex] = {
      ...this.products[productIndex],
      name: name.trim(),
      category: category,
      price: price,
      status: status,
      description: description.trim(),
      image: imageFile ? this.handleImageUpload(imageFile) : this.products[productIndex].image
    };

    this.saveProducts();
    this.loadProductsTable();
    this.updateStats();
    this.closeModal('editProductModal');
    this.showNotification('Product updated successfully!', 'success');
    
    // Reset form
    document.getElementById('editProductForm').reset();
    document.getElementById('editImagePreview').innerHTML = '';
  }

  deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    this.products = this.products.filter(p => p.id !== productId);
    this.saveProducts();
    this.loadProductsTable();
    this.updateStats();
    this.showNotification('Product deleted successfully!', 'success');
  }

  // Order Management
  viewOrder(orderId) {
    const order = this.orders.find(o => o.orderId === orderId);
    if (!order) return;

    const content = document.getElementById('orderDetailsContent');
    content.innerHTML = `
      <div class="order-details">
        <div class="order-header">
          <h3>Order #${order.orderId}</h3>
          <span class="status-badge ${order.status || 'pending'}">${order.status || 'pending'}</span>
        </div>
        
        <div class="order-info-grid">
          <div class="order-customer">
            <h4>Customer Information</h4>
            <p><strong>Name:</strong> ${order.customer ? order.customer.firstName + ' ' + order.customer.lastName : 'N/A'}</p>
            <p><strong>Email:</strong> ${order.customer ? order.customer.email : 'N/A'}</p>
            <p><strong>Phone:</strong> ${order.customer ? order.customer.phone : 'N/A'}</p>
          </div>
          
          <div class="order-delivery">
            <h4>Delivery Information</h4>
            <p><strong>Address:</strong> ${order.delivery ? order.delivery.address : 'N/A'}</p>
            <p><strong>City:</strong> ${order.delivery ? order.delivery.city : 'N/A'}</p>
            <p><strong>Pincode:</strong> ${order.delivery ? order.delivery.pincode : 'N/A'}</p>
          </div>
        </div>
        
        <div class="order-items">
          <h4>Order Items</h4>
          <table class="order-items-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items ? order.items.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.quantity}</td>
                  <td>₹${item.price}</td>
                  <td>₹${item.price * item.quantity}</td>
                </tr>
              `).join('') : '<tr><td colspan="4">No items</td></tr>'}
            </tbody>
          </table>
        </div>
        
        <div class="order-summary">
          <div class="summary-row">
            <span>Subtotal:</span>
            <span>₹${order.payment ? order.payment.subtotal : 0}</span>
          </div>
          <div class="summary-row">
            <span>Delivery Fee:</span>
            <span>₹${order.payment ? order.payment.deliveryFee : 0}</span>
          </div>
          <div class="summary-row total">
            <span>Total:</span>
            <span>₹${order.payment ? order.payment.total : 0}</span>
          </div>
        </div>
        
        <div class="order-actions">
          <button class="btn btn-primary" onclick="adminDashboard.updateOrderStatus('${order.orderId}')">
            Update Status
          </button>
          <button class="btn btn-secondary" onclick="adminDashboard.printOrder('${order.orderId}')">
            Print Order
          </button>
        </div>
      </div>
    `;

    this.showModal('orderDetailsModal');
  }

  updateOrderStatus(orderId) {
    const order = this.orders.find(o => o.orderId === orderId);
    if (!order) return;

    const newStatus = prompt('Enter new status (pending, confirmed, processing, shipped, delivered, cancelled):', order.status || 'pending');
    
    if (newStatus && ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].includes(newStatus)) {
      const orderIndex = this.orders.findIndex(o => o.orderId === orderId);
      this.orders[orderIndex].status = newStatus;
      
      localStorage.setItem('orders', JSON.stringify(this.orders));
      this.loadOrdersTable();
      this.showNotification(`Order status updated to ${newStatus}`, 'success');
    }
  }

  // Utility Functions
  generateProductId() {
    return 'prod_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  handleImageUpload(file) {
    // In a real application, you would upload to a server
    // For now, we'll use a placeholder or the original filename
    return file.name;
  }

  handleImagePreview(event, previewId) {
    const file = event.target.files[0];
    const preview = document.getElementById(previewId);
    
    if (file) {
      const reader = new FileReader();
      reader.onload = function(e) {
        preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
      };
      reader.readAsDataURL(file);
    } else {
      preview.innerHTML = '';
    }
  }

  getCategoryName(category) {
    const categories = {
      'sweets': 'Traditional Sweets',
      'snacks': 'Snacks',
      'pickles': 'Pickles'
    };
    return categories[category] || category;
  }

  formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
  }

  saveProducts() {
    localStorage.setItem('adminProducts', JSON.stringify(this.products));
  }

  // Filter Functions
  filterProducts() {
    const search = document.getElementById('productSearch').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;
    const status = document.getElementById('statusFilter').value;

    let filteredProducts = this.products;

    if (search) {
      filteredProducts = filteredProducts.filter(product =>
        product.name.toLowerCase().includes(search) ||
        product.description.toLowerCase().includes(search)
      );
    }

    if (category) {
      filteredProducts = filteredProducts.filter(product => product.category === category);
    }

    if (status) {
      filteredProducts = filteredProducts.filter(product => product.status === status);
    }

    // Update table with filtered results
    const tbody = document.getElementById('productsTableBody');
    tbody.innerHTML = filteredProducts.map(product => `
      <tr>
        <td><img src="${product.image}" alt="${product.name}"></td>
        <td>${product.name}</td>
        <td>${this.getCategoryName(product.category)}</td>
        <td>₹${product.price}</td>
        <td><span class="status-badge ${product.status}">${product.status}</span></td>
        <td>${this.formatDate(product.createdDate)}</td>
        <td>
          <div class="action-buttons">
            <button class="action-btn edit" onclick="adminDashboard.editProduct('${product.id}')" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete" onclick="adminDashboard.deleteProduct('${product.id}')" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  filterOrders() {
    const search = document.getElementById('orderSearch').value.toLowerCase();
    const status = document.getElementById('orderStatusFilter').value;

    let filteredOrders = this.orders;

    if (search) {
      filteredOrders = filteredOrders.filter(order =>
        order.orderId.toLowerCase().includes(search) ||
        (order.customer && (order.customer.firstName + ' ' + order.customer.lastName).toLowerCase().includes(search))
      );
    }

    if (status) {
      filteredOrders = filteredOrders.filter(order => (order.status || 'pending') === status);
    }

    // Update table with filtered results
    const tbody = document.getElementById('ordersTableBody');
    tbody.innerHTML = filteredOrders
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .map(order => `
        <tr>
          <td>${order.orderId}</td>
          <td>${order.customer ? order.customer.firstName + ' ' + order.customer.lastName : 'Unknown'}</td>
          <td>${order.items ? order.items.length : 0} items</td>
          <td>₹${order.payment ? order.payment.total : 0}</td>
          <td><span class="status-badge ${order.status || 'pending'}">${order.status || 'pending'}</span></td>
          <td>${this.formatDate(order.timestamp)}</td>
          <td>
            <div class="action-buttons">
              <button class="action-btn view" onclick="adminDashboard.viewOrder('${order.orderId}')" title="View Details">
                <i class="fas fa-eye"></i>
              </button>
              <button class="action-btn edit" onclick="adminDashboard.updateOrderStatus('${order.orderId}')" title="Update Status">
                <i class="fas fa-edit"></i>
              </button>
            </div>
          </td>
        </tr>
      `).join('');
  }

  filterCustomers() {
    const search = document.getElementById('customerSearch').value.toLowerCase();

    let filteredCustomers = this.customers;

    if (search) {
      filteredCustomers = filteredCustomers.filter(customer =>
        customer.name.toLowerCase().includes(search) ||
        customer.email.toLowerCase().includes(search) ||
        customer.phone.includes(search)
      );
    }

    // Update table with filtered results
    const tbody = document.getElementById('customersTableBody');
    tbody.innerHTML = filteredCustomers.map(customer => `
      <tr>
        <td>${customer.name}</td>
        <td>${customer.email}</td>
        <td>${customer.phone}</td>
        <td>${customer.totalOrders}</td>
        <td>₹${customer.totalSpent}</td>
        <td>${this.formatDate(customer.lastOrder)}</td>
        <td>
          <div class="action-buttons">
            <button class="action-btn view" onclick="adminDashboard.viewCustomer('${customer.email}')" title="View Details">
              <i class="fas fa-eye"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  // Settings
  handleGeneralSettings() {
    const formData = new FormData(document.getElementById('generalSettingsForm'));
    
    const settings = {
      siteName: formData.get('siteName'),
      siteEmail: formData.get('siteEmail'),
      sitePhone: formData.get('sitePhone'),
      deliveryFee: parseFloat(formData.get('deliveryFee'))
    };

    localStorage.setItem('adminSettings', JSON.stringify(settings));
    this.showNotification('Settings saved successfully!', 'success');
  }

  handlePasswordChange() {
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (!currentPassword || !newPassword || !confirmPassword) {
      this.showNotification('Please fill in all password fields', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      this.showNotification('New passwords do not match', 'error');
      return;
    }

    if (newPassword.length < 6) {
      this.showNotification('Password must be at least 6 characters long', 'error');
      return;
    }

    // In a real application, you would verify the current password
    this.showNotification('Password updated successfully!', 'success');
    document.getElementById('adminAccountForm').reset();
  }

  // Modal Functions
  showModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
    document.body.style.overflow = 'hidden';
  }

  closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    document.body.style.overflow = 'auto';
  }

  // Notification System
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `admin-message ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle';
    
    notification.innerHTML = `
      <i class="fas ${icon}"></i>
      <span>${message}</span>
    `;

    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      min-width: 300px;
      animation: slideInRight 0.3s ease-out;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = 'slideOutRight 0.3s ease-in';
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 300);
    }, 4000);
  }

  // Export Functions
  exportOrders() {
    const csvContent = this.generateOrdersCSV();
    this.downloadCSV(csvContent, 'orders.csv');
    this.showNotification('Orders exported successfully!', 'success');
  }

  generateOrdersCSV() {
    const headers = ['Order ID', 'Customer Name', 'Email', 'Phone', 'Total Amount', 'Status', 'Order Date'];
    const rows = this.orders.map(order => [
      order.orderId,
      order.customer ? order.customer.firstName + ' ' + order.customer.lastName : 'Unknown',
      order.customer ? order.customer.email : 'N/A',
      order.customer ? order.customer.phone : 'N/A',
      order.payment ? order.payment.total : 0,
      order.status || 'pending',
      this.formatDate(order.timestamp)
    ]);

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }

  downloadCSV(content, filename) {
    const blob = new Blob([content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  // Auto-refresh functionality
  startAutoRefresh() {
    // Refresh data every 30 seconds
    setInterval(() => {
      this.refreshData();
    }, 30000);

    // Also refresh when localStorage changes (when new orders are placed)
    window.addEventListener('storage', (e) => {
      if (e.key === 'orders') {
        this.refreshData();
      }
    });

    // Listen for custom events when orders are placed on the same page
    window.addEventListener('orderPlaced', () => {
      this.refreshData();
    });
  }

  refreshData() {
    console.log('Refreshing admin dashboard data...');
    
    // Reload orders from localStorage
    this.orders = JSON.parse(localStorage.getItem('orders')) || [];
    
    // Refresh customers data
    this.customers = this.extractCustomersFromOrders();
    
    // Update current section
    switch (this.currentSection) {
      case 'dashboard':
        this.loadDashboardData();
        break;
      case 'orders':
        this.loadOrdersTable();
        break;
      case 'customers':
        this.loadCustomersTable();
        break;
    }
    
    // Show notification for new orders
    this.checkForNewOrders();
  }

  checkForNewOrders() {
    const lastOrderCount = parseInt(localStorage.getItem('lastOrderCount')) || 0;
    const currentOrderCount = this.orders.length;
    
    if (currentOrderCount > lastOrderCount) {
      const newOrdersCount = currentOrderCount - lastOrderCount;
      this.showNotification(`${newOrdersCount} new order${newOrdersCount > 1 ? 's' : ''} received!`, 'success');
      
      // Play notification sound (optional)
      this.playNotificationSound();
    }
    
    localStorage.setItem('lastOrderCount', currentOrderCount.toString());
  }

  playNotificationSound() {
    // Create a simple notification sound
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.log('Could not play notification sound:', error);
    }
  }

  // Enhanced order viewing with real-time updates
  viewOrder(orderId) {
    // Refresh orders data before viewing
    this.orders = JSON.parse(localStorage.getItem('orders')) || [];
    
    const order = this.orders.find(o => o.orderId === orderId);
    if (!order) {
      this.showNotification('Order not found', 'error');
      return;
    }

    const content = document.getElementById('orderDetailsContent');
    content.innerHTML = `
      <div class="order-details">
        <div class="order-header">
          <h3>Order #${order.orderId}</h3>
          <span class="status-badge ${order.status || 'pending'}">${order.status || 'pending'}</span>
          <div class="order-timestamp">
            <small>Placed on: ${this.formatDateTime(order.timestamp)}</small>
          </div>
        </div>
        
        <div class="order-info-grid">
          <div class="order-customer">
            <h4><i class="fas fa-user"></i> Customer Information</h4>
            <p><strong>Name:</strong> ${order.customer ? order.customer.firstName + ' ' + order.customer.lastName : 'N/A'}</p>
            <p><strong>Email:</strong> ${order.customer ? order.customer.email : 'N/A'}</p>
            <p><strong>Phone:</strong> ${order.customer ? order.customer.phone : 'N/A'}</p>
          </div>
          
          <div class="order-delivery">
            <h4><i class="fas fa-truck"></i> Delivery Information</h4>
            <p><strong>Address:</strong> ${order.delivery ? order.delivery.address : 'N/A'}</p>
            <p><strong>City:</strong> ${order.delivery ? order.delivery.city + ', ' + order.delivery.state : 'N/A'}</p>
            <p><strong>Pincode:</strong> ${order.delivery ? order.delivery.pincode : 'N/A'}</p>
            <p><strong>Instructions:</strong> ${order.delivery && order.delivery.instructions ? order.delivery.instructions : 'None'}</p>
          </div>
        </div>
        
        <div class="order-items">
          <h4><i class="fas fa-shopping-bag"></i> Order Items</h4>
          <table class="order-items-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items ? order.items.map(item => `
                <tr>
                  <td>
                    <div class="item-info">
                      <img src="${item.image}" alt="${item.name}" style="width: 30px; height: 30px; border-radius: 4px; margin-right: 8px;">
                      ${item.name}
                    </div>
                  </td>
                  <td>${item.quantity} kg</td>
                  <td>₹${item.price}</td>
                  <td>₹${item.price * item.quantity}</td>
                </tr>
              `).join('') : '<tr><td colspan="4">No items</td></tr>'}
            </tbody>
          </table>
        </div>
        
        <div class="order-summary">
          <div class="summary-row">
            <span>Subtotal:</span>
            <span>₹${order.payment ? order.payment.subtotal : 0}</span>
          </div>
          <div class="summary-row">
            <span>Delivery Fee:</span>
            <span>₹${order.payment ? order.payment.deliveryFee : 0}</span>
          </div>
          <div class="summary-row total">
            <span><strong>Total:</strong></span>
            <span><strong>₹${order.payment ? order.payment.total : 0}</strong></span>
          </div>
          <div class="summary-row">
            <span>Payment Method:</span>
            <span>${order.payment ? order.payment.method : 'Cash on Delivery'}</span>
          </div>
        </div>
        
        <div class="order-actions">
          <button class="btn btn-primary" onclick="adminDashboard.updateOrderStatus('${order.orderId}')">
            <i class="fas fa-edit"></i> Update Status
          </button>
          <button class="btn btn-secondary" onclick="adminDashboard.printOrder('${order.orderId}')">
            <i class="fas fa-print"></i> Print Order
          </button>
          <button class="btn btn-warning" onclick="adminDashboard.contactCustomer('${order.customer ? order.customer.phone : ''}')">
            <i class="fas fa-phone"></i> Contact Customer
          </button>
        </div>
      </div>
    `;

    this.showModal('orderDetailsModal');
  }

  // Enhanced date formatting
  formatDateTime(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Contact customer functionality
  contactCustomer(phoneNumber) {
    if (!phoneNumber || phoneNumber === 'N/A') {
      this.showNotification('No phone number available for this customer', 'error');
      return;
    }
    
    // Open phone dialer or WhatsApp
    const choice = confirm('Contact customer via:\nOK = Phone Call\nCancel = WhatsApp');
    
    if (choice) {
      window.open(`tel:${phoneNumber}`);
    } else {
      window.open(`https://wa.me/91${phoneNumber.replace(/\D/g, '')}?text=Hello! This is regarding your order from Andhra Treats.`);
    }
  }

  // Print order functionality
  printOrder(orderId) {
    const order = this.orders.find(o => o.orderId === orderId);
    if (!order) return;

    // Create a print-friendly version
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Order ${orderId} - Andhra Treats</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .order-info { margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .total { font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Andhra Treats</h1>
            <h2>Order Invoice</h2>
            <p>Order ID: ${order.orderId}</p>
            <p>Date: ${this.formatDateTime(order.timestamp)}</p>
          </div>
          
          <div class="order-info">
            <h3>Customer Details:</h3>
            <p>Name: ${order.customer ? order.customer.firstName + ' ' + order.customer.lastName : 'N/A'}</p>
            <p>Phone: ${order.customer ? order.customer.phone : 'N/A'}</p>
            <p>Email: ${order.customer ? order.customer.email : 'N/A'}</p>
            
            <h3>Delivery Address:</h3>
            <p>${order.delivery ? order.delivery.address + ', ' + order.delivery.city + ' - ' + order.delivery.pincode : 'N/A'}</p>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items ? order.items.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.quantity} kg</td>
                  <td>₹${item.price}</td>
                  <td>₹${item.price * item.quantity}</td>
                </tr>
              `).join('') : ''}
              <tr class="total">
                <td colspan="3">Subtotal:</td>
                <td>₹${order.payment ? order.payment.subtotal : 0}</td>
              </tr>
              <tr class="total">
                <td colspan="3">Delivery Fee:</td>
                <td>₹${order.payment ? order.payment.deliveryFee : 0}</td>
              </tr>
              <tr class="total">
                <td colspan="3"><strong>Total:</strong></td>
                <td><strong>₹${order.payment ? order.payment.total : 0}</strong></td>
              </tr>
            </tbody>
          </table>
          
          <p><strong>Payment Method:</strong> ${order.payment ? order.payment.method : 'Cash on Delivery'}</p>
          <p><strong>Status:</strong> ${order.status || 'Pending'}</p>
        </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
  }

  // Analytics placeholder
  loadAnalytics() {
    // Placeholder for analytics charts
    // In a real application, you would integrate with a charting library like Chart.js
    console.log('Analytics loaded');
  }
}

// Global functions for onclick handlers
function showAddProductModal() {
  adminDashboard.showModal('addProductModal');
}

function closeModal(modalId) {
  adminDashboard.closeModal(modalId);
}

function showSection(section) {
  adminDashboard.showSection(section);
}

function exportOrders() {
  adminDashboard.exportOrders();
}

// Initialize admin dashboard
let adminDashboard;
document.addEventListener('DOMContentLoaded', () => {
  // Wait a bit for authentication check to complete
  setTimeout(() => {
    adminDashboard = new AdminDashboard();
  }, 100);
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from {
      opacity: 0;
      transform: translateX(100%);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes slideOutRight {
    from {
      opacity: 1;
      transform: translateX(0);
    }
    to {
      opacity: 0;
      transform: translateX(100%);
    }
  }

  .order-details {
    max-width: 100%;
  }

  .order-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 25px;
    padding-bottom: 15px;
    border-bottom: 2px solid #f0f0f0;
  }

  .order-info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 25px;
    margin-bottom: 25px;
  }

  .order-customer, .order-delivery {
    background: #f8f9fa;
    padding: 20px;
    border-radius: 12px;
  }

  .order-customer h4, .order-delivery h4 {
    margin: 0 0 15px 0;
    color: #2c3e50;
    font-size: 1.1rem;
  }

  .order-items-table {
    width: 100%;
    border-collapse: collapse;
    margin: 15px 0;
  }

  .order-items-table th,
  .order-items-table td {
    padding: 12px;
    text-align: left;
    border-bottom: 1px solid #f0f0f0;
  }

  .order-items-table th {
    background: #f8f9fa;
    font-weight: 600;
  }

  .order-summary {
    background: #f8f9fa;
    padding: 20px;
    border-radius: 12px;
    margin: 25px 0;
  }

  .summary-row {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
  }

  .summary-row.total {
    border-top: 2px solid #81C784;
    margin-top: 10px;
    padding-top: 15px;
    font-weight: 700;
    font-size: 1.1rem;
    color: #2c3e50;
  }

  .order-actions {
    display: flex;
    gap: 15px;
    justify-content: center;
    margin-top: 25px;
  }

  @media (max-width: 768px) {
    .order-info-grid {
      grid-template-columns: 1fr;
      gap: 15px;
    }
    
    .order-actions {
      flex-direction: column;
    }
  }
`;
document.head.appendChild(style);