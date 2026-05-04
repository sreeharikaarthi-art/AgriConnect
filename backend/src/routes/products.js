const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { auth, requireRole } = require('../middleware/auth');

// GET /api/products - public listing with filters
router.get('/', async (req, res) => {
  try {
    const { category, state, status = 'available', search, page = 1, limit = 12 } = req.query;
    const filter = { status };
    if (category) filter.category = category;
    if (state) filter['location.state'] = state;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('farmerId', 'name location phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Product.countDocuments(filter),
    ]);

    res.json({ products, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/products/my - farmer's own listings
router.get('/my', auth, requireRole('farmer', 'admin'), async (req, res) => {
  try {
    const products = await Product.find({ farmerId: req.user._id }).sort({ createdAt: -1 });
    res.json({ products });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('farmerId', 'name location phone email');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    await Product.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    res.json({ product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/products - farmer creates listing
router.post('/', auth, requireRole('farmer', 'admin'), async (req, res) => {
  try {
    const product = await Product.create({ ...req.body, farmerId: req.user._id });
    const populated = await product.populate('farmerId', 'name location phone');
    // Broadcast new listing
    req.app.get('io').emit('product:new', populated);
    res.status(201).json({ product: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/products/:id
router.put('/:id', auth, requireRole('farmer', 'admin'), async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, farmerId: req.user._id });
    if (!product) return res.status(404).json({ message: 'Product not found or unauthorized' });

    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('farmerId', 'name location phone');
    res.json({ product: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/products/:id
router.delete('/:id', auth, requireRole('farmer', 'admin'), async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({ _id: req.params.id, farmerId: req.user._id });
    if (!product) return res.status(404).json({ message: 'Product not found or unauthorized' });
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
