import type { MetadataRoute } from "next";

const BASE = "https://zaa-ds.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes = [
    { path: "", priority: 1.0 },
    { path: "/dashboard", priority: 0.95 },
    { path: "/auth", priority: 0.8 },
    { path: "/kurikulum", priority: 0.9 },
    { path: "/notebook", priority: 0.9 },
    { path: "/workspace", priority: 0.9 },
    { path: "/datasets", priority: 0.85 },
    { path: "/sql", priority: 0.85 },
    { path: "/kasus", priority: 0.85 },
    { path: "/algoritma", priority: 0.9 },
    { path: "/bigdata", priority: 0.8 },
    { path: "/mlops", priority: 0.8 },
    { path: "/ai-ml-mastery", priority: 0.9 },
    { path: "/docs", priority: 0.8 },
    { path: "/cheatsheet", priority: 0.8 },
    { path: "/glosarium", priority: 0.75 },
    { path: "/referensi", priority: 0.75 },
    { path: "/ai-tutor", priority: 0.85 },
  ];

  return routes.map((r) => ({
    url: `${BASE}${r.path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: r.priority,
  }));
}
