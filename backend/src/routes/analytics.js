const express = require('express');
const router = express.Router();
const MarketPrice = require('../models/MarketPrice');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { auth } = require('../middleware/auth');

// GET /api/analytics/prices - price trends per commodity
router.get('/prices', async (req, res) => {
  try {
    const { commodity, days = 30 } = req.query;
    const since = new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000);

    const match = { date: { $gte: since } };
    if (commodity) match.commodity = { $regex: commodity, $options: 'i' };

    const trends = await MarketPrice.aggregate([
      { $match: match },
      {
        $group: {
          _id: { commodity: '$commodity', date: { $dateToString: { format: '%Y-%m-%d', date: '$date' } } },
          avgModal: { $avg: '$modalPrice' },
          avgMin: { $avg: '$minPrice' },
          avgMax: { $avg: '$maxPrice' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.date': 1 } },
    ]);

    res.json({ trends });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/analytics/supply - supply chain metrics
router.get('/supply', auth, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const farmerId = req.user.role === 'farmer' ? req.user._id : null;

    const orderFilter = farmerId ? { farmerId } : {};
    const productFilter = farmerId ? { farmerId } : {};

    const [orderStats, productStats, categoryBreakdown] = await Promise.all([
      Order.aggregate([
        { $match: orderFilter },
        { $group: { _id: '$status', count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
      ]),
      Product.aggregate([
        { $match: productFilter },
        { $group: { _id: '$status', count: { $sum: 1 }, totalQty: { $sum: '$quantity' } } },
      ]),
      Product.aggregate([
        { $match: { ...productFilter, status: 'available' } },
        { $group: { _id: '$category', count: { $sum: 1 }, avgPrice: { $avg: '$askingPrice' } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.json({ orderStats, productStats, categoryBreakdown });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/analytics/dashboard - summary for dashboard cards
router.get('/dashboard', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const role = req.user.role;

    let stats = {};

    if (role === 'farmer') {
      const [products, orders, activeBids] = await Promise.all([
        Product.countDocuments({ farmerId: userId }),
        Order.find({ farmerId: userId }).select('totalAmount status'),
        require('../models/Bid').countDocuments({ farmerId: userId, status: 'pending' }),
      ]);
      const totalRevenue = orders.filter(o => o.status === 'delivered').reduce((s, o) => s + o.totalAmount, 0);
      const activeListings = await Product.countDocuments({ farmerId: userId, status: 'available' });
      stats = { totalListings: products, activeListings, totalRevenue, activeBids, totalOrders: orders.length };
    } else if (role === 'buyer') {
      const [orders, myBids] = await Promise.all([
        Order.find({ buyerId: userId }).select('totalAmount status'),
        require('../models/Bid').countDocuments({ bidderId: userId, status: 'pending' }),
      ]);
      const totalSpent = orders.filter(o => o.status === 'delivered').reduce((s, o) => s + o.totalAmount, 0);
      stats = { totalOrders: orders.length, totalSpent, activeBids: myBids, pendingOrders: orders.filter(o => o.status === 'pending').length };
    } else {
      const [users, products, orders] = await Promise.all([
        require('../models/User').countDocuments(),
        Product.countDocuments(),
        Order.countDocuments(),
      ]);
      stats = { totalUsers: users, totalProducts: products, totalOrders: orders };
    }

    res.json({ stats });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
