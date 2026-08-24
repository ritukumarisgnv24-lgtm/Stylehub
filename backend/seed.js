import mongoose from "mongoose";
import dotenv from "dotenv";


dotenv.config();

const MONGO_URI = process.env.MONGODB_URI;

const orderSchema = new mongoose.Schema({
  orderNumber: String,
  createdAt: Date,
  totalAmount: Number,   // ← IMPORTANT NAME CHANGE
  items: [
    {
      name: String,       // ← IMPORTANT NAME CHANGE
      qty: Number,
      price: Number
    }
  ],
  tracking: [
    {
      status: String,
      date: Date,
      details: String
    }
  ]
});

const Order = mongoose.model("Order", orderSchema);

async function run(){
  await mongoose.connect(MONGO_URI);
  console.log("db connected");

  await Order.deleteMany({});

  await Order.create({
    orderNumber: "STYLE-2023-78945",
    createdAt: new Date(),
    totalAmount: 999.00,   // ← THIS NAME
    items: [
      { name: "White Shirt", qty: 1, price: 499 },
      { name: "Denim Jacket", qty: 1, price: 500 }
    ],
    tracking: [
      { status: "Order Placed", date: new Date() },
      { status: "Shipped", date: new Date() },
      { status: "Delivered", date: new Date() }
    ]
  });

  console.log("sample order inserted ✅");
  process.exit(0);
}

run();





