class AdminApp {
    constructor() {
        this.apiBaseUrl = 'http://localhost:5000/api';
        this.auth = auth;
        this.init();
    }

    init() {
        this.checkAdminAccess();
        this.setupEventListeners();
        this.loadPageData();
    }

    setupEventListeners() {
        // Logout button
        const logoutBtn = document.getElementById('adminLogout');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (confirm('Are you sure you want to logout?')) {
                    auth.logout();
                }
            });
        }

        // Add product form
        const addProductForm = document.getElementById('addProductForm');
        if (addProductForm) {
            addProductForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addProduct();
            });
        }

        // Search products
        const searchProducts = document.getElementById('searchProducts');
        if (searchProducts) {
            searchProducts.addEventListener('input', (e) => {
                this.searchProducts(e.target.value);
            });
        }

        // Search customers
        const searchCustomers = document.getElementById('searchCustomers');
        if (searchCustomers) {
            searchCustomers.addEventListener('input', (e) => {
                this.searchCustomers(e.target.value);
            });
        }

        // Order status filter
        const statusFilter = document.getElementById('statusFilter');
        if (statusFilter) {
            statusFilter.addEventListener('change', (e) => {
                this.filterOrders(e.target.value);
            });
        }
    }

    checkAdminAccess() {
        if (!this.auth.isAuthenticated() || !this.auth.isUserAdmin()) {
            window.location.href = 'login.html';
        }
    }

    loadPageData() {
        const currentPath = window.location.pathname;
        
        if (currentPath.includes('dashboard.html')) {
            this.loadDashboardData();
        } else if (currentPath.includes('view-products.html')) {
            this.loadProducts();
        } else if (currentPath.includes('view-orders.html')) {
            this.loadOrders();
        } else if (currentPath.includes('view-customers.html')) {
            this.loadCustomers();
        }
    }

    async loadDashboardData() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/admin/dashboard/stats`, {
                headers: {
                    'Authorization': `Bearer ${this.auth.getToken()}`
                }
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.displayDashboardStats(data.stats);
                this.displayRecentOrders(data.recentOrders || []);
            } else {
                this.showNotification('Error loading dashboard data', 'error');
            }
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.displaySampleDashboardData();
        }
    }

    displayDashboardStats(stats) {
        const statsContainer = document.getElementById('dashboardStats');
        if (!statsContainer) return;

        const html = `
            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-users"></i>
                </div>
                <div class="stat-content">
                    <h3>Total Customers</h3>
                    <div class="stat-value">${stats.totalCustomers?.toLocaleString() || 0}</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-shopping-cart"></i>
                </div>
                <div class="stat-content">
                    <h3>Total Orders</h3>
                    <div class="stat-value">${stats.totalOrders?.toLocaleString() || 0}</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-dollar-sign"></i>
                </div>
                <div class="stat-content">
                    <h3>Total Revenue</h3>
                    <div class="stat-value">$${stats.totalRevenue?.toLocaleString('en-US', { 
                        minimumFractionDigits: 2, 
                        maximumFractionDigits: 2 
                    }) || '0.00'}</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-chart-line"></i>
                </div>
                <div class="stat-content">
                    <h3>Today's Orders</h3>
                    <div class="stat-value">${stats.todayOrders || 0}</div>
                </div>
            </div>
        `;

        statsContainer.innerHTML = html;
    }

    displayRecentOrders(orders) {
        const ordersContainer = document.getElementById('recentOrders');
        if (!ordersContainer) return;

        if (!orders || orders.length === 0) {
            ordersContainer.innerHTML = '<tr><td colspan="6" class="text-center">No recent orders</td></tr>';
            return;
        }

        let html = '';
        orders.forEach(order => {
            const orderDate = new Date(order.createdAt || order.date).toLocaleDateString();
            const customerName = order.user?.name || order.customer || 'Unknown';
            
            html += `
                <tr>
                    <td>${order._id ? order._id.substring(0, 8) : order.id || 'N/A'}</td>
                    <td>${customerName}</td>
                    <td>${orderDate}</td>
                    <td>$${order.totalPrice?.toFixed(2) || order.total?.toFixed(2) || '0.00'}</td>
                    <td><span class="status-badge status-${order.status?.toLowerCase() || 'pending'}">${order.status || 'Pending'}</span></td>
                    <td>
                        <button onclick="adminApp.viewOrderDetails('${order._id || order.id}')" class="btn btn-primary btn-sm">
                            <i class="fas fa-eye"></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        ordersContainer.innerHTML = html;
    }

    async loadProducts() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/products?limit=50`, {
                headers: {
                    'Authorization': `Bearer ${this.auth.getToken()}`
                }
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.displayProducts(data.products);
            } else {
                this.showNotification('Error loading products', 'error');
            }
        } catch (error) {
            console.error('Error loading products:', error);
            this.showNotification('Error loading products', 'error');
        }
    }

    displayProducts(products) {
        const productsTable = document.getElementById('productsTable');
        if (!productsTable) return;

        if (!products || products.length === 0) {
            productsTable.innerHTML = '<tr><td colspan="7" class="text-center">No products found</td></tr>';
            return;
        }

        let html = '';
        products.forEach(product => {
            html += `
                <tr>
                    <td>${product._id.substring(0, 8)}</td>
                    <td><img src="${product.image || 'https://via.placeholder.com/50'}" 
                           alt="${product.name}" width="50" height="50" style="border-radius: 5px;"></td>
                    <td>${product.name}</td>
                    <td><span class="category-badge">${product.category}</span></td>
                    <td>$${product.price.toFixed(2)}</td>
                    <td>
                        <span class="stock-badge ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}">
                            ${product.stock}
                        </span>
                    </td>
                    <td>
                        <button onclick="adminApp.editProduct('${product._id}')" class="btn btn-primary btn-sm">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button onclick="adminApp.deleteProduct('${product._id}')" class="btn btn-danger btn-sm">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        productsTable.innerHTML = html;
    }

    async addProduct() {
        const productData = {
            name: document.getElementById('productName').value,
            description: document.getElementById('productDescription').value,
            price: parseFloat(document.getElementById('productPrice').value),
            category: document.getElementById('productCategory').value,
            image: document.getElementById('productImage').value || 'https://via.placeholder.com/400x300',
            stock: parseInt(document.getElementById('productStock').value)
        };

        // Validation
        if (!productData.name || !productData.description || !productData.price || 
            !productData.category || isNaN(productData.stock)) {
            this.showNotification('Please fill all required fields', 'error');
            return;
        }

        try {
            const response = await fetch(`${this.apiBaseUrl}/products`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.auth.getToken()}`
                },
                body: JSON.stringify(productData)
            });

            const data = await response.json();
            
            if (data.success) {
                this.showNotification('Product added successfully!');
                document.getElementById('addProductForm').reset();
                
                // Redirect to products list after 2 seconds
                setTimeout(() => {
                    window.location.href = 'view-products.html';
                }, 2000);
            } else {
                this.showNotification('Error adding product: ' + data.message, 'error');
            }
        } catch (error) {
            console.error('Error adding product:', error);
            this.showNotification('Error adding product. Please try again.', 'error');
        }
    }

    async editProduct(productId) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/products/${productId}`);
            const data = await response.json();
            
            if (data.success) {
                const product = data.product;
                
                // Fill form with product data
                document.getElementById('productName').value = product.name;
                document.getElementById('productDescription').value = product.description;
                document.getElementById('productPrice').value = product.price;
                document.getElementById('productCategory').value = product.category;
                document.getElementById('productImage').value = product.image;
                document.getElementById('productStock').value = product.stock;
                
                // Change form to update mode
                const form = document.getElementById('addProductForm');
                const submitBtn = form.querySelector('button[type="submit"]');
                
                // Change button text
                submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Product';
                
                // Change form action
                form.onsubmit = (e) => {
                    e.preventDefault();
                    this.updateProduct(productId);
                };
                
                // Scroll to form
                form.scrollIntoView({ behavior: 'smooth' });
            }
        } catch (error) {
            console.error('Error loading product for edit:', error);
            this.showNotification('Error loading product', 'error');
        }
    }

    async updateProduct(productId) {
        const productData = {
            name: document.getElementById('productName').value,
            description: document.getElementById('productDescription').value,
            price: parseFloat(document.getElementById('productPrice').value),
            category: document.getElementById('productCategory').value,
            image: document.getElementById('productImage').value,
            stock: parseInt(document.getElementById('productStock').value)
        };

        try {
            const response = await fetch(`${this.apiBaseUrl}/products/${productId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.auth.getToken()}`
                },
                body: JSON.stringify(productData)
            });

            const data = await response.json();
            
            if (data.success) {
                this.showNotification('Product updated successfully!');
                setTimeout(() => {
                    window.location.href = 'view-products.html';
                }, 2000);
            } else {
                this.showNotification('Error updating product: ' + data.message, 'error');
            }
        } catch (error) {
            console.error('Error updating product:', error);
            this.showNotification('Error updating product', 'error');
        }
    }

    async deleteProduct(productId) {
        if (!confirm('Are you sure you want to delete this product?')) {
            return;
        }

        try {
            const response = await fetch(`${this.apiBaseUrl}/products/${productId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${this.auth.getToken()}`
                }
            });

            const data = await response.json();
            
            if (data.success) {
                this.showNotification('Product deleted successfully!');
                // Reload products list
                this.loadProducts();
            } else {
                this.showNotification('Error deleting product: ' + data.message, 'error');
            }
        } catch (error) {
            console.error('Error deleting product:', error);
            this.showNotification('Error deleting product', 'error');
        }
    }

    async loadOrders() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/orders`, {
                headers: {
                    'Authorization': `Bearer ${this.auth.getToken()}`
                }
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.displayOrders(data.orders);
            } else {
                this.showNotification('Error loading orders', 'error');
            }
        } catch (error) {
            console.error('Error loading orders:', error);
            this.showNotification('Error loading orders', 'error');
        }
    }

    displayOrders(orders) {
        const ordersTable = document.getElementById('ordersTable');
        if (!ordersTable) return;

        if (!orders || orders.length === 0) {
            ordersTable.innerHTML = '<tr><td colspan="7" class="text-center">No orders found</td></tr>';
            return;
        }

        let html = '';
        orders.forEach(order => {
            const orderDate = new Date(order.createdAt).toLocaleDateString();
            const customerName = order.user?.name || 'Unknown';
            
            html += `
                <tr>
                    <td>${order._id.substring(0, 8)}</td>
                    <td>${customerName}</td>
                    <td>${orderDate}</td>
                    <td>${order.orderItems?.length || 0}</td>
                    <td>$${order.totalPrice?.toFixed(2) || '0.00'}</td>
                    <td>
                        <select class="status-select" data-order-id="${order._id}" onchange="adminApp.updateOrderStatus('${order._id}', this.value)">
                            <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                            <option value="Processing" ${order.status === 'Processing' ? 'selected' : ''}>Processing</option>
                            <option value="Shipped" ${order.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                            <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                            <option value="Cancelled" ${order.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                        </select>
                    </td>
                    <td>
                        <button onclick="adminApp.viewOrderDetails('${order._id}')" class="btn btn-primary btn-sm">
                            <i class="fas fa-eye"></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        ordersTable.innerHTML = html;
    }

    async updateOrderStatus(orderId, status) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/orders/${orderId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.auth.getToken()}`
                },
                body: JSON.stringify({ status })
            });

            const data = await response.json();
            
            if (data.success) {
                this.showNotification('Order status updated successfully!');
            } else {
                this.showNotification('Error updating order status: ' + data.message, 'error');
            }
        } catch (error) {
            console.error('Error updating order status:', error);
            this.showNotification('Error updating order status', 'error');
        }
    }

    async viewOrderDetails(orderId) {
        alert(`Viewing order ${orderId}\n\nIn a full implementation, this would open a detailed order view.`);
        // You can implement a modal or redirect to order details page
    }

    async loadCustomers() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/admin/customers`, {
                headers: {
                    'Authorization': `Bearer ${this.auth.getToken()}`
                }
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.displayCustomers(data.customers);
            } else {
                this.showNotification('Error loading customers', 'error');
            }
        } catch (error) {
            console.error('Error loading customers:', error);
            this.showNotification('Error loading customers', 'error');
        }
    }

    displayCustomers(customers) {
        const customersTable = document.getElementById('customersTable');
        if (!customersTable) return;

        if (!customers || customers.length === 0) {
            customersTable.innerHTML = '<tr><td colspan="7" class="text-center">No customers found</td></tr>';
            return;
        }

        let html = '';
        customers.forEach(customer => {
            const joinDate = new Date(customer.createdAt).toLocaleDateString();
            
            html += `
                <tr>
                    <td>${customer._id.substring(0, 8)}</td>
                    <td>${customer.name}</td>
                    <td>${customer.email}</td>
                    <td>${customer.phone || 'N/A'}</td>
                    <td>${joinDate}</td>
                    <td>${customer.orderCount || 0}</td>
                    <td>
                        <button onclick="adminApp.viewCustomerDetails('${customer._id}')" class="btn btn-primary btn-sm">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button onclick="adminApp.contactCustomer('${customer._id}')" class="btn btn-secondary btn-sm">
                            <i class="fas fa-envelope"></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        customersTable.innerHTML = html;
    }

    viewCustomerDetails(customerId) {
        alert(`Viewing customer ${customerId}\n\nIn a full implementation, this would open customer details.`);
    }

    contactCustomer(customerId) {
        const message = prompt('Enter message to send to customer:');
        if (message) {
            alert(`Message would be sent to customer ${customerId}:\n\n${message}`);
        }
    }

    searchProducts(searchTerm) {
        // Implement search functionality
        console.log('Search products:', searchTerm);
    }

    searchCustomers(searchTerm) {
        // Implement search functionality
        console.log('Search customers:', searchTerm);
    }

    filterOrders(status) {
        // Implement filter functionality
        console.log('Filter orders by status:', status);
    }

    displaySampleDashboardData() {
        const statsContainer = document.getElementById('dashboardStats');
        if (!statsContainer) return;

        const html = `
            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-users"></i>
                </div>
                <div class="stat-content">
                    <h3>Total Customers</h3>
                    <div class="stat-value">1250</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-shopping-cart"></i>
                </div>
                <div class="stat-content">
                    <h3>Total Orders</h3>
                    <div class="stat-value">543</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-dollar-sign"></i>
                </div>
                <div class="stat-content">
                    <h3>Total Revenue</h3>
                    <div class="stat-value">$45,678.90</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-chart-line"></i>
                </div>
                <div class="stat-content">
                    <h3>Today's Orders</h3>
                    <div class="stat-value">12</div>
                </div>
            </div>
        `;

        statsContainer.innerHTML = html;
    }

    showNotification(message, type = 'success') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        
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

// Create global instance
const adminApp = new AdminApp();

// Add to window object for inline onclick events
window.adminApp = adminApp;
window.editProduct = (id) => adminApp.editProduct(id);
window.deleteProduct = (id) => adminApp.deleteProduct(id);
window.updateOrderStatus = (id, status) => adminApp.updateOrderStatus(id, status);