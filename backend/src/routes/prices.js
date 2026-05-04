const express = require('express');
const router = express.Router();
const MarketPrice = require('../models/MarketPrice');
const { auth, requireRole } = require('../middleware/auth');

// GET /api/prices - get market prices with filters
router.get('/', async (req, res) => {
  try {
    const { commodity, state, market, date, limit = 50 } = req.query;
    const filter = {};
    if (commodity) filter.commodity = { $regex: commodity, $options: 'i' };
    if (state) filter.state = state;
    if (market) filter.market = { $regex: market, $options: 'i' };
    if (date) {
      const d = new Date(date);
      filter.date = { $gte: new Date(d.setHours(0, 0, 0, 0)), $lte: new Date(d.setHours(23, 59, 59, 999)) };
    }

    const prices = await MarketPrice.find(filter)
      .sort({ date: -1, commodity: 1 })
      .limit(parseInt(limit));

    res.json({ prices });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/prices/commodities - unique commodity list
router.get('/commodities', async (req, res) => {
  try {
    const commodities = await MarketPrice.distinct('commodity');
    res.json({ commodities: commodities.sort() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/prices/trend/:commodity - price trend for chart
router.get('/trend/:commodity', async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const since = new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000);
    const prices = await MarketPrice.find({
      commodity: { $regex: req.params.commodity, $options: 'i' },
      date: { $gte: since },
    }).sort({ date: 1 }).limit(100);
    res.json({ prices });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/prices - admin adds price data
router.post('/', auth, requireRole('admin'), async (req, res) => {
  try {
    const price = await MarketPrice.create(req.body);
    req.app.get('io').emit('price:update', price);
    res.status(201).json({ price });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/prices/bulk - admin bulk insert
router.post('/bulk', auth, requireRole('admin'), async (req, res) => {
  try {
    const prices = await MarketPrice.insertMany(req.body.prices);
    prices.forEach(p => req.app.get('io').emit('price:update', p));
    res.status(201).json({ count: prices.length, prices });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
