const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { adminAuth } = require('../middleware/auth');

// @route   GET /api/admin/dashboard/stats
// @desc    Get dashboard statistics
// @access  Private/Admin
router.get('/dashboard/stats', adminAuth, async (req, res) => {
    try {
        // Get date ranges
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());

        // Get total counts
        const totalCustomers = await User.countDocuments({ role: 'user' });
        const totalProducts = await Product.countDocuments({ isActive: true });
        const totalOrders = await Order.countDocuments();

        // Get revenue data
        const revenueResult = await Order.aggregate([
            {
                $match: {
                    status: 'Delivered',
                    isPaid: true
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$totalPrice' },
                    averageOrderValue: { $avg: '$totalPrice' }
                }
            }
        ]);

        const revenueStats = revenueResult[0] || {
            totalRevenue: 0,
            averageOrderValue: 0
        };

        // Get today's orders
        const todayOrders = await Order.countDocuments({
            createdAt: { $gte: today }
        });

        // Get this week's orders
        const weekOrders = await Order.countDocuments({
            createdAt: { $gte: lastWeek }
        });

        // Get this month's orders
        const monthOrders = await Order.countDocuments({
            createdAt: { $gte: lastMonth }
        });

        // Get recent orders
        const recentOrders = await Order.find()
            .populate('user', 'name email')
            .sort({ createdAt: -1 })
            .limit(10);

        // Get top selling products
        const topProducts = await Order.aggregate([
            { $unwind: '$orderItems' },
            {
                $group: {
                    _id: '$orderItems.product',
                    totalSold: { $sum: '$orderItems.quantity' }
                }
            },
            { $sort: { totalSold: -1 } },
            { $limit: 5 }
        ]);

        // Populate product details
        const topProductsWithDetails = await Promise.all(
            topProducts.map(async (item) => {
                const product = await Product.findById(item._id);
                return {
                    product: product ? product.name : 'Unknown',
                    totalSold: item.totalSold
                };
            })
        );

        res.json({
            success: true,
            stats: {
                totalCustomers,
                totalProducts,
                totalOrders,
                totalRevenue: revenueStats.totalRevenue,
                averageOrderValue: revenueStats.averageOrderValue,
                todayOrders,
                weekOrders,
                monthOrders
            },
            recentOrders,
            topProducts: topProductsWithDetails
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/admin/customers
// @desc    Get all customers
// @access  Private/Admin
router.get('/customers', adminAuth, async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        // Build query
        let query = { role: 'user' };

        // Search by name or email
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        // Build sort object
        const sort = {};
        sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

        // Execute query with pagination
        const customers = await User.find(query)
            .select('-password')
            .sort(sort)
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit));

        // Get total count for pagination
        const total = await User.countDocuments(query);

        // Get order counts for each customer
        const customersWithOrders = await Promise.all(
            customers.map(async (customer) => {
                const orderCount = await Order.countDocuments({ user: customer._id });
                const totalSpent = await Order.aggregate([
                    {
                        $match: {
                            user: customer._id,
                            status: 'Delivered'
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            total: { $sum: '$totalPrice' }
                        }
                    }
                ]);

                return {
                    ...customer.toObject(),
                    orderCount,
                    totalSpent: totalSpent[0] ? totalSpent[0].total : 0
                };
            })
        );

        res.json({
            success: true,
            customers: customersWithOrders,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get customers error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/admin/customers/:id
// @desc    Get customer details
// @access  Private/Admin
router.get('/customers/:id', adminAuth, async (req, res) => {
    try {
        const customer = await User.findById(req.params.id).select('-password');

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        if (customer.role !== 'user') {
            return res.status(400).json({
                success: false,
                message: 'User is not a customer'
            });
        }

        // Get customer orders
        const orders = await Order.find({ user: customer._id })
            .sort({ createdAt: -1 })
            .limit(10);

        // Get order statistics
        const orderStats = await Order.aggregate([
            {
                $match: { user: customer._id }
            },
            {
                $group: {
                    _id: null,
                    totalOrders: { $sum: 1 },
                    totalSpent: { $sum: '$totalPrice' },
                    averageOrder: { $avg: '$totalPrice' }
                }
            }
        ]);

        res.json({
            success: true,
            customer,
            orders,
            statistics: orderStats[0] || {
                totalOrders: 0,
                totalSpent: 0,
                averageOrder: 0
            }
        });
    } catch (error) {
        console.error('Get customer details error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   PUT /api/admin/customers/:id
// @desc    Update customer
// @access  Private/Admin
router.put('/customers/:id', adminAuth, async (req, res) => {
    try {
        const { isActive } = req.body;

        const customer = await User.findById(req.params.id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        if (customer.role !== 'user') {
            return res.status(400).json({
                success: false,
                message: 'User is not a customer'
            });
        }

        // Only allow updating isActive for now
        // You can add more fields as needed
        if (isActive !== undefined) {
            customer.isActive = isActive;
        }

        await customer.save();

        res.json({
            success: true,
            message: 'Customer updated successfully',
            customer: customer.toJSON()
        });
    } catch (error) {
        console.error('Update customer error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/admin/sales/report
// @desc    Get sales report
// @access  Private/Admin
router.get('/sales/report', adminAuth, async (req, res) => {
    try {
        const { startDate, endDate, groupBy = 'day' } = req.query;

        // Default to last 30 days if no dates provided
        const end = endDate ? new Date(endDate) : new Date();
        const start = startDate ? new Date(startDate) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

        let groupFormat;
        let dateFormat;

        switch (groupBy) {
            case 'day':
                groupFormat = {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' },
                    day: { $dayOfMonth: '$createdAt' }
                };
                dateFormat = '%Y-%m-%d';
                break;
            case 'week':
                groupFormat = {
                    year: { $year: '$createdAt' },
                    week: { $week: '$createdAt' }
                };
                dateFormat = 'Week %V, %Y';
                break;
            case 'month':
                groupFormat = {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' }
                };
                dateFormat = '%Y-%m';
                break;
            default:
                groupFormat = {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' },
                    day: { $dayOfMonth: '$createdAt' }
                };
                dateFormat = '%Y-%m-%d';
        }

        const salesReport = await Order.aggregate([
            {
                $match: {
                    createdAt: { $gte: start, $lte: end },
                    status: 'Delivered',
                    isPaid: true
                }
            },
            {
                $group: {
                    _id: groupFormat,
                    totalSales: { $sum: '$totalPrice' },
                    orderCount: { $sum: 1 },
                    averageOrderValue: { $avg: '$totalPrice' }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1, '_id.week': 1 } }
        ]);

        // Format dates for display
        const formattedReport = salesReport.map(item => {
            let dateStr;
            if (groupBy === 'day') {
                dateStr = `${item._id.year}-${item._id.month.toString().padStart(2, '0')}-${item._id.day.toString().padStart(2, '0')}`;
            } else if (groupBy === 'week') {
                dateStr = `Week ${item._id.week}, ${item._id.year}`;
            } else if (groupBy === 'month') {
                dateStr = `${item._id.year}-${item._id.month.toString().padStart(2, '0')}`;
            }

            return {
                date: dateStr,
                totalSales: item.totalSales,
                orderCount: item.orderCount,
                averageOrderValue: item.averageOrderValue
            };
        });

        // Calculate summary
        const summary = {
            totalSales: formattedReport.reduce((sum, item) => sum + item.totalSales, 0),
            totalOrders: formattedReport.reduce((sum, item) => sum + item.orderCount, 0),
            averageDailySales: groupBy === 'day' ? 
                formattedReport.reduce((sum, item) => sum + item.totalSales, 0) / formattedReport.length : null,
            dateRange: {
                start: start.toISOString().split('T')[0],
                end: end.toISOString().split('T')[0]
            }
        };

        res.json({
            success: true,
            report: formattedReport,
            summary
        });
    } catch (error) {
        console.error('Get sales report error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

module.exports = router;