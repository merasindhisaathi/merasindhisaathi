"use client";
import Link from "next/link";
import { useLanguage } from "../i18n";
import AdminQueue from "./queue";
type QueueProfile={profileId:string;fullName:string;gender:string;dateOfBirth:string;city?:string;state?:string;education?:string;profession?:string;status:string;visibility:string};
export default function AdminShell({profiles}:{profiles:QueueProfile[]}){const {t}=useLanguage();return <main className="wrap admin-page"><p className="eyebrow">MERA SINDHI SAATHI</p><h1 className="serif">{t("Profile review")}</h1><p className="muted">{t("Review submitted profiles. Approval makes a profile discoverable only when its owner selected member visibility. Approval does not mean verified.")}</p><Link href="/dashboard" className="text-link">← {t("Dashboard")}</Link><AdminQueue initialProfiles={profiles}/></main>}
