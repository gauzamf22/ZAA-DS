import type { MetadataRoute } from "next";
import { getAllDocs, getAllMeetings, getAllNotebooks } from "@/lib/content";

const BASE = "https://zaa-ds.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes = [
    { path: "", priority: 1.0, freq: "daily" as const },
    { path: "/workspace", priority: 0.95, freq: "weekly" as const },
    { path: "/dashboard", priority: 0.9, freq: "weekly" as const },
    { path: "/kurikulum", priority: 0.95, freq: "weekly" as const },
    { path: "/notebook", priority: 0.95, freq: "weekly" as const },
    { path: "/datasets", priority: 0.9, freq: "weekly" as const },
    { path: "/sql", priority: 0.9, freq: "weekly" as const },
    { path: "/kasus", priority: 0.85, freq: "weekly" as const },
    { path: "/algoritma", priority: 0.9, freq: "weekly" as const },
    { path: "/bigdata", priority: 0.85, freq: "weekly" as const },
    { path: "/mlops", priority: 0.85, freq: "weekly" as const },
    { path: "/ai-ml-mastery", priority: 0.95, freq: "weekly" as const },
    { path: "/docs", priority: 0.85, freq: "weekly" as const },
    { path: "/cheatsheet", priority: 0.85, freq: "weekly" as const },
    { path: "/glosarium", priority: 0.8, freq: "weekly" as const },
    { path: "/referensi", priority: 0.8, freq: "weekly" as const },
    { path: "/ai-tutor", priority: 0.9, freq: "weekly" as const },
    { path: "/auth", priority: 0.6, freq: "monthly" as const },
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${BASE}${r.path}`,
    lastModified: now,
    changeFrequency: r.freq,
    priority: r.priority,
  }));

  try {
    for (const m of getAllMeetings()) {
      entries.push({
        url: `${BASE}/kurikulum/${m.slug}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.75,
      });
    }
    for (const nb of getAllNotebooks()) {
      entries.push({
        url: `${BASE}/notebook/${nb.slugParts.join("/")}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.75,
      });
    }
    for (const doc of getAllDocs()) {
      entries.push({
        url: `${BASE}/docs/${doc.slug}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  } catch {
    // tetap kembalikan rute utama bila indeks konten belum terbaca
  }

  return entries;
}
