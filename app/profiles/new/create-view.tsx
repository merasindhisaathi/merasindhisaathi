"use client";
import Link from "next/link";
import ProfileForm from "./profile-form";
import { useLanguage } from "../../i18n";
export default function ProfileCreation(){const {t}=useLanguage();return <main className="wrap form-page"><p className="eyebrow">MERA SINDHI SAATHI</p><h1 className="serif">{t("Create a matrimonial profile")}</h1><p className="muted">{t("Your profile will be submitted for review. Contact details are not collected or displayed here.")}</p><ProfileForm/><Link className="text-link" href="/dashboard">← {t("Back to dashboard")}</Link></main>}
