import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { User } from "@/lib/models";
import { enforceRateLimit } from "@/lib/rate-limit";
import { sendAppEmail } from "@/lib/email";

const schema = z.object({ token: z.string().min(40).max(100), password: z.string().min(12).max(128) });
export async function POST(request: Request) {
  try {
    const input = schema.parse(await request.json());
    if (!await enforceRateLimit(request, "reset-password", 8, 900)) return NextResponse.json({ error: "Too many password reset attempts. Try again later." }, { status: 429 });
    await connectDb();
    const tokenHash = createHash("sha256").update(input.token).digest("hex");
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await User.findOneAndUpdate(
      { passwordResetTokenHash: tokenHash, passwordResetExpiresAt: { $gt: new Date() }, status: "active" },
      { $set: { passwordHash }, $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 } },
      { new: true },
    ).select("email");
    if (!user) return NextResponse.json({ error: "This reset link is invalid or expired. Request another one." }, { status: 400 });
    await sendAppEmail({ to: user.email, subject: "Your Mera Sindhi Saathi password was changed", text: "Your password was just changed. If you did not make this change, contact the site administrator.", html: "<main style=\"font-family:Arial,sans-serif;color:#302526;max-width:560px;margin:24px auto;padding:28px;border:1px solid #e9dfd5;border-radius:16px\"><p style=\"color:#b78a3d;letter-spacing:2px;font-size:12px\">MERA SINDHI SAATHI</p><h1 style=\"color:#760f1c;font-family:Georgia,serif\">Password changed</h1><p>Your password was just changed. If you did not make this change, contact the site administrator.</p></main>" }).catch(() => { console.error("Password change notice could not be delivered."); return false; });
    return NextResponse.json({ message: "Your password has been changed. You can now log in." });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Use a password with at least 12 characters." }, { status: 400 });
    return NextResponse.json({ error: "Password reset is temporarily unavailable." }, { status: 503 });
  }
}
