import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { Profile } from "@/lib/models";
import { currentUser } from "@/lib/auth";
import mongoose from "mongoose";
const inputSchema = z.object({ fullName: z.string().trim().min(2).max(100), gender: z.enum(["Bride", "Groom"]), dateOfBirth: z.string().datetime(), city: z.string().max(80).optional(), state: z.string().max(80).optional(), education: z.string().max(120).optional(), profession: z.string().max(120).optional(), about: z.string().max(2000).optional(), visibility: z.enum(["private", "members"]), consent: z.literal(true) });
function profileCode(id: number) { return `MSS-${new Date().getFullYear()}-${String(id).padStart(6, "0")}`; }
export async function GET(request: Request) {
  const user = await currentUser(); if (!user) return NextResponse.json({ error: "Sign in to search member profiles." }, { status: 401 });
  try {
    await connectDb(); const url = new URL(request.url); const page = Math.max(1, Number(url.searchParams.get("page")) || 1); const limit = Math.min(24, Math.max(1, Number(url.searchParams.get("limit")) || 12));
    const filter: Record<string, unknown> = { status: { $in: ["active", "verified"] }, visibility: "members" };
    for (const field of ["gender", "city", "state"] as const) { const value = url.searchParams.get(field); if (value) filter[field] = new RegExp(value.slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"); }
    const [items, total] = await Promise.all([Profile.find(filter).select("profileId fullName gender dateOfBirth city state education profession status updatedAt").sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(), Profile.countDocuments(filter)]);
    return NextResponse.json({ items: items.map((p) => ({ profileId: p.profileId, fullName: p.fullName, gender: p.gender, age: Math.floor((Date.now() - new Date(p.dateOfBirth).getTime()) / 31557600000), city: p.city, state: p.state, education: p.education, profession: p.profession, status: p.status, updatedAt: p.updatedAt })), total, page, pages: Math.ceil(total / limit) });
  } catch { return NextResponse.json({ error: "Search is temporarily unavailable." }, { status: 503 }); }
}
export async function POST(request: Request) {
  const user = await currentUser(); if (!user) return NextResponse.json({ error: "Sign in to create a profile." }, { status: 401 });
  try {
    const input = inputSchema.parse(await request.json()); const dob = new Date(input.dateOfBirth);
    const now = new Date(); const age = now.getUTCFullYear() - dob.getUTCFullYear() - (now.getUTCMonth() < dob.getUTCMonth() || (now.getUTCMonth() === dob.getUTCMonth() && now.getUTCDate() < dob.getUTCDate()) ? 1 : 0);
    const minimumAge = input.gender === "Groom" ? 21 : 18;
    if (age < minimumAge) return NextResponse.json({ error: "Profile owner must be at least 18 for brides and 21 for grooms." }, { status: 400 });
    await connectDb();
    // A counter document with atomic increment avoids collisions during concurrent profile creation.
    const Counter = mongoose.models.Counter || mongoose.model("Counter", new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } }));
    const counter = await Counter.findOneAndUpdate({ _id: `profile-${new Date().getFullYear()}` }, { $inc: { seq: 1 } }, { upsert: true, new: true });
    const profile = await Profile.create({ ...input, dateOfBirth: dob, owner: user._id, profileId: profileCode(counter.seq), status: "submitted", consentAt: new Date() });
    return NextResponse.json({ profile: { profileId: profile.profileId, status: profile.status } }, { status: 201 });
  } catch (error) { if (error instanceof z.ZodError) return NextResponse.json({ error: "Please complete the required fields and consent." }, { status: 400 }); return NextResponse.json({ error: "Profile could not be saved." }, { status: 503 }); }
}




