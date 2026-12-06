"use client";

import { FormEvent, useRef, useState } from "react";
import Image from "next/image";
import { useLanguage } from "../i18n";

type LocalFile = { file: File; preview?: string };
const allowed: Record<string, string[]> = { jpg: ["image/jpeg"], jpeg: ["image/jpeg"], png: ["image/png"], webp: ["image/webp"], pdf: ["application/pdf"] };
const maxFile = 3 * 1024 * 1024;
const maxTotal = 4 * 1024 * 1024;

export default function ContactForm() {
  const { t } = useLanguage();
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<LocalFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [messageLength, setMessageLength] = useState(0);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  function release(items: LocalFile[]) { for (const item of items) if (item.preview) URL.revokeObjectURL(item.preview); }
  function addFiles(list: FileList | File[]) {
    setError("");
    const incoming = Array.from(list);
    if (files.length + incoming.length > 5) { setError(t("Attach no more than five files.")); return; }
    if (incoming.some(file => file.size > maxFile)) { setError(t("Each file must be 3 MB or smaller.")); return; }
    if ([...files, ...incoming].reduce((sum, file) => sum + (file instanceof File ? file.size : file.file.size), 0) > maxTotal) { setError(t("Attachments exceed the total 4 MB limit.")); return; }
    const invalid = incoming.some(file => { const ext = file.name.toLowerCase().split(".").pop() || ""; return !allowed[ext] || !allowed[ext].includes(file.type); });
    if (invalid) { setError(t("Choose JPG, PNG, WEBP or PDF files only.")); return; }
    setFiles(previous => [...previous, ...incoming.map(file => ({ file, preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined }))]);
  }
  function removeFile(index: number) {
    setFiles(previous => { const next = [...previous]; const [removed] = next.splice(index, 1); release([removed]); return next; });
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setReference("");
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    setBusy(true);
    try {
      const data = new FormData(form);
      data.delete("attachments");
      files.forEach(item => data.append("attachments", item.file, item.file.name));
      const response = await fetch("/api/contact", { method: "POST", body: data });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "We could not deliver your message right now. Please use the email or phone details on this page.");
      setReference(body.reference);
      form.reset(); setMessageLength(0); release(files); setFiles([]);
    } catch (reason) {
      const text = t(reason instanceof Error ? reason.message : "Please try again.");
      setError(text); nameRef.current?.focus();
    } finally { setBusy(false); }
  }

  return <form ref={formRef} className="card profile-form contact-form" onSubmit={submit} noValidate>
    <h2>{t("Send us a message")}</h2>
    <div className="field"><label htmlFor="contact-name">{t("Full name")} *</label><input ref={nameRef} id="contact-name" name="fullName" autoComplete="name" placeholder={t("Enter your full name")} required minLength={2} maxLength={100} aria-describedby="contact-name-help"/><small id="contact-name-help" className="field-hint">{t("Use the name we should use when replying.")}</small></div>
    <div className="field"><label htmlFor="contact-email">{t("Email")} *</label><input id="contact-email" name="email" type="email" autoComplete="email" placeholder="name@example.com" required maxLength={254}/></div>
    <div className="field"><label htmlFor="contact-phone">{t("Phone (optional)")}</label><input id="contact-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder={t("10-digit Indian mobile number")} pattern="(?:\+91[\s-]?)?[6-9][0-9]{9}" maxLength={20}/><small className="field-hint">{t("Enter a 10-digit Indian mobile number, optionally with +91.")}</small></div>
    <div className="field"><label htmlFor="contact-subject">{t("Subject")} *</label><select id="contact-subject" name="subject" defaultValue="" required><option value="" disabled>{t("Choose a subject")}</option>{["General enquiry", "Registration help", "Profile or account issue", "Report a profile", "Privacy or data request", "Feedback", "Other"].map(value => <option key={value} value={value}>{t(value)}</option>)}</select></div>
    <div className="field"><label htmlFor="contact-message">{t("Message")} *</label><textarea id="contact-message" name="message" required minLength={10} maxLength={3000} rows={6} placeholder={t("Tell us how we can help.")} onChange={event => setMessageLength(event.target.value.length)} aria-describedby="contact-message-count"/><small id="contact-message-count" className="field-hint character-count">{messageLength} / 3000 {t("characters")}</small></div>
      <div className="field"><span className="field-label">{t("Attachments (optional)")}</span><div className={`upload-drop${dragging ? " upload-drop-active" : ""}`} onDragOver={event => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={event => { event.preventDefault(); setDragging(false); addFiles(event.dataTransfer.files); }}><p>{t("Drop files here or choose files")}</p><p className="field-hint">{t("Up to 5 files; JPG, PNG, WEBP or PDF; 3 MB each and 4 MB total.")}</p><label className="button button-outline upload-button" htmlFor="contact-files">{t("Choose files")}</label><input className="sr-only" id="contact-files" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf" multiple onChange={event => { if (event.target.files) addFiles(event.target.files); event.currentTarget.value = ""; }} /></div>
      <small className="field-hint">{t("Do not upload sensitive identity documents unless support asks for them.")}</small>
      {files.length > 0 && <ul className="upload-list">{files.map((item, index) => <li key={`${item.file.name}-${item.file.lastModified}-${index}`}>{item.preview ? <Image src={item.preview} alt="" width={48} height={48} unoptimized/> : <span className="file-badge" aria-hidden="true">PDF</span>}<span className="upload-name">{item.file.name} · {(item.file.size / 1024 / 1024).toFixed(2)} MB</span><button type="button" className="upload-remove" onClick={() => removeFile(index)} aria-label={`${t("Remove file")}: ${item.file.name}`}>{t("Remove")}</button></li>)}</ul>}</div>
    <label className="consent-row contact-consent"><input type="checkbox" name="consent" required/><span>{t("I agree to the Privacy Policy being used to respond to this enquiry.")} <a href="/privacy">{t("Privacy Policy")}</a></span></label>
    <div className="honeypot" aria-hidden="true"><label htmlFor="contact-website">Website</label><input id="contact-website" name="website" tabIndex={-1} autoComplete="off"/></div>
    {error && <p className="form-error" role="alert" aria-live="assertive">{error}</p>}
    {reference && <p className="form-success" role="status" aria-live="polite">{t("Your message was sent. Reference")}: <strong>{reference}</strong></p>}
    <button className="button button-primary form-submit" type="submit" disabled={busy}>{busy ? t("Sending…") : t("Send message")}</button>
  </form>;
}
