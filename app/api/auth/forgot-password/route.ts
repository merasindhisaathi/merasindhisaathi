import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { User } from "@/lib/models";
import { enforceRateLimit } from "@/lib/rate-limit";
import { escapeHtml, sendAppEmail } from "@/lib/email";

const schema = z.object({ email: z.string().email().max(254) });
const generic = { message: "If an account exists for that email, a reset link will be sent." };
export async function POST(request: Request) {
  try {
    const { email: rawEmail } = schema.parse(await request.json());
    if (!await enforceRateLimit(request, "forgot-password", 5, 900)) return NextResponse.json(generic);
    await connectDb();
    const user = await User.findOne({ email: rawEmail.toLowerCase().trim(), status: "active" }).select("email displayName");
    if (!user) return NextResponse.json(generic);
    const token = randomBytes(32).toString("base64url");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    user.set({ passwordResetTokenHash: tokenHash, passwordResetExpiresAt: new Date(Date.now() + 30 * 60 * 1000) });
    await user.save();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (siteUrl) {
      const resetUrl = `${siteUrl.replace(/\/$/, "")}/reset-password/${token}`;
      const safeName = escapeHtml(user.displayName);
      await sendAppEmail({
        to: user.email,
        subject: "Reset your Mera Sindhi Saathi password",
        text: `Hello ${user.displayName}, use this link within 30 minutes to reset your password: ${resetUrl}. If you did not request this, you can ignore this email.`,
        html: `<main style="font-family:Arial,sans-serif;color:#302526;max-width:560px;margin:24px auto;padding:28px;border:1px solid #e9dfd5;border-radius:16px"><p style="color:#b78a3d;letter-spacing:2px;font-size:12px">MERA SINDHI SAATHI</p><h1 style="color:#760f1c;font-family:Georgia,serif">Password reset</h1><p>Hello ${safeName},</p><p>We received a request to reset your password. This link expires in 30 minutes.</p><p><a href="${resetUrl}" style="display:inline-block;padding:13px 20px;border-radius:8px;background:#760f1c;color:#fff;text-decoration:none">Choose a new password</a></p><p>If you did not request this, you can ignore this email.</p></main>`,
      }).catch(() => { console.error("Password reset email could not be delivered."); return false; });
    }
    return NextResponse.json(generic);
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    return NextResponse.json({ error: "Password reset is temporarily unavailable." }, { status: 503 });
  }
}
