"use client";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "./i18n";

const steps = [
  { number: "01", title: "Create a family account", text: "Sign up and manage matrimonial profiles with the knowledge and permission of your family member." },
  { number: "02", title: "Share your story", text: "Add the details that matter and choose whether your profile stays private or can be discovered by members." },
  { number: "03", title: "Connect with care", text: "Explore approved community profiles and make introductions with respect and consent." },
];

export default function Home() {
  const { t } = useLanguage();
  return <main>
    <section className="hero"><div className="wrap hero-grid">
      <div className="hero-copy-block"><p className="eyebrow"><span className="eyebrow-dot" />{t("A COMMUNITY THAT FEELS LIKE FAMILY")}</p><h1>{t("Find your person.")}<br /><em>{t("Keep your roots close.")}</em></h1>
        <p className="hero-copy">{t("A thoughtful, free matrimonial space for Sindhi individuals and families to meet, share and begin a new chapter.")}</p>
        <div className="hero-actions"><Link href="/register" className="button button-primary">{t("Create a free account")}<span aria-hidden="true">↗</span></Link><Link href="/search" className="button button-outline">{t("Explore profiles")}<span aria-hidden="true">→</span></Link></div>
        <p className="privacy-note"><span aria-hidden="true">✦</span>{t("Your profile stays private until you choose to share it.")}</p>
      </div>
      <aside className="hero-art" aria-label={t("A thoughtful beginning") }><div className="art-wash"/><div className="art-frame"><span className="art-kicker">{t("MERA SINDHI SAATHI")}</span><Image src="/only-logo.png" alt={t("The Mera Sindhi Saathi logo showing two figures, flowing loops and floral motifs in maroon and gold.")} width={1254} height={1254} priority/><div className="art-caption"><span className="art-seal">✦</span><span>{t("A meaningful connection begins with understanding where we come from.")}</span></div></div><span className="art-orbit orbit-one"/><span className="art-orbit orbit-two"/></aside>
    </div><div className="hero-bottomline"><div className="wrap"><span>{t("Thoughtful introductions")}</span><span className="bottomline-rule"/><span>{t("Family guided")}</span><span className="bottomline-rule"/><span>{t("Privacy by choice")}</span></div></div></section>

    <section className="section steps-section"><div className="wrap"><div className="section-heading"><p className="eyebrow">{t("SIMPLE. RESPECTFUL. FREE.")}</p><h2>{t("A better way to meet")}</h2><p>{t("Built around the values of trust, family and choice.")}</p></div><div className="steps-grid">{steps.map(step => <article className="step-card" key={step.number}><div className="step-number"><span>{step.number}</span><i aria-hidden="true">↗</i></div><h3>{t(step.title)}</h3><p>{t(step.text)}</p></article>)}</div></div></section>

    <section className="logo-story"><div className="wrap logo-story-grid"><div className="logo-story-art"><Image src="/only-logo.png" alt="" width={700} height={700}/><span className="logo-story-ornament" aria-hidden="true">✦</span></div><div className="logo-story-copy"><p className="eyebrow">{t("A CLOSER LOOK")}</p><h2>{t("The meaning behind our logo")}</h2><p>{t("Our mark brings together two figures in ceremonial dress, framed by flowing ribbon-like loops and floral details in maroon and gold. These are the visible elements of the artwork; together they give the identity a celebratory, welcoming character.")}</p><p className="logo-story-note">{t("A visual reflection of the care and heritage at the heart of our community.")}</p></div></div></section>

    <section className="section values-section"><div className="wrap values-grid"><div className="values-intro"><p className="eyebrow">{t("A CONSIDERED WAY TO BEGIN")}</p><h2>{t("Your story, shared on your terms.")}</h2><p>{t("We believe a first introduction should feel clear, respectful and guided by the people involved.")}</p></div><div className="value-list"><article><span>01</span><div><h3>{t("Privacy comes first")}</h3><p>{t("New profiles are private by default. You choose whether to request discovery by members.")}</p></div></article><article><span>02</span><div><h3>{t("Review before discovery")}</h3><p>{t("Profiles selected for member discovery are reviewed before they appear in search.")}</p></div></article><article><span>03</span><div><h3>{t("Family can be part of it")}</h3><p>{t("Create an account for yourself or help manage a profile with the person’s knowledge and permission.")}</p></div></article></div></div></section>

    <section className="community-cta"><div className="wrap cta-row"><div><p className="eyebrow">{t("A NEW CHAPTER, AT YOUR PACE")}</p><h2>{t("Your next chapter starts here.")}</h2><p>{t("Join a community built on care and genuine connection.")}</p></div><Link href="/register" className="button button-light">{t("Get started free")}<span aria-hidden="true">↗</span></Link></div></section>
  </main>;
}
