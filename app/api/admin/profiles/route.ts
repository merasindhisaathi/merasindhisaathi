import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { Activity, Profile } from "@/lib/models";
import { currentUser } from "@/lib/auth";

const decisionSchema = z.object({ profileId: z.string().min(1), action: z.enum(["approve", "reject", "request_update"]), internalNote: z.string().max(1000).optional() });
async function moderator() {
  const user = await currentUser();
  if (!user) return { user: null, response: NextResponse.json({ error: "Sign in required." }, { status: 401 }) };
  if (user.role !== "admin" && user.role !== "moderator") return { user: null, response: NextResponse.json({ error: "Moderator access required." }, { status: 403 }) };
  return { user, response: null };
}
export async function GET() {
  const access = await moderator(); if (!access.user) return access.response;
  try {
    await connectDb();
    const profiles = await Profile.find({ status: { $in: ["submitted", "under_review"] } }).select("profileId fullName gender dateOfBirth city state education profession status visibility createdAt").sort({ createdAt: 1 }).limit(100).lean();
    return NextResponse.json({ profiles: profiles.map(profile => ({ profileId: profile.profileId, fullName: profile.fullName, gender: profile.gender, dateOfBirth: profile.dateOfBirth, city: profile.city, state: profile.state, education: profile.education, profession: profile.profession, status: profile.status, visibility: profile.visibility, createdAt: profile.createdAt })) });
  } catch { return NextResponse.json({ error: "Review queue is temporarily unavailable." }, { status: 503 }); }
}
export async function PATCH(request: Request) {
  const access = await moderator(); if (!access.user) return access.response;
  try {
    const { profileId, action, internalNote } = decisionSchema.parse(await request.json()); await connectDb();
    const status = action === "approve" ? "active" : action === "reject" ? "rejected" : "needs_update";
    const profile = await Profile.findOneAndUpdate({ profileId, status: { $in: ["submitted", "under_review"] } }, { status }, { new: true }).select("profileId status");
    if (!profile) return NextResponse.json({ error: "This profile is no longer awaiting review." }, { status: 409 });
    await Activity.create({ actor: access.user._id, action, targetProfileId: profileId, internalNote });
    return NextResponse.json({ profile: { profileId: profile.profileId, status: profile.status } });
  } catch (error) { if (error instanceof z.ZodError) return NextResponse.json({ error: "Invalid moderation decision." }, { status: 400 }); return NextResponse.json({ error: "The decision could not be recorded." }, { status: 503 }); }
}
