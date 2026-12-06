"use client";
import Link from "next/link";
import EditProfileForm from "./form";
import { useLanguage } from "../../../i18n";
type EditableProfile={profileId:string;fullName:string;gender:"Bride"|"Groom";dateOfBirth:string;city:string;state:string;education:string;profession:string;about:string;visibility:"private"|"members"};
export default function EditProfileView({profile}:{profile:EditableProfile}){const {t}=useLanguage();return <main className="wrap form-page"><p className="eyebrow">MERA SINDHI SAATHI</p><h1 className="serif">{t("Edit profile")}: {profile.fullName}</h1><p className="muted">{t("Saving profile changes returns it to review. The current version does not store contact information.")}</p><EditProfileForm profile={profile}/><Link className="text-link" href="/dashboard">← {t("Back to dashboard")}</Link></main>}
