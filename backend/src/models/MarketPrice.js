const mongoose = require('mongoose');

const marketPriceSchema = new mongoose.Schema({
  commodity: { type: String, required: true, trim: true },
  variety: { type: String, trim: true, default: 'General' },
  market: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  district: { type: String, trim: true },
  minPrice: { type: Number, required: true },
  maxPrice: { type: Number, required: true },
  modalPrice: { type: Number, required: true },
  unit: { type: String, default: 'quintal' },
  date: { type: Date, default: Date.now },
  source: { type: String, default: 'AgriConnect' },
}, { timestamps: true });

marketPriceSchema.index({ commodity: 1, date: -1 });
marketPriceSchema.index({ state: 1, commodity: 1 });

module.exports = mongoose.model('MarketPrice', marketPriceSchema);
