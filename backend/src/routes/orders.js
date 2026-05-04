const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Bid = require('../models/Bid');
const Product = require('../models/Product');
const { auth, requireRole } = require('../middleware/auth');

// GET /api/orders - list user's orders
router.get('/', auth, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = req.user.role === 'buyer'
      ? { buyerId: req.user._id }
      : { farmerId: req.user._id };
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .populate('productId', 'name category unit images')
      .populate('buyerId', 'name email phone')
      .populate('farmerId', 'name email phone location')
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('productId', 'name category unit images askingPrice')
      .populate('buyerId', 'name email phone')
      .populate('farmerId', 'name email phone location')
      .populate('supplyChainEvents.updatedBy', 'name role');

    if (!order) return res.status(404).json({ message: 'Order not found' });

    const canAccess =
      order.buyerId._id.toString() === req.user._id.toString() ||
      order.farmerId._id.toString() === req.user._id.toString() ||
      req.user.role === 'admin';
    if (!canAccess) return res.status(403).json({ message: 'Access denied' });

    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/orders - buyer creates direct order
router.post('/', auth, requireRole('buyer', 'admin'), async (req, res) => {
  try {
    const { productId, quantity, agreedPrice, deliveryAddress, notes } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.status !== 'available') return res.status(400).json({ message: 'Product not available' });
    if (quantity > product.quantity) return res.status(400).json({ message: 'Insufficient quantity' });

    const totalAmount = quantity * agreedPrice;
    const order = await Order.create({
      productId,
      buyerId: req.user._id,
      farmerId: product.farmerId,
      quantity,
      agreedPrice,
      totalAmount,
      deliveryAddress,
      notes,
      supplyChainEvents: [{
        status: 'Order Placed',
        description: 'Order has been placed by buyer',
        updatedBy: req.user._id,
      }],
    });

    await Product.findByIdAndUpdate(productId, { status: 'pending' });

    const populated = await Order.findById(order._id)
      .populate('productId', 'name category unit')
      .populate('buyerId', 'name email')
      .populate('farmerId', 'name email');

    req.app.get('io').to(`user_${product.farmerId}`).emit('order:new', populated);
    res.status(201).json({ order: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/orders/:id/status - update order and supply chain
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status, description, location } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const canUpdate =
      order.farmerId.toString() === req.user._id.toString() ||
      order.buyerId.toString() === req.user._id.toString() ||
      req.user.role === 'admin';
    if (!canUpdate) return res.status(403).json({ message: 'Access denied' });

    order.status = status;
    order.supplyChainEvents.push({ status, description, location, updatedBy: req.user._id });
    await order.save();

    if (status === 'delivered') {
      await Product.findByIdAndUpdate(order.productId, { status: 'sold' });
    }

    const updated = await Order.findById(order._id)
      .populate('productId', 'name category unit')
      .populate('buyerId', 'name email')
      .populate('farmerId', 'name email');

    req.app.get('io').to(`user_${order.buyerId}`).emit('order:updated', updated);
    req.app.get('io').to(`user_${order.farmerId}`).emit('order:updated', updated);

    res.json({ order: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Bids ---
// GET /api/orders/bids/product/:productId
router.get('/bids/product/:productId', auth, async (req, res) => {
  try {
    const bids = await Bid.find({ productId: req.params.productId })
      .populate('bidderId', 'name email location')
      .sort({ amount: -1 });
    res.json({ bids });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/bids/my
router.get('/bids/my', auth, async (req, res) => {
  try {
    const filter = req.user.role === 'farmer'
      ? { farmerId: req.user._id }
      : { bidderId: req.user._id };
    const bids = await Bid.find(filter)
      .populate('productId', 'name category unit askingPrice images')
      .populate('bidderId', 'name email')
      .sort({ createdAt: -1 });
    res.json({ bids });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/orders/bids - place a bid
router.post('/bids', auth, requireRole('buyer', 'admin'), async (req, res) => {
  try {
    const { productId, amount, quantity, message } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.status !== 'available') return res.status(400).json({ message: 'Product not available for bidding' });

    const bid = await Bid.create({
      productId,
      bidderId: req.user._id,
      farmerId: product.farmerId,
      amount,
      quantity,
      message,
    });

    await Product.findByIdAndUpdate(productId, { $inc: { bidsCount: 1 } });

    const populated = await Bid.findById(bid._id)
      .populate('bidderId', 'name email location')
      .populate('productId', 'name category');

    req.app.get('io').to(`user_${product.farmerId}`).emit('bid:new', populated);
    res.status(201).json({ bid: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/orders/bids/:id/respond - farmer accepts/rejects bid
router.put('/bids/:id/respond', auth, requireRole('farmer', 'admin'), async (req, res) => {
  try {
    const { status } = req.body; // 'accepted' or 'rejected'
    const bid = await Bid.findOne({ _id: req.params.id, farmerId: req.user._id });
    if (!bid) return res.status(404).json({ message: 'Bid not found or unauthorized' });

    bid.status = status;
    await bid.save();

    if (status === 'accepted') {
      // Create an order from this bid
      const product = await Product.findById(bid.productId);
      const order = await Order.create({
        productId: bid.productId,
        buyerId: bid.bidderId,
        farmerId: req.user._id,
        quantity: bid.quantity,
        agreedPrice: bid.amount,
        totalAmount: bid.quantity * bid.amount,
        supplyChainEvents: [{
          status: 'Order Placed',
          description: 'Bid accepted by farmer — order created',
          updatedBy: req.user._id,
        }],
      });
      await Product.findByIdAndUpdate(bid.productId, { status: 'pending' });
      req.app.get('io').to(`user_${bid.bidderId}`).emit('bid:accepted', { bid, order });
    } else {
      req.app.get('io').to(`user_${bid.bidderId}`).emit('bid:rejected', { bid });
    }

    res.json({ bid, message: `Bid ${status}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
