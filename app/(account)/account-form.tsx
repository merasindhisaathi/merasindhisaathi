"use client";
import { FormEvent,useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "../i18n";
export default function AccountForm({mode}:{mode:"login"|"register"}){
  const router=useRouter();const {t}=useLanguage();const [error,setError]=useState("");const [busy,setBusy]=useState(false);const [showPassword,setShowPassword]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();setError("");const form=new FormData(event.currentTarget);if(mode==="register"&&form.get("password")!==form.get("confirmPassword")){setError("Passwords do not match.");return}if(mode==="register"&&form.get("termsConsent")!=="on"){setError("I agree to the Terms and Privacy Policy.");return}setBusy(true);const payload:Record<string,unknown>=Object.fromEntries(form.entries());delete payload.confirmPassword;if(mode==="register")payload.termsConsent=true;try{const response=await fetch(`/api/auth/${mode}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});const body=await response.json();if(!response.ok)throw new Error(body.error);router.push("/dashboard");}catch(reason){setError(t(reason instanceof Error?reason.message:"Please try again."));}finally{setBusy(false)}}
  return <form onSubmit={submit}>
    {mode==="register"&&<><div className="field"><label htmlFor="displayName">{t("Full name")} <span className="required-mark">*</span></label><input id="displayName" name="displayName" autoComplete="name" placeholder={t("Enter your full name")} required minLength={2} maxLength={100}/></div><div className="field"><label htmlFor="accountFor">{t("Creating account for")} <span className="required-mark">*</span></label><select id="accountFor" name="accountFor" defaultValue="self" required><option value="self">{t("Myself")}</option><option value="son">{t("My son")}</option><option value="daughter">{t("My daughter")}</option><option value="relative">{t("A family member")}</option></select></div></>}
    <div className="field"><label htmlFor="email">{t("Email")} <span className="required-mark">*</span></label><input id="email" name="email" type="email" autoComplete="email" placeholder="name@example.com" required maxLength={254}/></div>
    <div className="field"><label htmlFor="password">{t("Password")} <span className="required-mark">*</span></label><div className="password-input"><input id="password" name="password" type={showPassword?"text":"password"} autoComplete={mode==="login"?"current-password":"new-password"} placeholder={mode==="login"?t("Enter your password"):t("Create a strong password")} required minLength={mode==="register"?12:1} maxLength={128}/><button type="button" className="password-toggle" aria-pressed={showPassword} onClick={()=>setShowPassword(value=>!value)}>{t(showPassword?"Hide":"Show")}</button></div>{mode==="register"&&<small className="field-hint">{t("Use at least 12 characters.")}</small>}</div>
    {mode==="register"&&<><div className="field"><label htmlFor="confirmPassword">{t("Confirm password")} <span className="required-mark">*</span></label><input id="confirmPassword" name="confirmPassword" type={showPassword?"text":"password"} autoComplete="new-password" placeholder={t("Re-enter your password")} required minLength={12} maxLength={128}/></div><label className="consent-row"><input type="checkbox" name="termsConsent" required/><span>{t("I agree to the Terms and Privacy Policy.")} <Link href="/terms">{t("Terms")}</Link> · <Link href="/privacy">{t("Privacy")}</Link></span></label></>}
    {error&&<p className="form-error" role="alert" aria-live="polite">{t(error)}</p>}
    <button disabled={busy} className="button button-primary form-submit">{busy?t("Please wait…"):t(mode==="login"?"Log in":"Create account")}</button>
    <p className="muted account-switch">{mode==="login"?<>{t("New here?")} <Link href="/register">{t("Create an account")}</Link></>:<>{t("Already registered?")} <Link href="/login">{t("Log in")}</Link></>}</p>
  </form>
}



