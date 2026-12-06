"use client";

import { siteConfig } from "@/lib/site-config";
import { useLanguage } from "../i18n";
import ContactForm from "./contact-form";

export default function Contact() {
  const { t } = useLanguage();
  return <main className="wrap contact-page">
    <header className="page-intro"><p className="eyebrow">{t("WE ARE HERE TO HELP")}</p><h1>{t("Contact us")}</h1><p className="muted">{t("Send a question, request help with your account, report a profile or make a privacy request.")}</p></header>
    <div className="contact-layout">
      <section className="contact-side" aria-labelledby="contact-details-title"><div className="card contact-details"><p className="eyebrow">{t("GET IN TOUCH")}</p><h2 id="contact-details-title">{t("Contact details")}</h2>
        <div className="contact-detail"><span className="contact-icon" aria-hidden="true">✉</span><div><span>{t("Email")}</span><a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a></div></div>
        <div className="contact-detail"><span className="contact-icon" aria-hidden="true">☎</span><div><span>{t("Phone")}</span>{siteConfig.phones.map(phone => <a key={phone} href={`tel:+91${phone}`}>+91 {phone}</a>)}</div></div>
        <div className="contact-detail"><span className="contact-icon" aria-hidden="true">⌖</span><div><span>{t("Address")}</span><address>{t("Mandsaur, Madhya Pradesh, India, 458001")}</address></div></div>
      </div>
      <div className="map-card"><iframe src={siteConfig.mapEmbedUrl} title={t("Map showing Mandsaur, Madhya Pradesh, India")} loading="lazy" referrerPolicy="no-referrer-when-downgrade"/><p>{t("If the map does not load, open the location in Google Maps.")}</p><a className="button button-outline map-link" href={siteConfig.mapOpenUrl} target="_blank" rel="noopener noreferrer">{t("Open in Google Maps")} <span aria-hidden="true">↗</span></a></div></section>
      <ContactForm />
    </div>
  </main>;
}
