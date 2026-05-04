const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['vegetables', 'fruits', 'grains', 'pulses', 'spices', 'dairy', 'other'],
    required: true,
  },
  description: { type: String, trim: true },
  unit: { type: String, enum: ['kg', 'quintal', 'ton', 'dozen', 'litre'], default: 'kg' },
  quantity: { type: Number, required: true, min: 0 },
  askingPrice: { type: Number, required: true, min: 0 },
  mspPrice: { type: Number, default: 0 },
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  location: {
    state: { type: String, trim: true },
    district: { type: String, trim: true },
    village: { type: String, trim: true },
  },
  status: { type: String, enum: ['available', 'pending', 'sold', 'expired'], default: 'available' },
  harvestDate: { type: Date },
  expiryDate: { type: Date },
  images: [{ type: String }],
  views: { type: Number, default: 0 },
  bidsCount: { type: Number, default: 0 },
}, { timestamps: true });

productSchema.index({ category: 1, status: 1 });
productSchema.index({ farmerId: 1 });
productSchema.index({ 'location.state': 1 });

module.exports = mongoose.model('Product', productSchema);
