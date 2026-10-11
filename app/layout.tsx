import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MERA SINDHI SAATHI | Coming Soon",
  description:
    "MERA SINDHI SAATHI, मेरा सिंधी साथी. A community-focused matrimonial platform for the Sindhi community. Coming soon.",
  applicationName: "MERA SINDHI SAATHI",
  keywords: [
    "MERA SINDHI SAATHI",
    "मेरा सिंधी साथी",
    "Sindhi matrimonial",
    "Sindhi community matrimonial platform",
    "Sindhi marriage",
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
  return <html lang="en" className="h-full antialiased"><body>{children}</body></html>;
}
