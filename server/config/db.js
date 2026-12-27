const mongoose = require("mongoose");

/**
 * Connect to MongoDB using MONGO_URI from the .env file.
 *
 * You must set MONGO_URI yourself, for example:
 *   MONGO_URI=mongodb://127.0.0.1:27017/examify
 * or an Atlas connection string.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri === "your_mongodb_connection_string") {
    console.error(
      "MONGO_URI is missing. Create server/.env and set MONGO_URI to your MongoDB connection string."
    );
    process.exit(1);
  }

  try {
    const connection = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${connection.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection failed. Check MONGO_URI in server/.env.");
    console.error(error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
