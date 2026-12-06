import type { MetadataRoute } from "next";
export default function sitemap():MetadataRoute.Sitemap{const base=process.env.NEXT_PUBLIC_SITE_URL||"http://localhost:3000";return ["","about","how-it-works","faq","contact","privacy","terms","guidelines","search"].map(p=>({url:`${base}/${p}`}));}



