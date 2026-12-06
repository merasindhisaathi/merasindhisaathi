import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LanguageProvider } from "./i18n";
import { SiteFooter, SiteHeader } from "./site-chrome";

export const metadata: Metadata = {
  title: "MERA SINDHI SAATHI | Genuine connections for a lifetime",
  description:
    "MERA SINDHI SAATHI, मेरा सिंधी साथी. A free, community-first matrimonial platform for Sindhi individuals and families.",
  applicationName: "MERA SINDHI SAATHI",
  keywords: [
    "MERA SINDHI SAATHI",
    "मेरा सिंधी साथी",
    "Sindhi community matrimonial platform",
    "Sindhi marriage",
    "Sindhi matrimonial",
  ],
  authors: [{ name: "MERA SINDHI SAATHI" }],
  creator: "MERA SINDHI SAATHI",
  publisher: "MERA SINDHI SAATHI",
  category: "matrimonial",
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [{ url: "/only-logo.png", type: "image/png", sizes: "1254x1254" }],
    apple: [{ url: "/only-logo.png", type: "image/png", sizes: "1254x1254" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#fbf8f1",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" className="h-full antialiased"><body className="m-0 flex min-h-screen flex-col bg-background font-sans text-base leading-[1.55] text-foreground"><LanguageProvider><SiteHeader />{children}<SiteFooter /></LanguageProvider></body></html>;
}
