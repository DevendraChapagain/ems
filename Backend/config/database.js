import mongoose from "mongoose";

const connectDB = async (MONGO_URL) => {
  console.log("Connecting to MongoDB...");
  try {
    await mongoose.connect(MONGO_URL, {
      serverSelectionTimeoutMS: 15000,
    });
    console.log(`Connected to MongoDB (database: ${mongoose.connection.name})`);
  } catch (error) {
    // Only log the error message: it must never include the connection string.
    console.error("Error connecting to MongoDB:", error.message);
    process.exit(1);
  }
};

export default connectDB;
