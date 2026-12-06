"use client";
import Image from "next/image";
import { useLanguage } from "./i18n";
export default function BrandLoader({ label }: { label?: string }) {
  const { t } = useLanguage();
  return <div className="brand-loader" role="status" aria-live="polite"><div className="brand-loader-inner"><span className="brand-loader-mark"><Image src="/only-logo.png" alt="" width={1254} height={1254} /></span><p>{t(label ?? "Preparing your next step…")}</p></div></div>;
}
