"use client";

import { siteConfig } from "@/lib/site-config";
import type { LegalSection } from "./legal-content";
import { useLanguage } from "./i18n";

export function LegalDocument({ title, lead, sections }: { title: string; lead: string; sections: LegalSection[] }) {
  const { t } = useLanguage();
  return <main className="wrap legal-page">
    <header className="legal-heading"><p className="eyebrow">{t("MERA SINDHI SAATHI · LEGAL INFORMATION")}</p><h1>{t(title)}</h1><p className="content-lead">{t(lead)}</p>
      <p className="legal-dates"><span>{t("Effective date")}: {siteConfig.legalUpdatedAt}</span><span>{t("Last updated")}: {siteConfig.legalUpdatedAt}</span></p>
    </header>
    <div className="legal-layout">
      <details className="legal-toc" open>
        <summary>{t("On this page")}</summary>
        <nav aria-label={t("Table of contents")}><ol>{sections.map(section => <li key={section.id}><a href={`#${section.id}`}>{t(section.heading)}</a></li>)}</ol></nav>
      </details>
      <article className="legal-article">{sections.map(section => <section id={section.id} key={section.id} className="legal-section" aria-labelledby={`${section.id}-title`}><h2 id={`${section.id}-title`}>{t(section.heading)}</h2>{section.paragraphs.map(paragraph => <p key={paragraph}>{t(paragraph)}</p>)}</section>)}
        <address className="legal-contact"><strong>{t("Grievance Officer")}</strong><br /><strong>{t("Mera Sindhi Saathi")}</strong><br />{t(siteConfig.address)}<br /><a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a><br />{siteConfig.phones.map((phone, index) => <span key={phone}>{index > 0 ? " · " : ""}<a href={`tel:+91${phone}`}>+91 {phone}</a></span>)}</address>
      </article>
    </div>
  </main>;
}
