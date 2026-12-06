import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { User } from "@/lib/models";
import { assertSessionSecretConfigured, issueSession } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import { escapeHtml, sendAppEmail } from "@/lib/email";
const schema = z.object({ email: z.string().email().max(254), password: z.string().min(12).max(128), displayName: z.string().trim().min(2).max(100), accountFor: z.enum(["self", "son", "daughter", "relative"]), termsConsent: z.literal(true), adultConfirmation: z.literal(true) });
export async function POST(request: Request) {
  try {
    const input = schema.parse(await request.json());
    assertSessionSecretConfigured();
    await connectDb();
    const email = input.email.toLowerCase().trim();
    if (!await enforceRateLimit(request, "register", 8, 900)) return NextResponse.json({ error: "Too many registration attempts. Try again later." }, { status: 429 });
    if (await User.exists({ email })) return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
    const user = await User.create({ email, displayName: input.displayName, accountFor: input.accountFor, termsAcceptedAt: new Date(), privacyAcceptedAt: new Date(), passwordHash: await bcrypt.hash(input.password, 12) });
    await issueSession(String(user._id));
    const safeName = escapeHtml(user.displayName);
    await sendAppEmail({ to: user.email, subject: "Welcome to Mera Sindhi Saathi", text: `Hello ${user.displayName}, your account is ready. You can now sign in and create a matrimonial profile.`, html: `<main style="font-family:Arial,sans-serif;color:#302526;max-width:560px;margin:24px auto;padding:28px;border:1px solid #e9dfd5;border-radius:16px"><p style="color:#b78a3d;letter-spacing:2px;font-size:12px">MERA SINDHI SAATHI</p><h1 style="color:#760f1c;font-family:Georgia,serif">Welcome, ${safeName}</h1><p>Your account is ready. Sign in to create and manage matrimonial profiles with care and consent.</p><p style="color:#716965">Your profile remains private unless you choose member discovery.</p></main>` }).catch(() => { console.error("Welcome email could not be delivered."); return false; });
    return NextResponse.json({ user: { email: user.email } }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Enter a valid email and a password with at least 12 characters." }, { status: 400 });
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
    const configIssue = error instanceof Error && /^(MONGODB_URI|SESSION_SECRET)/.test(error.message) ? error.message : undefined;
    console.error("Registration request failed.", { error: configIssue ?? (error instanceof Error ? error.name : "Unknown error") });
    return NextResponse.json({ error: "Registration is temporarily unavailable." }, { status: 503 });
  }
}





