// Enhanced Order Page JavaScript with Full Functionality
class EnhancedOrderSystem {
  constructor() {
    this.cart = JSON.parse(localStorage.getItem('orderCart')) || [];
    this.products = {
      'putharekulu': { name: 'Sugar Putharekulu', price: 250, category: 'sweets', image: 'Sugar Putharekulu.png' },
      'kaja': { name: 'Madatha Kaja', price: 180, category: 'sweets', image: 'kaja.jpg' },
      'thandra': { name: 'Mamadi Thandra', price: 120, category: 'sweets', image: 'Tandra.png' },
      'pickle': { name: 'Andhra Mixed Pickle', price: 150, category: 'pickles', image: 'pickle.jpg' },
      'ghee-putharekulu': { name: 'Ghee Putharekulu', price: 300, category: 'sweets', image: 'Sugar Putharekulu.png' },
      'mango-pickle': { name: 'Andhra Mango Pickle', price: 180, category: 'pickles', image: 'pickle.jpg' }
    };
    
    // Initialize OTP service
    this.otpService = new OTPService();
    this.init();
  }

  init() {
    this.bindEvents();
    this.updateCartDisplay();
    this.updateCartCount();
    console.log('Enhanced Order System initialized');
  }

  bindEvents() {
    // Quantity selector events
    document.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const isPlus = btn.classList.contains('plus');
        const input = btn.parentElement.querySelector('.qty-input');
        let value = parseInt(input.value) || 1;
        
        if (isPlus) {
          value = Math.min(value + 1, 10);
        } else {
          value = Math.max(value - 1, 1);
        }
        
        input.value = value;
        this.animateButton(btn);
      });
    });

    // Add to cart events
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const card = btn.closest('.product-card');
        this.addToCart(card);
      });
    });

    // Cart item events (using event delegation)
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('cart-qty-btn')) {
        this.updateCartItemQuantity(e.target);
      }
      if (e.target.classList.contains('cart-item-remove') || e.target.closest('.cart-item-remove')) {
        const removeBtn = e.target.classList.contains('cart-item-remove') ? e.target : e.target.closest('.cart-item-remove');
        this.removeFromCart(removeBtn.dataset.productId);
      }
    });

    // Checkout events
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        this.openCheckoutModal();
      });
    }

    // Modal events
    const modalClose = document.getElementById('modalClose');
    if (modalClose) {
      modalClose.addEventListener('click', () => {
        this.closeModal('checkoutModal');
      });
    }

    const cancelOrder = document.getElementById('cancelOrder');
    if (cancelOrder) {
      cancelOrder.addEventListener('click', () => {
        this.closeModal('checkoutModal');
      });
    }

    // Form submission
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
      checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.processOrder();
      });
    }

    // Success modal events
    const continueBtn = document.getElementById('continueShoppingBtn');
    if (continueBtn) {
      continueBtn.addEventListener('click', () => {
        this.closeModal('successModal');
        window.location.href = 'index.html';
      });
    }
  }

  addToCart(productCard) {
    const productId = productCard.dataset.product;
    const productData = this.products[productId];
    
    if (!productData) {
      this.showNotification('Product not found!', 'error');
      return;
    }

    const quantity = parseInt(productCard.querySelector('.qty-input').value) || 1;
    const existingItem = this.cart.find(item => item.id === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.cart.push({
        id: productId,
        name: productData.name,
        price: productData.price,
        quantity: quantity,
        category: productData.category,
        image: productData.image
      });
    }

    this.saveCart();
    this.updateCartDisplay();
    this.updateCartCount();
    this.showCartNotification(productData, quantity);
    
    // Reset quantity to 1 and animate button
    productCard.querySelector('.qty-input').value = 1;
    this.animateButton(productCard.querySelector('.add-to-cart-btn'));
  }

  updateCartItemQuantity(btn) {
    const isPlus = btn.textContent.trim() === '+';
    const cartItem = btn.closest('.cart-item');
    const productId = cartItem.dataset.productId;
    const item = this.cart.find(item => item.id === productId);

    if (item) {
      if (isPlus) {
        item.quantity = Math.min(item.quantity + 1, 10);
      } else {
        item.quantity = Math.max(item.quantity - 1, 1);
      }

      this.saveCart();
      this.updateCartDisplay();
      this.updateCartCount();
      this.animateButton(btn);
    }
  }

  removeFromCart(productId) {
    const itemIndex = this.cart.findIndex(item => item.id === productId);
    if (itemIndex > -1) {
      const itemName = this.cart[itemIndex].name;
      this.cart.splice(itemIndex, 1);
      this.saveCart();
      this.updateCartDisplay();
      this.updateCartCount();
      this.showNotification(`${itemName} removed from cart`, 'info');
    }
  }

  updateCartDisplay() {
    const cartItemsContainer = document.getElementById('cartItems');
    const emptyCart = document.getElementById('emptyCart');
    const cartSummary = document.getElementById('cartSummary');

    if (!cartItemsContainer) return;

    if (this.cart.length === 0) {
      cartItemsContainer.innerHTML = '';
      if (emptyCart) emptyCart.style.display = 'block';
      if (cartSummary) cartSummary.style.display = 'none';
      return;
    }

    if (emptyCart) emptyCart.style.display = 'none';
    if (cartSummary) cartSummary.style.display = 'block';

    cartItemsContainer.innerHTML = this.cart.map(item => `
      <div class="cart-item" data-product-id="${item.id}">
        <img src="${item.image}" alt="${item.name}" loading="lazy">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">₹${item.price}/kg</div>
          <div class="cart-item-category">${item.category === 'pickles' ? '12% GST' : '5% GST'}</div>
        </div>
        <div class="cart-item-quantity">
          <button class="cart-qty-btn">-</button>
          <span class="cart-qty-display">${item.quantity}</span>
          <button class="cart-qty-btn">+</button>
        </div>
        <button class="cart-item-remove" data-product-id="${item.id}">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `).join('');

    this.updateCartSummary();
  }

  updateCartSummary() {
    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Calculate GST based on product category
    let gstAmount = 0;
    this.cart.forEach(item => {
      const itemTotal = item.price * item.quantity;
      if (item.category === 'pickles') {
        gstAmount += itemTotal * 0.12; // 12% GST for pickles
      } else {
        gstAmount += itemTotal * 0.05; // 5% GST for sweets
      }
    });
    
    const total = subtotal + gstAmount; // Free delivery

    const subtotalEl = document.getElementById('subtotal');
    const gstEl = document.getElementById('gstAmount');
    const totalEl = document.getElementById('total');

    if (subtotalEl) subtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
    if (gstEl) gstEl.textContent = `₹${gstAmount.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `₹${total.toFixed(2)}`;
  }

  updateCartCount() {
    const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElement = document.getElementById('cartCount');
    
    if (cartCountElement) {
      cartCountElement.textContent = `${totalItems} items`;
      cartCountElement.classList.add('updated');
      setTimeout(() => {
        cartCountElement.classList.remove('updated');
      }, 600);
    }
  }

  openCheckoutModal() {
    if (this.cart.length === 0) {
      this.showNotification('Your cart is empty!', 'error');
      return;
    }

    const modal = document.getElementById('checkoutModal');
    if (modal) {
      modal.classList.add('show');
      document.body.style.overflow = 'hidden';
    }
  }

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('show');
      document.body.style.overflow = 'auto';
    }
  }

  async processOrder() {
    const formData = new FormData(document.getElementById('checkoutForm'));
    
    // Validate required fields
    const requiredFields = ['customerName', 'customerPhone', 'deliveryAddress', 'deliveryCity', 'deliveryPincode'];
    for (const field of requiredFields) {
      if (!formData.get(field)?.trim()) {
        this.showNotification(`Please fill in ${field.replace('customer', '').replace('delivery', '')}`, 'error');
        return;
      }
    }

    // Validate phone number
    const phone = formData.get('customerPhone');
    if (!/^\d{10}$/.test(phone)) {
      this.showNotification('Please enter a valid 10-digit phone number', 'error');
      return;
    }

    // Validate pincode
    const pincode = formData.get('deliveryPincode');
    if (!/^\d{6}$/.test(pincode)) {
      this.showNotification('Please enter a valid 6-digit pincode', 'error');
      return;
    }

    // Calculate totals
    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let gstAmount = 0;
    this.cart.forEach(item => {
      const itemTotal = item.price * item.quantity;
      gstAmount += item.category === 'pickles' ? itemTotal * 0.12 : itemTotal * 0.05;
    });
    const total = subtotal + gstAmount;

    // Create order object
    const order = {
      orderId: 'AT' + Date.now(),
      customer: {
        name: formData.get('customerName'),
        phone: formData.get('customerPhone'),
        email: formData.get('customerEmail') || '',
        address: formData.get('deliveryAddress'),
        city: formData.get('deliveryCity'),
        pincode: formData.get('deliveryPincode')
      },
      items: [...this.cart],
      delivery: {
        time: formData.get('deliveryTime'),
        instructions: formData.get('specialInstructions') || ''
      },
      payment: {
        method: 'cod',
        subtotal: subtotal,
        gst: gstAmount,
        deliveryFee: 0,
        total: total
      },
      status: 'pending',
      orderDate: new Date().toISOString(),
      estimatedDelivery: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    };

    // Close checkout modal and start OTP verification
    this.closeModal('checkoutModal');
    this.startOTPVerification(order);
  }

  async startOTPVerification(orderData) {
    try {
      // Store order data for later use
      this.pendingOrderData = orderData;
      
      // Show OTP verification modal
      this.showOTPModal(orderData);
      
      // Show loading state
      this.showNotification('Sending OTP...', 'info');
      
      // Send OTP using the OTP service
      const result = await this.otpService.sendOTP(orderData.customer.phone);
      
      if (result.success) {
        this.showNotification(result.message, 'success');
        // Start OTP timer
        this.startOTPTimer();
      } else {
        this.showNotification(result.message, 'error');
        this.closeOTPModal();
      }
      
    } catch (error) {
      console.error('Error starting OTP verification:', error);
      this.showNotification('Failed to send OTP. Please try again.', 'error');
      this.closeOTPModal();
    }
  }

  showOTPModal(orderData) {
    // Remove existing OTP modal if any
    const existingModal = document.getElementById('otpVerificationModal');
    if (existingModal) {
      existingModal.remove();
    }

    // Create OTP verification modal
    const modal = document.createElement('div');
    modal.id = 'otpVerificationModal';
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h3><i class="fas fa-mobile-alt"></i> Verify Phone Number</h3>
          <button class="modal-close" onclick="enhancedOrderSystem.closeOTPModal()">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="otp-verification">
            <div class="otp-info">
              <p>We've sent a 6-digit verification code to:</p>
              <p class="phone-number"><strong>${orderData.customer.phone}</strong></p>
              <p class="otp-note">Please enter the code below to confirm your order.</p>
            </div>
            
            <div class="otp-input-container">
              <input type="text" id="otpInput" maxlength="6" placeholder="Enter 6-digit OTP" 
                     class="otp-input" autocomplete="one-time-code">
            </div>
            
            <div class="otp-timer">
              <p>Code expires in: <span id="otpTimer">05:00</span></p>
            </div>
            
            <div class="otp-actions">
              <button class="btn btn-secondary" id="resendOTPBtn" onclick="enhancedOrderSystem.resendOTP()" disabled>
                <i class="fas fa-redo"></i> Resend OTP
              </button>
              <button class="btn btn-primary" id="verifyOTPBtn" onclick="enhancedOrderSystem.verifyOTP()">
                <i class="fas fa-check"></i> Verify & Place Order
              </button>
            </div>
            
            <div class="otp-error" id="otpError" style="display: none;"></div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';

    // Focus on OTP input
    setTimeout(() => {
      document.getElementById('otpInput').focus();
    }, 300);
  }

  generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  startOTPTimer() {
    const timerElement = document.getElementById('otpTimer');
    const resendBtn = document.getElementById('resendOTPBtn');
    
    if (!timerElement) return;

    const updateTimer = () => {
      const remaining = this.otpService.getRemainingTime();
      const minutes = Math.floor(remaining / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);
      
      timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      
      if (remaining <= 0) {
        timerElement.textContent = '00:00';
        if (resendBtn) {
          resendBtn.disabled = false;
          resendBtn.innerHTML = '<i class="fas fa-redo"></i> Resend OTP';
        }
        clearInterval(this.otpTimerInterval);
      }
    };

    updateTimer();
    this.otpTimerInterval = setInterval(updateTimer, 1000);
  }

  async resendOTP() {
    if (!this.pendingOrderData) return;
    
    // Show loading state
    const resendBtn = document.getElementById('resendOTPBtn');
    if (resendBtn) {
      resendBtn.disabled = true;
      resendBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    }
    
    // Send new OTP using the OTP service
    const result = await this.otpService.sendOTP(this.pendingOrderData.customer.phone);
    
    if (result.success) {
      this.showNotification('New OTP sent successfully', 'success');
    } else {
      this.showNotification('Failed to send new OTP. Please try again.', 'error');
    }
    
    // Restart timer
    this.startOTPTimer();
    
    // Reset resend button
    if (resendBtn) {
      resendBtn.innerHTML = '<i class="fas fa-redo"></i> Resend OTP';
    }
  }

  async verifyOTP() {
    const otpInput = document.getElementById('otpInput');
    
    if (!otpInput || !this.pendingOrderData) return;
    
    const enteredOTP = otpInput.value.trim();
    
    // Verify OTP using the OTP service
    const verificationResult = this.otpService.verifyOTP(enteredOTP);
    
    if (!verificationResult.success) {
      this.showOTPError(verificationResult.message);
      return;
    }
    
    // OTP verified successfully
    this.showNotification('Phone number verified successfully!', 'success');
    this.closeOTPModal();
    
    // Complete the order
    await this.completeOrder(this.pendingOrderData);
  }

  showOTPError(message) {
    const otpError = document.getElementById('otpError');
    if (otpError) {
      otpError.textContent = message;
      otpError.style.display = 'block';
      setTimeout(() => {
        otpError.style.display = 'none';
      }, 5000);
    }
  }

  closeOTPModal() {
    const modal = document.getElementById('otpVerificationModal');
    if (modal) {
      modal.classList.remove('show');
      document.body.style.overflow = 'auto';
      setTimeout(() => {
        if (document.body.contains(modal)) {
          document.body.removeChild(modal);
        }
      }, 300);
    }
    
    // Clear timer
    if (this.otpTimerInterval) {
      clearInterval(this.otpTimerInterval);
    }
  }

  async completeOrder(order) {
    try {
      // Save order locally
      const orders = JSON.parse(localStorage.getItem('orders')) || [];
      orders.push(order);
      localStorage.setItem('orders', JSON.stringify(orders));

      // Sync to cloud if available
      if (window.cloudOrderManager) {
        await window.cloudOrderManager.syncOrderToCloud(order);
      }

      // Show success modal
      this.showSuccessModal(order);
      
      // Clear cart
      this.cart = [];
      this.saveCart();
      this.updateCartDisplay();
      this.updateCartCount();

      // Reset form
      const checkoutForm = document.getElementById('checkoutForm');
      if (checkoutForm) {
        checkoutForm.reset();
      }

    } catch (error) {
      console.error('Order completion error:', error);
      this.showNotification('Order processing failed. Please try again.', 'error');
    }
  }

  showSuccessModal(order) {
    const orderIdEl = document.getElementById('orderIdDisplay');
    const orderTotalEl = document.getElementById('orderTotalDisplay');
    const successModal = document.getElementById('successModal');

    if (orderIdEl) orderIdEl.textContent = order.orderId;
    if (orderTotalEl) orderTotalEl.textContent = `₹${order.payment.total.toFixed(2)}`;
    if (successModal) successModal.classList.add('show');
  }

  saveCart() {
    localStorage.setItem('orderCart', JSON.stringify(this.cart));
  }

  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
      <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
      <span>${message}</span>
      <div class="notification-progress"></div>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.classList.add('show');
    }, 100);

    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 300);
    }, 3000);
  }

  showCartNotification(productData, quantity) {
    const notification = document.createElement('div');
    notification.className = 'notification cart-notification success';
    
    // Create enhanced cart notification with product image and details
    notification.innerHTML = `
      <img src="${productData.image}" alt="${productData.name}" class="product-thumb">
      <div class="notification-content">
        <div class="product-name">${productData.name}</div>
        <div class="product-details">Qty: ${quantity} • ₹${productData.price}/kg • Added to cart</div>
      </div>
      <i class="fas fa-check-circle"></i>
      <div class="notification-progress"></div>
    `;

    document.body.appendChild(notification);

    // Play a subtle sound effect (optional)
    this.playAddToCartSound();

    setTimeout(() => {
      notification.classList.add('show');
    }, 100);

    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 300);
    }, 3500); // Slightly longer duration for cart notifications
  }

  playAddToCartSound() {
    // Create a subtle success sound for better UX
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      // Create a pleasant chime sound
      const oscillator1 = audioContext.createOscillator();
      const oscillator2 = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator1.connect(gainNode);
      oscillator2.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Set frequencies for a pleasant chord
      oscillator1.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
      oscillator2.frequency.setValueAtTime(659.25, audioContext.currentTime); // E5
      
      oscillator1.type = 'sine';
      oscillator2.type = 'sine';
      
      // Set volume envelope
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator1.start(audioContext.currentTime);
      oscillator2.start(audioContext.currentTime);
      oscillator1.stop(audioContext.currentTime + 0.3);
      oscillator2.stop(audioContext.currentTime + 0.3);
      
    } catch (error) {
      // Silently fail if audio context is not available
      console.log('Audio context not available for sound effects');
    }
  }



  animateButton(btn) {
    btn.style.transform = 'scale(0.95)';
    setTimeout(() => {
      btn.style.transform = 'scale(1)';
    }, 150);
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.enhancedOrderSystem = new EnhancedOrderSystem();
  console.log('Enhanced Order System loaded');
});