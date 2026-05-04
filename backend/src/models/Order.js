const mongoose = require('mongoose');

const supplyChainEventSchema = new mongoose.Schema({
  status: { type: String, required: true },
  description: { type: String },
  location: { type: String },
  timestamp: { type: Date, default: Date.now },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

const orderSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  quantity: { type: Number, required: true, min: 0.1 },
  agreedPrice: { type: Number, required: true, min: 0 },
  totalAmount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending',
  },
  paymentStatus: { type: String, enum: ['unpaid', 'paid', 'refunded'], default: 'unpaid' },
  supplyChainEvents: [supplyChainEventSchema],
  notes: { type: String },
  deliveryAddress: {
    street: String, city: String, state: String, pincode: String,
  },
}, { timestamps: true });

orderSchema.index({ buyerId: 1, status: 1 });
orderSchema.index({ farmerId: 1, status: 1 });

module.exports = mongoose.model('Order', orderSchema);
