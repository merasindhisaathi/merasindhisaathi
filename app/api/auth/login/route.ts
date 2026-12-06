import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { User } from "@/lib/models";
import { issueSession } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";
export async function POST(request: Request) {
  try {
    const { email, password } = z.object({ email: z.string().email(), password: z.string().min(1).max(128) }).parse(await request.json());
    if (!await enforceRateLimit(request, `login:${email.toLowerCase()}`, 10, 900)) return NextResponse.json({ error: "Too many login attempts. Try again later." }, { status: 429 });
    await connectDb(); const user = await User.findOne({ email: email.toLowerCase().trim(), status: "active" }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    await issueSession(String(user._id)); return NextResponse.json({ user: { email: user.email } });
  } catch (error) { const code = error instanceof z.ZodError ? 400 : 503; return NextResponse.json({ error: code === 400 ? "Enter a valid email and password." : "Login is temporarily unavailable." }, { status: code }); }
}



