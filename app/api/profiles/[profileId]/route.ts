import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { Profile } from "@/lib/models";
import { currentUser } from "@/lib/auth";

const updateSchema = z.object({ fullName: z.string().trim().min(2).max(100), gender: z.enum(["Bride", "Groom"]), dateOfBirth: z.string().datetime(), city: z.string().max(80).optional(), state: z.string().max(80).optional(), education: z.string().max(120).optional(), profession: z.string().max(120).optional(), about: z.string().max(2000).optional(), visibility: z.enum(["private", "members"]), consent: z.literal(true) });
type Context = { params: Promise<{ profileId: string }> };
function publicProfile(profile: { profileId: string; fullName: string; gender: string; dateOfBirth: Date; city?: string; state?: string; education?: string; profession?: string; about?: string; status: string; updatedAt?: Date }) {
  const today = new Date(); const birth = new Date(profile.dateOfBirth);
  const age = today.getUTCFullYear() - birth.getUTCFullYear() - (today.getUTCMonth() < birth.getUTCMonth() || (today.getUTCMonth() === birth.getUTCMonth() && today.getUTCDate() < birth.getUTCDate()) ? 1 : 0);
  return { profileId: profile.profileId, fullName: profile.fullName, gender: profile.gender, age, city: profile.city, state: profile.state, education: profile.education, profession: profile.profession, about: profile.about, status: profile.status, updatedAt: profile.updatedAt };
}
export async function GET(_request: Request, { params }: Context) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in to view profiles." }, { status: 401 });
  try {
    await connectDb(); const { profileId } = await params;
    const profile = await Profile.findOne({ profileId, status: { $nin: ["removed", "rejected"] } }).select("profileId owner fullName gender dateOfBirth city state education profession about status visibility updatedAt").lean();
    if (!profile) return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    const isOwner = String(profile.owner) === String(user._id);
    const isDiscoverable = ["active", "verified"].includes(profile.status) && profile.visibility === "members";
    if (!isOwner && !isDiscoverable) return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    return NextResponse.json({ profile: publicProfile(profile) });
  } catch { return NextResponse.json({ error: "Profile is temporarily unavailable." }, { status: 503 }); }
}
export async function PUT(request: Request, { params }: Context) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in to edit this profile." }, { status: 401 });
  try {
    const input = updateSchema.parse(await request.json()); const dob = new Date(input.dateOfBirth); const today = new Date();
    const age = today.getUTCFullYear() - dob.getUTCFullYear() - (today.getUTCMonth() < dob.getUTCMonth() || (today.getUTCMonth() === dob.getUTCMonth() && today.getUTCDate() < dob.getUTCDate()) ? 1 : 0);
    if (age < 18) return NextResponse.json({ error: "Profile owners must be at least 18." }, { status: 400 });
    await connectDb(); const { profileId } = await params;
    const profile = await Profile.findOneAndUpdate({ profileId, owner: user._id, status: { $nin: ["removed", "rejected"] } }, { ...input, dateOfBirth: dob, status: "submitted", consentAt: new Date() }, { new: true, runValidators: true }).select("profileId status");
    if (!profile) return NextResponse.json({ error: "Profile not found or not owned by this account." }, { status: 404 });
    return NextResponse.json({ profile: { profileId: profile.profileId, status: profile.status } });
  } catch (error) { if (error instanceof z.ZodError) return NextResponse.json({ error: "Please complete the required fields and consent." }, { status: 400 }); return NextResponse.json({ error: "Profile could not be updated." }, { status: 503 }); }
}
