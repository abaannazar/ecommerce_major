# E-commerce Website - ShopEasy

A complete e-commerce website with user and admin modules built with HTML, CSS, JavaScript, and MongoDB backend.

## Features

### User Features:
- User Registration & Login
- Product Browsing & Filtering
- Product Details View
- Shopping Cart Management
- Checkout & Order Placement
- Order History View
- Cash on Delivery Payment
- Responsive Design

### Admin Features:
- Admin Login
- Dashboard with Statistics
- Product Management (Add/Edit/Delete)
- Order Management (View/Update Status)
- Customer Management
- Sales Reports
- Responsive Admin Panel

## Tech Stack

### Frontend:
- HTML5, CSS3, JavaScript (ES6+)
- Responsive Design
- LocalStorage for Cart Management
- Font Awesome Icons

### Backend:
- Node.js with Express
- MongoDB with Mongoose
- JWT Authentication
- RESTful API

## Project Structure
ecommerce-project/
├── frontend/ # Frontend files
│ ├── user/ # User interface pages
│ │ ├── index.html # Homepage
│ │ ├── login.html # Login page
│ │ ├── register.html # Registration page
│ │ ├── dashboard.html # Products listing
│ │ ├── product.html # Product details
│ │ ├── cart.html # Shopping cart
│ │ ├── checkout.html # Checkout page
│ │ ├── orders.html # Order history
│ │ └── css/
│ │ └── user-style.css
│ ├── admin/ # Admin interface pages
│ │ ├── login.html # Admin login
│ │ ├── dashboard.html # Admin dashboard
│ │ ├── add-product.html
│ │ ├── view-products.html
│ │ ├── view-orders.html
│ │ ├── view-customers.html
│ │ └── css/
│ │ └── admin-style.css
│ └── js/ # JavaScript files
│ ├── auth.js # Authentication logic
│ ├── user-app.js # User application logic
│ └── admin-app.js # Admin application logic
├── backend/ # Backend files
│ ├── server.js # Main server file
│ ├── package.json # Dependencies
│ ├── .env # Environment variables
│ ├── models/ # MongoDB models
│ │ ├── User.js
│ │ ├── Product.js
│ │ ├── Order.js
│ │ └── Cart.js
│ ├── routes/ # API routes
│ │ ├── auth.js
│ │ ├── products.js
│ │ ├── orders.js
│ │ └── admin.js
│ └── middleware/
│ └── auth.js # Authentication middleware
└── README.md



Start servers:

bash
# Terminal 1 - MongoDB
mongod

# Terminal 2 - Backend
cd backend
npm install
npm start

# Terminal 3 - Frontend
cd frontend
python -m http.server 8000