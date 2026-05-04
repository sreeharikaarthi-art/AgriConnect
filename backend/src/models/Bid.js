const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  bidderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 0.1 },
  message: { type: String, trim: true },
  status: { type: String, enum: ['pending', 'accepted', 'rejected', 'expired'], default: 'pending' },
  expiresAt: { type: Date, default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) },
}, { timestamps: true });

bidSchema.index({ productId: 1, status: 1 });
bidSchema.index({ bidderId: 1 });
bidSchema.index({ farmerId: 1, status: 1 });

module.exports = mongoose.model('Bid', bidSchema);
