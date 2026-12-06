"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../../i18n";

export default function ProfileForm() {
  const router = useRouter();
  const { t } = useLanguage();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const form = new FormData(event.currentTarget);
    const raw = String(form.get("dateOfBirth") || "");
    const dob = new Date(`${raw}T00:00:00.000Z`);
    const today = new Date();
    const age = today.getUTCFullYear() - dob.getUTCFullYear() - (today.getUTCMonth() < dob.getUTCMonth() || (today.getUTCMonth() === dob.getUTCMonth() && today.getUTCDate() < dob.getUTCDate()) ? 1 : 0);
    const minimumAge = form.get("gender") === "Groom" ? 21 : 18;
    if (age < minimumAge) { setMessage(t("Profile owner must be at least 18 for brides and 21 for grooms.")); setBusy(false); return; }
    const data: Record<string, string | boolean> = Object.fromEntries([...form.entries()].filter(([key]) => key !== "consent").map(([key, value]) => [key, String(value)]));
    data.dateOfBirth = dob.toISOString(); data.consent = form.get("consent") === "on";
    try {
      const response = await fetch("/api/profiles", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      router.push("/dashboard");
    } catch (reason) { setMessage(t(reason instanceof Error ? reason.message : "Unable to save profile.")); }
    finally { setBusy(false); }
  }
  return <form className="card profile-form" onSubmit={submit}>
    <div className="field"><label htmlFor="fullName">{t("Full name")} <span className="required-mark">*</span></label><input id="fullName" name="fullName" placeholder={t("Enter the person’s full name")} required minLength={2} maxLength={100}/></div>
    <div className="field"><label htmlFor="gender">{t("Profile for *")}</label><select id="gender" name="gender" required defaultValue=""><option value="" disabled>{t("Choose an option")}</option><option value="Bride">{t("Bride")}</option><option value="Groom">{t("Groom")}</option></select></div>
    <div className="field"><label htmlFor="dateOfBirth">{t("Date of birth *")}</label><input id="dateOfBirth" name="dateOfBirth" type="date" required/><small className="field-hint">{t("The minimum marriageable age is 18 for women and 21 for men.")}</small></div>
    <div className="form-row"><div className="field"><label htmlFor="city">{t("City")}</label><input id="city" name="city" placeholder={t("Enter city")} maxLength={80}/></div><div className="field"><label htmlFor="state">{t("State")}</label><input id="state" name="state" placeholder={t("Enter state")} maxLength={80}/></div></div>
    <div className="field"><label htmlFor="education">{t("Education")}</label><input id="education" name="education" placeholder={t("Highest education or qualification")} maxLength={120}/></div>
    <div className="field"><label htmlFor="profession">{t("Profession")}</label><input id="profession" name="profession" placeholder={t("Current profession or occupation")} maxLength={120}/></div>
    <div className="field"><label htmlFor="about">{t("A little about them")}</label><textarea id="about" name="about" placeholder={t("Share a short introduction")} rows={4} maxLength={2000}/><small className="field-hint">{t("Keep personal contact details out of this introduction.")}</small></div>
    <div className="field"><label htmlFor="visibility">{t("Who can discover this profile?")}</label><select id="visibility" name="visibility" defaultValue="private"><option value="private">{t("Only my family (private)")}</option><option value="members">{t("Signed-in members, after approval")}</option></select></div>
    <label className="consent-row"><input type="checkbox" name="consent" required/><span>{t("I confirm I have authority and the profile owner’s consent to submit this information and the selected visibility.")}</span></label>
    {message && <p className="form-error" role="alert" aria-live="polite">{message}</p>}
    <button className="button button-primary form-submit" disabled={busy}>{busy ? t("Saving…") : t("Submit for review")}</button>
  </form>;
}
