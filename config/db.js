const mongoose = require("mongoose");

const connectDB = async () => {
  let uri = process.env.MONGO_URI;

  try {
    await mongoose.connect(uri);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
  } catch (err) {
    console.log("Local MongoDB not available, starting in-memory server...");
    const { MongoMemoryServer } = require("mongodb-memory-server");
    const mongod = await MongoMemoryServer.create();
    uri = mongod.getUri();
    await mongoose.connect(uri);
    console.log("MongoDB in-memory server running");
  }
};

module.exports = connectDB;
