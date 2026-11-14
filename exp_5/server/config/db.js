const mongoose = require("mongoose");

// Connects to MongoDB Atlas using the address stored in .env (MONGODB_URI)
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB connected: database "${mongoose.connection.name}"`);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1); // stop the server: it is useless without a database
  }
}

module.exports = connectDB;
