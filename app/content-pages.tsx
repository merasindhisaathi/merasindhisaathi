"use client";
import { useLanguage } from "./i18n";
export function ContentPage({title,lead,sections}:{title:string;lead:string;sections:{heading:string;text:string}[]}){const {t}=useLanguage();return <main className="wrap content-page"><p className="eyebrow">MERA SINDHI SAATHI</p><h1>{t(title)}</h1><p className="content-lead">{t(lead)}</p>{sections.map((section,index)=><section key={index}><h2>{t(section.heading)}</h2><p>{t(section.text)}</p></section>)}{title.includes("Draft for legal review")&&<p className="legal-review-note">{t("Draft for legal review")}</p>}</main>}
