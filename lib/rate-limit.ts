import { createHash } from "node:crypto";
import { connectDb } from "@/lib/db";
import { LimitBucket } from "@/lib/models";

function clientAddress(request: Request) {
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",").at(-1)?.trim() || "unknown";
}
export async function enforceRateLimit(request: Request, scope: string, maxRequests = 10, windowSeconds = 900) {
  await connectDb();
  const now = Date.now(); const window = Math.floor(now / (windowSeconds * 1000));
  const digest = createHash("sha256").update(`${scope}:${clientAddress(request)}:${window}`).digest("hex");
  const expiresAt = new Date((window + 1) * windowSeconds * 1000 + 60000);
  try {
    const bucket = await LimitBucket.findByIdAndUpdate(digest, { $inc: { count: 1 }, $setOnInsert: { expiresAt } }, { upsert: true, new: true, setDefaultsOnInsert: true });
    return (bucket?.count ?? maxRequests + 1) <= maxRequests;
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      const bucket = await LimitBucket.findByIdAndUpdate(digest, { $inc: { count: 1 } }, { new: true });
      return (bucket?.count ?? maxRequests + 1) <= maxRequests;
    }
    throw error;
  }
}
