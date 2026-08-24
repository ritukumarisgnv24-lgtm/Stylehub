import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import path from "path";
import { fileURLToPath } from "url";


dotenv.config();

const app = express();

// MIDDLEWARES
app.use(morgan('dev'));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ES module path fix
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ======================
// 📁 STATIC FILE SERVING
// ======================

// Serve frontend folder at root
const frontendPath = path.join(__dirname, "../frontend");
app.use(express.static(frontendPath));

// Additional static serving for root directory
app.use(express.static(path.join(__dirname, "../")));

// ======================
// 🎯 ROUTES
// ======================

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ 
    status: '✅ StyleHub backend running', 
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);


// Root route -> index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

// Login page route
app.get("/login", (req, res) => {
  res.sendFile(path.join(frontendPath, "login.html"));
});

// Optional: index shortcut route
app.get("/index", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

// Catch-all route for SPA: any unknown path -> index.html
app.get("*", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

// ======================
// ⚠️ ERROR HANDLER
// ======================
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.stack);
  res.status(500).json({ 
    msg: 'Something broke!',
    error: process.env.NODE_ENV === 'production' ? {} : err.message 
  });
});

// ======================
// 🚀 START SERVER (SINGLE MONGOOSE CONNECTION)
// ======================
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/stylehub';

mongoose
  .connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(() => {
    console.log("✅ MongoDB Connected");

    // ---- REMOVE OLD DUPLICATE INDEX (VERY IMPORTANT) ----
    mongoose.connection.once("open", async () => {
      try {
        await mongoose.connection.db.collection("orders").dropIndex("trackingId_1");
        console.log("✅ Old trackingId index removed - Now orders can have duplicate tracking IDs");
      } catch (err) {
        console.log("ℹ️ Index remove skipped (maybe does not exist)");
      }
    });

    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
      console.log(`📊 MongoDB URI: ${MONGODB_URI}`);
      console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🛠️  Mode: ${process.env.NODE_ENV === 'production' ? 'Production' : 'Development'}`);
    });
  })
  .catch((err) => {
    console.log("❌ MongoDB Connection Error:", err);
    process.exit(1);
  });