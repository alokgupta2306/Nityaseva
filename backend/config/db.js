import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDB = async () => {
  if (!env.mongodbUri) {
    throw new Error("MONGODB_URI is missing in environment variables");
  }
  await mongoose.connect(env.mongodbUri);
  console.log("Connected to MongoDB");
};