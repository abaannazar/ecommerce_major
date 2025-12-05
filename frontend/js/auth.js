class Auth {
    constructor() {
        this.token = localStorage.getItem('token');
        this.user = JSON.parse(localStorage.getItem('user') || 'null');
        this.isAdmin = localStorage.getItem('isAdmin') === 'true';
        this.init();
    }

    init() {
        this.updateAuthUI();
        this.checkAuthState();
    }

    async register(name, email, password) {
        try {
            const response = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();
            
            if (response.ok && data.success) {
                this.token = data.token;
                this.user = data.user;
                this.isAdmin = data.user.role === 'admin';
                
                localStorage.setItem('token', this.token);
                localStorage.setItem('user', JSON.stringify(this.user));
                localStorage.setItem('isAdmin', this.isAdmin);
                
                this.updateAuthUI();
                return { success: true, data };
            } else {
                return { 
                    success: false, 
                    message: data.message || 'Registration failed' 
                };
            }
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, message: 'Network error. Please check if backend is running.' };
        }
    }

    async login(email, password) {
        try {
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            
            if (response.ok && data.success) {
                this.token = data.token;
                this.user = data.user;
                this.isAdmin = data.user.role === 'admin';
                
                localStorage.setItem('token', this.token);
                localStorage.setItem('user', JSON.stringify(this.user));
                localStorage.setItem('isAdmin', this.isAdmin);
                
                this.updateAuthUI();
                return { success: true, data };
            } else {
                return { 
                    success: false, 
                    message: data.message || 'Login failed' 
                };
            }
        } catch (error) {
            console.error('Login error:', error);
            return { 
                success: false, 
                message: 'Network error. Please check if backend is running at http://localhost:5000' 
            };
        }
    }

    async adminLogin(email, password) {
        try {
            const response = await fetch('http://localhost:5000/api/auth/admin/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            
            if (response.ok && data.success) {
                this.token = data.token;
                this.isAdmin = true;
                
                localStorage.setItem('token', this.token);
                localStorage.setItem('isAdmin', 'true');
                
                this.updateAuthUI();
                return { success: true, data };
            } else {
                return { 
                    success: false, 
                    message: data.message || 'Admin login failed' 
                };
            }
        } catch (error) {
            console.error('Admin login error:', error);
            return { success: false, message: 'Network error' };
        }
    }

    logout() {
        this.token = null;
        this.user = null;
        this.isAdmin = false;
        
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('cart');
        
        // Redirect based on current page
        const currentPath = window.location.pathname;
        if (currentPath.includes('admin')) {
            window.location.href = 'login.html';
        } else {
            window.location.href = 'index.html';
        }
    }

    isAuthenticated() {
        return !!this.token;
    }

    isUserAdmin() {
        return this.isAdmin;
    }

    getCurrentUser() {
        return this.user;
    }

    getToken() {
        return this.token;
    }

    async checkAuth() {
        if (!this.isAuthenticated()) {
            return false;
        }

        try {
            const response = await fetch('http://localhost:5000/api/auth/me', {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });
            
            const data = await response.json();
            return data.success;
        } catch (error) {
            console.error('Auth check error:', error);
            return false;
        }
    }

    updateAuthUI() {
        const loginBtn = document.getElementById('loginBtn');
        const registerBtn = document.getElementById('registerBtn');
        const logoutBtn = document.getElementById('logoutBtn');
        const userName = document.getElementById('userName');

        if (this.isAuthenticated()) {
            // Update user interface
            if (loginBtn) loginBtn.style.display = 'none';
            if (registerBtn) registerBtn.style.display = 'none';
            if (logoutBtn) {
                logoutBtn.style.display = 'block';
                logoutBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.logout();
                });
            }
            if (userName) {
                const user = this.getCurrentUser();
                if (user) {
                    userName.textContent = `Welcome, ${user.name}`;
                    userName.style.display = 'inline';
                }
            }
        } else {
            // Update user interface
            if (loginBtn) loginBtn.style.display = 'block';
            if (registerBtn) registerBtn.style.display = 'block';
            if (logoutBtn) logoutBtn.style.display = 'none';
            if (userName) userName.style.display = 'none';
        }
    }

    checkAuthState() {
        const currentPath = window.location.pathname;
        
        // Pages that require authentication
        const protectedUserPages = ['dashboard.html', 'cart.html', 'orders.html', 'checkout.html', 'product.html'];
        const protectedAdminPages = ['dashboard.html', 'add-product.html', 'view-products.html', 'view-orders.html', 'view-customers.html'];
        
        const isUserProtectedPage = protectedUserPages.some(page => currentPath.includes(page));
        const isAdminProtectedPage = protectedAdminPages.some(page => currentPath.includes('admin') && currentPath.includes(page));
        
        if (isUserProtectedPage && !this.isAuthenticated()) {
            window.location.href = 'login.html';
            return;
        }
        
        if (isAdminProtectedPage && (!this.isAuthenticated() || !this.isUserAdmin())) {
            window.location.href = 'login.html';
            return;
        }
    }
}

// Create global auth instance
const auth = new Auth();

// Initialize auth on page load
document.addEventListener('DOMContentLoaded', () => {
    auth.updateAuthUI();
});