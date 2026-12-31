import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-sans",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
  variable: "--font-mono",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafaf8" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1115" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://zaa-ds.vercel.app"),
  title: {
    default: "ZAA'DS (ZAA DS) | From Beginner to Advanced (Data Science, SQL, CV, DL & AI)",
    template: "%s | ZAA'DS",
  },
  description:
    "ZAA'DS (ZAA DS): platform open source gratis dan terpadu untuk belajar Data Science, Python, SQL, Big Data, Tabular ML, Pengolahan Citra Digital (PCD), Computer Vision, Deep Learning, LLM/RAG, dan MLOps dari pemula sampai tingkat lanjut.",
  keywords: [
    "ZAA DS",
    "ZAA'DS",
    "ZAA-DS",
    "zaa ds github",
    "belajar data science",
    "belajar data science dari nol",
    "kurikulum data science indonesia",
    "machine learning indonesia",
    "tabular machine learning",
    "deep learning pytorch",
    "pengolahan citra digital",
    "computer vision indonesia",
    "sql big data duckdb",
    "mlops docker fastapi",
    "kaggle workbench open source",
    "notebook python online gratis",
  ],
  authors: [{ name: "Muhammad Gauza Faliha", url: "https://github.com/gauzamf22/ZAA-DS" }],
  creator: "Muhammad Gauza Faliha",
  publisher: "ZAA'DS Open Source",
  category: "education",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "https://zaa-ds.vercel.app",
    languages: {
      "id-ID": "https://zaa-ds.vercel.app",
    },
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
      "Platform open source Data Science terpadu: 57 minggu kurikulum, 45 notebook interaktif, Workspace pribadi, 470 kuis instan, 37 dataset, SQL Studio, & Router AI Gratis 5 Lapis.",
    url: "https://zaa-ds.vercel.app",
    siteName: "ZAA'DS",
    images: [
      {
        url: "/og-banner.png",
        width: 1280,
        height: 640,
        type: "image/png",
        alt: "ZAA'DS From Beginner to Advanced Open Source Data Science Workbench",
      },
    ],
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ZAA'DS (ZAA DS) | From Beginner to Advanced",
    description:
      "Open source Data Science, SQL, Big Data, Tabular ML, PCD, CV, Deep Learning, LLM & MLOps Workbench. 57 weeks, 38 notebooks, 470 quizzes.",
    images: ["/og-banner.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "2ujhIUY-FF98FhTpd9wwVAbe5NYbfQwbY_BncVY60EU",
  },
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://zaa-ds.vercel.app/#website",
      name: "ZAA'DS",
      alternateName: ["ZAA DS", "ZAA-DS", "ZAA'DS Data Science Workbench"],
      url: "https://zaa-ds.vercel.app",
      inLanguage: "id-ID",
      potentialAction: {
        "@type": "SearchAction",
        target: "https://zaa-ds.vercel.app/api/search?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://zaa-ds.vercel.app/#app",
      name: "ZAA'DS (ZAA DS)",
      alternateName: ["ZAA DS", "ZAA-DS", "ZAA'DS Open Source Workbench"],
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web, Docker, Windows, Linux, macOS",
      url: "https://zaa-ds.vercel.app",
      image: "https://zaa-ds.vercel.app/og-banner.png",
      codeRepository: "https://github.com/gauzamf22/ZAA-DS",
      license: "https://opensource.org/licenses/MIT",
      author: {
        "@type": "Person",
        name: "Muhammad Gauza Faliha",
        url: "https://github.com/gauzamf22",
      },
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
    },
    {
      "@type": "Course",
      "@id": "https://zaa-ds.vercel.app/#course",
      name: "ZAA'DS: Kurikulum Belajar Data Science, SQL, Tabular ML, Computer Vision, Deep Learning & AI (1 Tahun)",
      description:
        "Kurikulum 57 minggu berbahasa Indonesia dengan 38 notebook praktik, 470 kuis pilihan ganda instan, 21 dataset nyata, 30 tantangan SQL, dan AI Tutor gratis.",
      provider: {
        "@type": "Organization",
        name: "ZAA'DS Open Source",
        sameAs: "https://github.com/gauzamf22/ZAA-DS",
      },
      educationalLevel: "Beginner to Advanced",
      inLanguage: "id",
      isAccessibleForFree: true,
      url: "https://zaa-ds.vercel.app/kurikulum",
    },
    {
      "@type": "FAQPage",
      "@id": "https://zaa-ds.vercel.app/#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "Apa itu ZAA'DS (ZAA DS)?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "ZAA'DS adalah platform open source gratis dan terpadu untuk belajar Data Science, SQL, Big Data, Tabular ML, Pengolahan Citra Digital, Computer Vision, Deep Learning, LLM/RAG, dan MLOps dari pemula sampai tingkat lanjut.",
          },
        },
        {
          "@type": "Question",
          name: "Apakah ZAA'DS gratis dan open source di GitHub?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Ya, ZAA'DS 100 persen gratis dan berlisensi MIT di repositori GitHub https://github.com/gauzamf22/ZAA-DS dengan live demo di https://zaa-ds.vercel.app.",
          },
        },
        {
          "@type": "Question",
          name: "Apakah harus install Python atau Docker untuk belajar di ZAA'DS?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Tidak wajib. ZAA'DS mendukung mode hibrida 3 lapis: langsung jalan di browser lewat Cloud Backend & Browser WASM (Pyodide dan sql.js), atau otomatis terhubung ke Docker lokal dengan GPU RTX jika dijalankan di komputer sendiri.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
        />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
