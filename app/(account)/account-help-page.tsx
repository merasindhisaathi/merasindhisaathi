"use client";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { useLanguage } from "../i18n";

export default function AccountHelpPage({ mode, token }: { mode: "forgot" | "reset"; token?: string }) {
  const { t } = useLanguage();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage(""); setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    if (mode === "reset" && form.get("password") !== form.get("confirmPassword")) { setError("Passwords do not match."); return; }
    setBusy(true);
    try {
      const payload = mode === "forgot" ? { email: String(form.get("email") || "") } : { token, password: String(form.get("password") || "") };
      const response = await fetch(`/api/auth/${mode === "forgot" ? "forgot-password" : "reset-password"}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      setMessage(body.message || "Your password has been changed. You can now log in.");
      if (mode === "reset") formElement.reset();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Please try again."); }
    finally { setBusy(false); }
  }
  return <main className="wrap account-page"><section className="account-card"><p className="eyebrow">MERA SINDHI SAATHI</p><h1>{t(mode === "forgot" ? "Forgot password?" : "Choose a new password")}</h1><p className="muted">{t(mode === "forgot" ? "Enter your account email and we’ll send a reset link if an account exists." : "Choose a new password for your account. Reset links expire after 30 minutes.")}</p>
    <form onSubmit={submit}>
      {mode === "forgot" ? <div className="field"><label htmlFor="email">{t("Email")} *</label><input id="email" type="email" name="email" autoComplete="email" placeholder="name@example.com" required maxLength={254}/></div> : <>
        <div className="field"><label htmlFor="password">{t("New password")} *</label><div className="password-input"><input id="password" type={showPassword ? "text" : "password"} name="password" autoComplete="new-password" placeholder={t("Create a strong password")} minLength={12} maxLength={128} required/><button className="password-toggle" type="button" aria-label={t(showPassword ? "Hide password" : "Show password")} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{t(showPassword ? "Hide" : "Show")}</button></div><small className="field-hint">{t("Use at least 12 characters.")}</small></div>
        <div className="field"><label htmlFor="confirmPassword">{t("Confirm password")} *</label><div className="password-input"><input id="confirmPassword" type={showConfirm ? "text" : "password"} name="confirmPassword" autoComplete="new-password" placeholder={t("Re-enter your password")} minLength={12} maxLength={128} required/><button className="password-toggle" type="button" aria-label={t(showConfirm ? "Hide password" : "Show password")} aria-pressed={showConfirm} onClick={() => setShowConfirm(value => !value)}>{t(showConfirm ? "Hide" : "Show")}</button></div></div>
      </>}
      {error && <p className="form-error" role="alert" aria-live="polite">{t(error)}</p>}{message && <p className="form-success" role="status" aria-live="polite">{t(message)}</p>}
      <button className="button button-primary form-submit" disabled={busy}>{busy ? t("Please wait…") : t(mode === "forgot" ? "Send reset link" : "Save new password")}</button>
    </form><p className="account-back"><Link href="/login">← {t("Back to login")}</Link></p>
  </section></main>;
}
