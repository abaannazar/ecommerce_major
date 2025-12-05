const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

// CORS configuration
app.use(cors({
    origin: ['http://localhost:8000', 'http://127.0.0.1:8000', 'http://localhost:5000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, '../frontend')));

// Import routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Test endpoint
app.get('/api/test', (req, res) => {
    res.json({ 
        success: true, 
        message: 'API is working!',
        timestamp: new Date().toISOString()
    });
});

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => {
    console.log('✅ MongoDB connected successfully');
    createAdminUser();
    seedSampleData();
})
.catch(err => {
    console.error('❌ MongoDB connection error:', err);
});

// Create admin user
async function createAdminUser() {
    try {
        const User = require('./models/User');
        const bcrypt = require('bcryptjs');
        
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@ecommerce.com';
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
        
        const adminExists = await User.findOne({ email: adminEmail });
        
        if (!adminExists) {
            const hashedPassword = await bcrypt.hash(adminPassword, 10);
            
            const adminUser = new User({
                name: 'Admin',
                email: adminEmail,
                password: hashedPassword,
                role: 'admin',
                phone: '1234567890'
            });
            
            await adminUser.save();
            console.log('✅ Admin user created');
            console.log(`📧 Email: ${adminEmail}`);
            console.log(`🔑 Password: ${adminPassword}`);
        } else {
            console.log('✅ Admin user already exists');
        }
    } catch (error) {
        console.error('❌ Error creating admin user:', error);
    }
}

// Seed sample data
async function seedSampleData() {
    try {
        const Product = require('./models/Product');
        const count = await Product.countDocuments();
        
        if (count === 0) {
            const sampleProducts = [
                {
                    name: 'Wireless Bluetooth Headphones',
                    description: 'High-quality wireless headphones with noise cancellation',
                    price: 99.99,
                    category: 'Electronics',
                    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
                    stock: 50
                },
                {
                    name: 'Smart Watch Series 5',
                    description: 'Latest smart watch with health monitoring',
                    price: 299.99,
                    category: 'Electronics',
                    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
                    stock: 25
                },
                {
                    name: 'Premium Cotton T-Shirt',
                    description: '100% cotton t-shirt with comfortable fit',
                    price: 24.99,
                    category: 'Clothing',
                    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
                    stock: 100
                }
            ];
            
            await Product.insertMany(sampleProducts);
            console.log('✅ Sample products added');
        }
    } catch (error) {
        console.error('❌ Error seeding data:', error);
    }
}

// Serve frontend
app.get('/user/*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/user/index.html'));
});

app.get('/admin/*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/admin/login.html'));
});

app.get('/', (req, res) => {
    res.redirect('/user/index.html');
});

// Error handling
app.use((err, req, res, next) => {
    console.error('Server Error:', err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🌐 User Interface: http://localhost:${PORT}/user/index.html`);
    console.log(`🔧 Admin Panel: http://localhost:${PORT}/admin/login.html`);
    console.log(`📝 API: http://localhost:${PORT}/api`);
});