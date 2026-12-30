import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: new URL("https://zaa-ds.vercel.app"),
  title: {
    default: "ZAA'DS (ZAA DS) | From Beginner to Advanced (Data Science, CV, DL & AI)",
    template: "%s | ZAA'DS",
  },
  description:
    "ZAA'DS (ZAA DS): platform open source setara Kaggle untuk belajar Data Science, SQL, Big Data, Tabular ML, PCD, Computer Vision, Deep Learning, LLM/RAG, dan MLOps dari nol sampai tingkat lanjut.",
  keywords: [
    "ZAA DS",
    "ZAA'DS",
    "ZAA-DS",
    "zaa ds github",
    "belajar data science",
    "kurikulum data science indonesia",
    "machine learning",
    "deep learning",
    "computer vision",
    "pengolahan citra digital",
    "sql big data",
    "kaggle workbench open source",
  ],
  alternates: {
    canonical: "https://zaa-ds.vercel.app",
  },
  applicationName: "ZAA'DS",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/favicon.ico"],
  },
  openGraph: {
    title: "ZAA'DS (ZAA DS) | From Beginner to Advanced",
    description:
      "Platform open source setara Kaggle: 57 minggu kurikulum, 38 notebook, 470 kuis instan, 21 dataset, Workspace Pribadi, dan Router AI Gratis 5 Lapis.",
    url: "https://zaa-ds.vercel.app",
    siteName: "ZAA'DS",
    images: [{ url: "/og-banner.png", width: 1280, height: 640, alt: "ZAA'DS From Beginner to Advanced" }],
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ZAA'DS (ZAA DS) | From Beginner to Advanced",
    description:
      "Open source Data Science, SQL, Big Data, Tabular ML, PCD, CV, Deep Learning, LLM & MLOps Workbench.",
    images: ["/og-banner.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "2ujhIUY-FF98FhTpd9wwVAbe5NYbfQwbY_BncVY60EU",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "ZAA'DS (ZAA DS)",
  alternateName: ["ZAA DS", "ZAA-DS", "ZAA'DS Data Science Lab"],
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web, Docker, Windows, Linux, macOS",
  url: "https://zaa-ds.vercel.app",
  codeRepository: "https://github.com/gauzamf22/ZAA-DS",
  sameAs: [
    "https://github.com/gauzamf22/ZAA-DS",
    "https://www.kaggle.com/code/muhammadgauzafaliha/belajar-data-science-dan-machine-learning-lengkap",
  ],
  description:
    "Platform open source belajar Data Science, SQL, Big Data, Tabular ML, Pengolahan Citra Digital, Computer Vision, Deep Learning, LLM/RAG, dan MLOps dari pemula sampai mahir.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
