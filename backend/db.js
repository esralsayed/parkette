// db.js
import mongoose from "mongoose";

let connecting = null;

// Connects once and reuses the connection. If connecting fails, the next call
// tries again: on serverless hosting a new instance can hit a brief network
// error on its first attempt, and Mongoose does not retry that by itself.
export function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();

  if (!connecting) {
    connecting = mongoose
      .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 })
      .then(() => console.log("✅ MongoDB Connected"))
      .catch((err) => {
        connecting = null;
        console.error("❌ MongoDB connection failed:", err.message);
        throw err;
      });
  }
  return connecting;
}
