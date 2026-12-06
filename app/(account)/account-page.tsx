"use client";
import Link from "next/link";
import AccountForm from "./account-form";
import { useLanguage } from "../i18n";
export default function AccountPage({mode}:{mode:"login"|"register"}){const {t}=useLanguage();return <main className="wrap account-page"><section className="account-card"><p className="eyebrow">MERA SINDHI SAATHI</p><h1>{t(mode==="login"?"Welcome back":"Create your account")}</h1><p className="muted">{t(mode==="login"?"Log in to manage your family profiles.":"A free account for you and your family.")}</p><AccountForm mode={mode}/><p className="account-back"><Link href="/">← {t("Back to home")}</Link></p></section></main>}
