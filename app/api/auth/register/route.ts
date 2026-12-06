import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { User } from "@/lib/models";
import { issueSession } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";
const schema = z.object({ email: z.string().email().max(254), password: z.string().min(12).max(128), displayName: z.string().trim().min(2).max(100), accountFor: z.enum(["self", "son", "daughter", "relative"]), termsConsent: z.literal(true) });
export async function POST(request: Request) {
  try {
    const input = schema.parse(await request.json()); await connectDb();
    const email = input.email.toLowerCase().trim();
    if (!await enforceRateLimit(request, "register", 8, 900)) return NextResponse.json({ error: "Too many registration attempts. Try again later." }, { status: 429 });
    if (await User.exists({ email })) return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
    const user = await User.create({ email, displayName: input.displayName, accountFor: input.accountFor, termsAcceptedAt: new Date(), privacyAcceptedAt: new Date(), passwordHash: await bcrypt.hash(input.password, 12) });
    await issueSession(String(user._id));
    return NextResponse.json({ user: { email: user.email } }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Enter a valid email and a password with at least 12 characters." }, { status: 400 });
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
    return NextResponse.json({ error: "Registration is temporarily unavailable." }, { status: 503 });
  }
}





