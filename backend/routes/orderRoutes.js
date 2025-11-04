import express from "express";
import mongoose from "mongoose";

const router = express.Router();

/* ===== Order Schema ===== */
const trackingSchema = new mongoose.Schema({
  status: String,
  date: Date,
  details: String
});

const orderSchema = new mongoose.Schema({
  orderNumber: String,
  trackingId: String,        // ← ADD FIELD HERE ALSO
  createdAt: Date,
  totalAmount: Number,
  items: [
    {
      name: String,
      qty: Number,
      price: Number
    }
  ],
  tracking: [trackingSchema]
});

const Order = mongoose.model("Order", orderSchema);


/* ========= PLACE NEW ORDER ========= */
/* POST /api/orders/new */
router.post("/new", async (req, res) => {
  try {
    const newOrder = await Order.create({
      orderNumber: req.body.orderNumber,
      trackingId: "TRK-" + Date.now(),   // ← THIS FIX ADDED ✅
      createdAt: new Date(),
      totalAmount: req.body.totalAmount,
      items: req.body.items,
      tracking: [
        { status: "Order Placed", date: new Date() }
      ]
    });

    res.json({
      success: true,
      order: newOrder
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error while placing order" });
  }
});


/* ========= ORDER HISTORY ========= */
/* GET /api/orders/my-orders */
router.get("/my-orders", async (req, res) => {
  try {
    const orders = await Order.find();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "server error" });
  }
});


/* ========= GET SINGLE ORDER (for tracking) ========= */
/* GET /api/orders/:orderNumber */
router.get("/:orderNumber", async (req, res) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber });
    if (!order) return res.status(404).json({ message: "order not found" });

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "server error" });
  }
});


/* EXPORT */
export default router;
