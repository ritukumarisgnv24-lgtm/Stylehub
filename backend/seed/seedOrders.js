// run with: node seed/seedOrders.js
const mongoose = require('mongoose');
require('dotenv').config();
const Order = require('../models/Order');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/stylehub';

async function seed() {
  await mongoose.connect(MONGO_URI);
  await Order.deleteMany({});
  const orders = [
    {
      orderNumber: 'STYLE-2023-78945',
      items: [
        { name: 'Classic White Shirt', quantity: 1, price: 29.99, image: '', size: 'M' },
        { name: 'Denim Jacket', quantity: 1, price: 49.99, image: '', size: 'L' }
      ],
      subtotal: 79.98,
      shipping: 5.99,
      tax: 6.99,
      total: 92.96,
      status: 'Delivered',
      tracking: [
        { status: 'Order Placed', date: '2023-10-15', details: '' },
        { status: 'Shipped', date: '2023-10-17', details: 'Tracking #: 1Z5678A9034567890' },
        { status: 'Delivered', date: '2023-10-21', details: 'Left at doorstep' }
      ]
    },
    // add more...
  ];
  await Order.insertMany(orders);
  console.log('Seed done');
  process.exit(0);
}
seed().catch(console.error);
