class UserApp {
    constructor() {
        this.apiBaseUrl = 'http://localhost:5000/api';
        this.auth = auth;
        this.init();
    }

    init() {
        this.checkPage();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Category filter
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.loadProducts(e.target.value);
            });
        }

        // Search input
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchProducts(e.target.value);
            });
        }

        // Checkout button
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => this.checkout());
        }
    }

    checkPage() {
        const currentPath = window.location.pathname;
        
        if (currentPath.includes('dashboard.html')) {
            this.loadProducts();
            this.updateCartCount();
        } else if (currentPath.includes('product.html')) {
            this.loadProductDetails();
            this.updateCartCount();
        } else if (currentPath.includes('index.html')) {
            this.loadFeaturedProducts();
            this.updateCartCount();
        } else if (currentPath.includes('cart.html')) {
            this.loadCart();
            this.updateCartCount();
        } else if (currentPath.includes('orders.html')) {
            this.loadOrders();
            this.updateCartCount();
        } else if (currentPath.includes('checkout.html')) {
            this.loadCheckout();
            this.updateCartCount();
        }
    }
    

    async loadProducts(category = '') {
        try {
            let url = `${this.apiBaseUrl}/products?limit=20`;
            if (category) {
                url += `&category=${category}`;
            }
            
            const response = await fetch(url);
            const data = await response.json();
            
            if (data.success) {
                this.displayProducts(data.products);
            } else {
                this.showNotification('Error loading products', 'error');
            }
        } catch (error) {
            console.error('Error loading products:', error);
            // Fallback to sample products if API is down
            this.loadSampleProducts();
        }
    }

    loadSampleProducts() {
        const sampleProducts = [
            {
                _id: '1',
                name: 'Wireless Bluetooth Headphones',
                description: 'High-quality wireless headphones with noise cancellation',
                price: 99.99,
                category: 'Electronics',
                image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
                stock: 50
            },
            {
                _id: '2',
                name: 'Smart Watch Series 5',
                description: 'Latest smart watch with health monitoring',
                price: 299.99,
                category: 'Electronics',
                image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
                stock: 25
            },
            {
                _id: '3',
                name: 'Premium Cotton T-Shirt',
                description: '100% cotton t-shirt with comfortable fit',
                price: 24.99,
                category: 'Clothing',
                image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
                stock: 100
            },
            {
                _id: '4',
                name: 'Professional Cookware Set',
                description: '10-piece stainless steel cookware set',
                price: 199.99,
                category: 'Home',
                image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
                stock: 30
            }
        ];
        
        this.displayProducts(sampleProducts);
    }

    displayProducts(products) {
        const productsGrid = document.getElementById('productsGrid') || 
                           document.getElementById('featuredProducts');
        
        if (!productsGrid) return;

        if (products.length === 0) {
            productsGrid.innerHTML = '<p class="no-products">No products found.</p>';
            return;
        }

        let html = '';
        products.forEach(product => {
            html += `
                <div class="product-card">
                    <img src="${product.image || 'https://via.placeholder.com/400x300'}" 
                         alt="${product.name}" class="product-image">
                    <div class="product-info">
                        <h3 class="product-title">${product.name}</h3>
                        <p class="product-description">${product.description.substring(0, 100)}...</p>
                        <div class="product-price">$${product.price.toFixed(2)}</div>
                        <div class="product-stock">${product.stock} in stock</div>
                        <div class="product-actions">
                            <button onclick="userApp.viewProduct('${product._id}')" class="btn">View Details</button>
                            <button onclick="userApp.addToCart('${product._id}')" class="btn btn-success">
                                <i class="fas fa-cart-plus"></i> Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });

        productsGrid.innerHTML = html;
    }

    async loadFeaturedProducts() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/products?limit=4`);
            const data = await response.json();
            
            if (data.success && data.products.length > 0) {
                this.displayProducts(data.products);
            } else {
                // Fallback to sample products
                this.loadSampleProducts();
            }
        } catch (error) {
            console.error('Error loading featured products:', error);
            this.loadSampleProducts();
        }
    }

    async viewProduct(productId) {
        window.location.href = `product.html?id=${productId}`;
    }

    async loadProductDetails() {
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const productId = urlParams.get('id');
            
            if (!productId) {
                window.location.href = 'dashboard.html';
                return;
            }
            
            const response = await fetch(`${this.apiBaseUrl}/products/${productId}`);
            const data = await response.json();
            
            if (data.success) {
                this.displayProductDetails(data.product);
            } else {
                this.showNotification('Product not found', 'error');
                window.location.href = 'dashboard.html';
            }
        } catch (error) {
            console.error('Error loading product details:', error);
        }
    }

    displayProductDetails(product) {
        const productDetails = document.getElementById('productDetails');
        if (!productDetails) return;

        const html = `
            <div class="product-detail">
                <img src="${product.image || 'https://via.placeholder.com/400x300'}" 
                     alt="${product.name}" class="product-detail-image">
                <div class="product-detail-info">
                    <h1>${product.name}</h1>
                    <p class="product-detail-category">${product.category}</p>
                    <p class="product-detail-description">${product.description}</p>
                    <div class="product-detail-price">$${product.price.toFixed(2)}</div>
                    <div class="product-stock">${product.stock} in stock</div>
                    <div class="product-actions">
                        <button onclick="userApp.addToCart('${product._id}')" class="btn btn-success">
                            <i class="fas fa-cart-plus"></i> Add to Cart
                        </button>
                        <button onclick="window.history.back()" class="btn">Back to Products</button>
                    </div>
                </div>
            </div>
        `;

        productDetails.innerHTML = html;
    }

    async addToCart(productId) {
        if (!this.auth.isAuthenticated()) {
            alert('Please login to add items to cart');
            window.location.href = 'login.html';
            return;
        }

        // Get cart from localStorage
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        // Check if product already in cart
        const existingItem = cart.find(item => item.productId === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                productId: productId,
                quantity: 1,
                addedAt: new Date().toISOString()
            });
        }
        
        // Save cart to localStorage
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Update cart count
        this.updateCartCount();
        
        // Show success message
        this.showNotification('Product added to cart!');
    }

    updateCartCount() {
        const cartCountElements = document.querySelectorAll('#cartCount');
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        cartCountElements.forEach(element => {
            element.textContent = totalItems;
        });
    }

    async loadCart() {
        const cartItemsContainer = document.getElementById('cartItems');
        const subtotalElement = document.getElementById('subtotal');
        const cartTotalElement = document.getElementById('cartTotal');
        
        if (!cartItemsContainer) return;

        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
            if (subtotalElement) subtotalElement.textContent = '$0.00';
            if (cartTotalElement) cartTotalElement.textContent = '$0.00';
            return;
        }

        let subtotal = 0;
        let html = '';
        
        for (const item of cart) {
            try {
                const response = await fetch(`${this.apiBaseUrl}/products/${item.productId}`);
                const data = await response.json();
                
                if (data.success) {
                    const product = data.product;
                    const itemTotal = product.price * item.quantity;
                    subtotal += itemTotal;
                    
                    html += `
                        <div class="cart-item">
                            <img src="${product.image || 'https://via.placeholder.com/100x100'}" 
                                 alt="${product.name}">
                            <div class="cart-item-details">
                                <h3>${product.name}</h3>
                                <p>$${product.price.toFixed(2)} each</p>
                                <div class="cart-item-quantity">
                                    <button onclick="userApp.updateCartQuantity('${item.productId}', ${item.quantity - 1})" 
                                            class="quantity-btn">-</button>
                                    <span>${item.quantity}</span>
                                    <button onclick="userApp.updateCartQuantity('${item.productId}', ${item.quantity + 1})" 
                                            class="quantity-btn">+</button>
                                </div>
                            </div>
                            <div class="cart-item-total">
                                $${itemTotal.toFixed(2)}
                            </div>
                            <button onclick="userApp.removeFromCart('${item.productId}')" 
                                    class="btn btn-danger">Remove</button>
                        </div>
                    `;
                }
            } catch (error) {
                console.error('Error loading product:', error);
            }
        }

        cartItemsContainer.innerHTML = html;
        
        if (subtotalElement) subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
        if (cartTotalElement) cartTotalElement.textContent = `$${(subtotal + 5).toFixed(2)}`;
    }

    async updateCartQuantity(productId, newQuantity) {
        if (newQuantity < 1) {
            this.removeFromCart(productId);
            return;
        }
        
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        const itemIndex = cart.findIndex(item => item.productId === productId);
        
        if (itemIndex > -1) {
            cart[itemIndex].quantity = newQuantity;
            localStorage.setItem('cart', JSON.stringify(cart));
            this.loadCart();
            this.updateCartCount();
        }
    }

    removeFromCart(productId) {
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        cart = cart.filter(item => item.productId !== productId);
        localStorage.setItem('cart', JSON.stringify(cart));
        this.loadCart();
        this.updateCartCount();
    }

    async checkout() {
        if (!this.auth.isAuthenticated()) {
            alert('Please login to checkout');
            window.location.href = 'login.html';
            return;
        }

        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        if (cart.length === 0) {
            alert('Your cart is empty');
            return;
        }

        window.location.href = 'checkout.html';
    }

    async loadOrders() {
        if (!this.auth.isAuthenticated()) {
            window.location.href = 'login.html';
            return;
        }

        try {
            const response = await fetch(`${this.apiBaseUrl}/orders/myorders`, {
                headers: {
                    'Authorization': `Bearer ${auth.getToken()}`
                }
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.displayOrders(data.orders);
            } else {
                this.displayOrders([]);
            }
        } catch (error) {
            console.error('Error loading orders:', error);
            this.displayOrders([]);
        }
    }

    displayOrders(orders) {
        const ordersList = document.getElementById('ordersList');
        if (!ordersList) return;

        if (orders.length === 0) {
            ordersList.innerHTML = '<p class="no-orders">No orders found.</p>';
            return;
        }

        let html = '';
        orders.forEach(order => {
            const orderDate = new Date(order.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            
            let itemsHtml = '';
            order.orderItems.forEach(item => {
                itemsHtml += `
                    <div class="order-item">
                        <span>${item.name} x ${item.quantity}</span>
                        <span>$${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                `;
            });

            html += `
                <div class="order-card">
                    <div class="order-header">
                        <h3>Order #${order._id.substring(0, 8)}</h3>
                        <span class="order-date">${orderDate}</span>
                    </div>
                    <div class="order-items">
                        ${itemsHtml}
                    </div>
                    <div class="order-footer">
                        <div class="order-total">Total: $${order.totalPrice.toFixed(2)}</div>
                        <div class="order-status status-${order.status.toLowerCase()}">${order.status}</div>
                    </div>
                </div>
            `;
        });

        ordersList.innerHTML = html;
    }
    
    async loadCheckout() {
        const orderItems = document.getElementById('orderItems');
        const orderSubtotal = document.getElementById('orderSubtotal');
        const orderTotal = document.getElementById('orderTotal');
        
        if (!orderItems) return;

        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        if (cart.length === 0) {
            orderItems.innerHTML = '<p>Your cart is empty.</p>';
            window.location.href = 'cart.html';
            return;
        }

        let subtotal = 0;
        let html = '';
        
        for (const item of cart) {
            try {
                const response = await fetch(`${this.apiBaseUrl}/products/${item.productId}`);
                const data = await response.json();
                
                if (data.success) {
                    const product = data.product;
                    const itemTotal = product.price * item.quantity;
                    subtotal += itemTotal;
                    
                    html += `
                        <div class="order-item">
                            <div class="order-item-name">${product.name} x ${item.quantity}</div>
                            <div class="order-item-price">$${itemTotal.toFixed(2)}</div>
                        </div>
                    `;
                }
            } catch (error) {
                console.error('Error loading product:', error);
            }
        }

        orderItems.innerHTML = html;
        if (orderSubtotal) orderSubtotal.textContent = `$${subtotal.toFixed(2)}`;
        if (orderTotal) orderTotal.textContent = `$${(subtotal + 5).toFixed(2)}`;
    }

    async placeOrder() {
        if (!this.auth.isAuthenticated()) {
            alert('Please login to place an order');
            window.location.href = 'login.html';
            return;
        }

        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        if (cart.length === 0) {
            alert('Your cart is empty');
            return;
        }

        const shippingAddress = {
            street: document.getElementById('address').value,
            city: document.getElementById('city').value,
            state: document.getElementById('state').value,
            zipCode: document.getElementById('zipCode').value,
            country: document.getElementById('country').value
        };

        const orderItems = cart.map(item => ({
            product: item.productId,
            quantity: item.quantity
        }));

        try {
            const response = await fetch(`${this.apiBaseUrl}/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${auth.getToken()}`
                },
                body: JSON.stringify({
                    orderItems,
                    shippingAddress,
                    paymentMethod: 'Cash on Delivery'
                })
            });

            const data = await response.json();
            
            if (data.success) {
                // Clear cart
                localStorage.removeItem('cart');
                this.updateCartCount();
                
                // Show success message
                alert('Order placed successfully!');
                window.location.href = 'orders.html';
            } else {
                alert('Error placing order: ' + data.message);
            }
        } catch (error) {
            console.error('Error placing order:', error);
            alert('Error placing order. Please try again.');
        }
    }

    searchProducts(searchTerm) {
        // This is a basic client-side search
        // In a real app, you would call an API endpoint
        console.log('Searching for:', searchTerm);
    }

    showNotification(message, type = 'success') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        
        // Add styles if not present
        if (!document.querySelector('style#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    padding: 15px 20px;
                    border-radius: 5px;
                    color: white;
                    font-weight: bold;
                    z-index: 10000;
                    animation: slideIn 0.3s ease;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                .notification-success {
                    background: #2ecc71;
                }
                .notification-error {
                    background: #e74c3c;
                }
                @keyframes slideIn {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        // Add to body
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}
// Add this function to your user-app.js
async function placeOrder() {
    if (!auth.isAuthenticated()) {
        alert('Please login to place an order');
        window.location.href = 'login.html';
        return;
    }

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
        alert('Your cart is empty');
        return;
    }

    // Get shipping address from form
    const shippingAddress = {
        street: document.getElementById('address')?.value || '123 Main St',
        city: document.getElementById('city')?.value || 'City',
        state: document.getElementById('state')?.value || 'State',
        zipCode: document.getElementById('zipCode')?.value || '12345',
        country: document.getElementById('country')?.value || 'Country'
    };

    // Prepare order items
    const orderItems = [];
    for (const item of cart) {
        try {
            const response = await fetch(`http://localhost:5000/api/products/${item.productId}`);
            const data = await response.json();
            
            if (data.success) {
                orderItems.push({
                    product: item.productId,
                    quantity: item.quantity
                });
            }
        } catch (error) {
            console.error('Error getting product:', error);
        }
    }

    if (orderItems.length === 0) {
        alert('Could not process order items');
        return;
    }

    try {
        const token = auth.getToken();
        const response = await fetch('http://localhost:5000/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                orderItems,
                shippingAddress,
                paymentMethod: 'Cash on Delivery'
            })
        });

        const data = await response.json();
        
        if (data.success) {
            // Clear cart
            localStorage.removeItem('cart');
            updateCartCount();
            
            // Show success message
            alert('Order placed successfully! Order ID: ' + data.order._id);
            
            // Redirect to orders page
            window.location.href = 'orders.html';
        } else {
            alert('Error placing order: ' + data.message);
        }
    } catch (error) {
        console.error('Error placing order:', error);
        alert('Error placing order. Please try again.');
    }
}

// Update your checkout button to use this function
document.getElementById('checkoutBtn')?.addEventListener('click', placeOrder);

// Create global instance
const userApp = new UserApp();

// Global functions for button clicks
function addToCartGlobal(productId) {
    userApp.addToCart(productId);
}

function viewProductGlobal(productId) {
    userApp.viewProduct(productId);
}

// Add these to window object for inline onclick events
window.userApp = userApp;
window.addToCartGlobal = addToCartGlobal;
window.viewProductGlobal = viewProductGlobal;