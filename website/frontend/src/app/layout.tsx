import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: new URL("https://gauzads-learning.vercel.app"),
  title: {
    default: "ZAA'DS | From Beginner to Advanced (Data Science, CV, DL & AI)",
    template: "%s | ZAA'DS",
  },
  description:
    "ZAA'DS: platform open source setara Kaggle untuk belajar Data Science, SQL, Big Data, Tabular ML, PCD, Computer Vision, Deep Learning, LLM/RAG, dan MLOps dari nol sampai tingkat lanjut.",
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
    title: "ZAA'DS | From Beginner to Advanced",
    description:
      "Platform open source setara Kaggle: 57 minggu kurikulum, 38 notebook, 470 kuis instan, 21 dataset, Workspace Pribadi, dan Router AI Gratis 5 Lapis.",
    url: "https://gauzads-learning.vercel.app",
    siteName: "ZAA'DS",
    images: [{ url: "/og-banner.png", width: 1280, height: 640, alt: "ZAA'DS From Beginner to Advanced" }],
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ZAA'DS | From Beginner to Advanced",
    description:
      "Open source Data Science, SQL, Big Data, Tabular ML, PCD, CV, Deep Learning, LLM & MLOps Workbench.",
    images: ["/og-banner.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
