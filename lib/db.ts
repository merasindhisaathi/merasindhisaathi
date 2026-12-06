import mongoose from "mongoose";

type Cached = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const globalWithMongoose = globalThis as typeof globalThis & { mongooseCache?: Cached };
const cache = globalWithMongoose.mongooseCache ?? (globalWithMongoose.mongooseCache = { conn: null, promise: null });
function mongoUri() {
  const value = process.env.MONGODB_URI;
  if (!value) throw new Error("MONGODB_URI is required");
  return value;
}
export async function connectDb() {
  if (cache.conn) return cache.conn;
  if (!cache.promise) cache.promise = mongoose.connect(mongoUri(), { bufferCommands: false, maxPoolSize: 10 });
  cache.conn = await cache.promise;
  return cache.conn;
}
