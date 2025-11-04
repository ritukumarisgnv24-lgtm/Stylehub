 const mongoose = require('mongoose');

const TrackingEventSchema = new mongoose.Schema({
  status: { type: String, required: true }, // e.g. "Order Placed", "Shipped", "Out for Delivery"
  date: { type: Date, default: Date.now },
  details: { type: String } // e.g. tracking number / note
}, { _id: false });

const OrderItemSchema = new mongoose.Schema({
  productId: String,
  name: String,
  image: String,
  size: String,
  color: String,
  quantity: Number,
  price: Number
}, { _id: false });

const OrderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true }, // e.g. STYLE-2023-78945
  userId: { type: String }, // if you have auth
  items: [OrderItemSchema],
  subtotal: Number,
  shipping: Number,
  tax: Number,
  total: Number,
  status: { type: String, default: 'Processing' }, // Processing, Shipped, Delivered, Cancelled
  tracking: [TrackingEventSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

OrderSchema.pre('save', function(next){
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Order', OrderSchema);
