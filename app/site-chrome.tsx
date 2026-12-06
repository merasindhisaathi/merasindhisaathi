"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState, type KeyboardEvent } from "react";
import { useLanguage } from "./i18n";
import { siteConfig } from "@/lib/site-config";

const links = [
  ["/about", "About"],
  ["/how-it-works", "How it works"],
  ["/guidelines", "Community guidelines"],
  ["/faq", "FAQ"],
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
  ["/contact", "Contact"],
] as const;

export function SiteHeader() {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  function onMenuKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") setOpen(false);
  }

  return (
    <header className="site-header" onKeyDown={onMenuKeyDown}>
      <div className="language-bar">
        <div className="wrap language-bar-inner">
          <span className="language-prompt">{t("Choose language")}</span>
          <label className="sr-only" htmlFor="site-language">{t("Choose language")}</label>
          <select id="site-language" aria-label={t("Choose language")} value={language} onChange={event => setLanguage(event.target.value as "en" | "hi" | "sd")}>
            <option value="en">English</option>
            <option value="hi">हिन्दी (Hindi)</option>
            <option value="sd">سنڌي (Sindhi)</option>
          </select>
        </div>
      </div>
      <nav className="site-nav wrap" aria-label={t("Main navigation")}>
        <Link href="/" className="brand" aria-label={t("Mera Sindhi Saathi home")} onClick={() => setOpen(false)}>
          <Image src="/horizontal-logo.png" alt="Mera Sindhi Saathi — मेरा सिंधी साथी" width={340} height={170} priority />
        </Link>
        <button className="menu-toggle" type="button" aria-expanded={open} aria-controls="primary-navigation" aria-label={open ? t("Close menu") : t("Open menu")} onClick={() => setOpen(value => !value)}>
          <span className={`menu-icon${open ? " menu-icon-open" : ""}`} aria-hidden="true"><i /><i /><i /></span>
        </button>
        <Suspense fallback={<HeaderNavigationFallback open={open} onClose={() => setOpen(false)} />}>
          <HeaderNavigation open={open} onClose={() => setOpen(false)} />
        </Suspense>
      </nav>
    </header>
  );
}


function HeaderNavigation({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { t } = useLanguage();
  return <div id="primary-navigation" className={`nav-links${open ? " nav-links-open" : ""}`}>
    {links.map(([href, label]) => <Link key={href} href={href} onClick={onClose} aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}>{t(label)}</Link>)}
    <Link href="/login" className={`button button-outline${pathname === "/login" ? " nav-account-active" : ""}`} onClick={onClose} aria-current={pathname === "/login" ? "page" : undefined}>{t("Log in")}</Link>
    <Link href="/register" className="button button-primary" onClick={onClose} aria-current={pathname === "/register" ? "page" : undefined}>{t("Join for free")}</Link>
  </div>;
}

function HeaderNavigationFallback({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useLanguage();
  return <div id="primary-navigation" className={`nav-links${open ? " nav-links-open" : ""}`}>
    {links.map(([href, label]) => <Link key={href} href={href} onClick={onClose}>{t(label)}</Link>)}
    <Link href="/login" className="button button-outline" onClick={onClose}>{t("Log in")}</Link><Link href="/register" className="button button-primary" onClick={onClose}>{t("Join for free")}</Link>
  </div>;
}

export function SiteFooter() {
  const { t } = useLanguage();
  return (
    <footer className="site-footer">
      <div className="wrap footer-main">
        <div className="footer-brand-block">
          <Link href="/" className="footer-wordmark">Mera Sindhi Saathi<span aria-hidden="true">✦</span></Link>
          <p>{t("Build for genuine connection for a lifetime")}</p>
          <div className="footer-contact"><a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>{siteConfig.phones.map(phone => <a key={phone} href={`tel:+91${phone}`}>+91 {phone}</a>)}<span>{t(siteConfig.address)}</span></div>
        </div>
        <nav aria-label={t("Footer navigation")} className="footer-links">
          {links.map(([href, label]) => <Link key={href} href={href}>{t(label)}</Link>)}
        </nav>
      </div>
      <div className="footer-bottom"><div className="wrap"><span>© MERA SINDHI SAATHI</span><span>{t("Build for genuine connection for a lifetime")}</span></div></div>
    </footer>
  );
}


