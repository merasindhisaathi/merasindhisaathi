import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { siteConfig } from "@/lib/site-config";
import { enforceRateLimit } from "@/lib/rate-limit";
import { escapeHtml, isAppEmailConfigured, sendAppEmail } from "@/lib/email";

// Keep multipart requests below Vercel's default 4.5 MB function payload cap.
const MAX_FILE = 3 * 1024 * 1024;
const MAX_TOTAL = 4 * 1024 * 1024;
const subjects = ["General enquiry", "Registration help", "Profile or account issue", "Report a profile", "Privacy or data request", "Feedback", "Other"] as const;
const schema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(30).optional().transform(value => value?.replace(/[\s()-]/g, "")).refine(value => !value || /^(?:\+91)?[6-9]\d{9}$/.test(value)),
  subject: z.enum(subjects),
  message: z.string().trim().min(10).max(3000),
  consent: z.literal("on"),
  website: z.string().max(200),
});

function safeFilename(name: string, index: number) {
  const ext = name.toLowerCase().match(/\.(jpg|jpeg|png|webp|pdf)$/)?.[1];
  const normalized = name.normalize("NFKC").replace(/\.[^.]*$/, "").replace(/[^a-zA-Z0-9_-]+/g, "_").replace(/^[_\-.]+|[_\-.]+$/g, "").slice(0, 64) || `attachment_${index + 1}`;
  return `${normalized}.${ext === "jpeg" ? "jpg" : ext}`;
}

function signature(bytes: Uint8Array) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { mime: "image/jpeg", ext: ["jpg", "jpeg"] };
  if (bytes.length >= 8 && bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10") return { mime: "image/png", ext: ["png"] };
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return { mime: "image/webp", ext: ["webp"] };
  if (bytes.length >= 5 && String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-") return { mime: "application/pdf", ext: ["pdf"] };
  return null;
}

export async function POST(request: Request) {
  const declaredSize = Number(request.headers.get("content-length") || 0);
  if (declaredSize > MAX_TOTAL + 256 * 1024) return NextResponse.json({ error: "Attachments exceed the total 4 MB limit." }, { status: 413 });
  try {
    const form = await request.formData();
    const input = schema.safeParse({ fullName: form.get("fullName"), email: form.get("email"), phone: form.get("phone") || "", subject: form.get("subject"), message: form.get("message"), consent: form.get("consent"), website: form.get("website") || "" });
    if (!input.success) return NextResponse.json({ error: "Check the required fields and email address." }, { status: 400 });
    const reference = randomUUID().slice(0, 8).toUpperCase();
    if (input.data.website) return NextResponse.json({ success: true, reference });
    const fileEntries = form.getAll("attachments");
    if (fileEntries.some(value => typeof value === "string" && value.length > 0)) return NextResponse.json({ error: "One or more files have an unsupported or mismatched file type." }, { status: 400 });
    const files = fileEntries.filter((value): value is File => typeof value === "object" && value !== null && "arrayBuffer" in value && "name" in value && "size" in value && value.size > 0);
    if (files.length > 5) return NextResponse.json({ error: "Attach no more than five files." }, { status: 400 });
    let total = 0;
    for (const file of files) {
      total += file.size;
      if (file.size > MAX_FILE) return NextResponse.json({ error: "Each file must be 3 MB or smaller." }, { status: 400 });
      if (total > MAX_TOTAL) return NextResponse.json({ error: "Attachments exceed the total 4 MB limit." }, { status: 400 });
      const ext = file.name.toLowerCase().split(".").pop() || "";
      const allowedMime: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", pdf: "application/pdf" };
      if (!allowedMime[ext] || (file.type && file.type !== allowedMime[ext])) return NextResponse.json({ error: "One or more files have an unsupported or mismatched file type." }, { status: 400 });
    }
    if (!await enforceRateLimit(request, "contact", 5, 900)) return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
    if (!isAppEmailConfigured()) return NextResponse.json({ error: "The contact form is temporarily unavailable. Please use the email or phone details on this page." }, { status: 503 });
    const attachments: { filename: string; content: string }[] = [];
    for (const [index, file] of files.entries()) {
      const ext = file.name.toLowerCase().split(".").pop() || "";
      const bytes = new Uint8Array(await file.arrayBuffer());
      const detected = signature(bytes);
      if (!detected || !detected.ext.includes(ext) || (file.type && file.type !== detected.mime)) return NextResponse.json({ error: "One or more files have an unsupported or mismatched file type." }, { status: 400 });
      attachments.push({ filename: safeFilename(file.name, index), content: Buffer.from(bytes).toString("base64") });
    }
    const { fullName, email, phone, subject, message } = input.data;
    const text = `Contact reference: ${reference}\nName: ${fullName}\nEmail: ${email}\nPhone: ${phone || "Not provided"}\nSubject: ${subject}\n\n${message}\n\nAttachments: ${attachments.map(file => file.filename).join(", ") || "None"}`;
    const html = `<h2>Contact enquiry ${reference}</h2><p><strong>Name:</strong> ${escapeHtml(fullName)}<br><strong>Email:</strong> ${escapeHtml(email)}<br><strong>Phone:</strong> ${escapeHtml(phone || "Not provided")}<br><strong>Subject:</strong> ${escapeHtml(subject)}</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p><p>Attachments: ${attachments.map(file => escapeHtml(file.filename)).join(", ") || "None"}</p>`;
    const sent = await sendAppEmail({ to: siteConfig.email, replyTo: email, subject: `[Mera Sindhi Saathi ${reference}] ${subject}`, text, html, attachments });
    if (!sent) return NextResponse.json({ error: "We could not deliver your message right now. Please use the email or phone details on this page." }, { status: 502 });
    return NextResponse.json({ success: true, reference });
  } catch (error) {
    console.error("Contact submission failed.", { error: error instanceof Error ? error.name : "Unknown error" });
    return NextResponse.json({ error: "We could not deliver your message right now. Please use the email or phone details on this page." }, { status: 503 });
  }
}
