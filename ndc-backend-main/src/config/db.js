console.log("Loading db.js module...");
const dns = require('dns');
dns.setServers(['8.8.8.8']);
const mongoose = require("mongoose");

async function connectDB() {
  console.log("connectDB() called, retrieving MONGO_URI...");
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error("connectDB error: MONGO_URI is not set");
    throw new Error("MONGO_URI is not set");
  }
  console.log("MONGO_URI retrieved. Attempting to connect to MongoDB...");
  try {
    await mongoose.connect(uri);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;
  }
}

module.exports = { connectDB };
