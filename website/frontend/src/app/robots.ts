import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    sitemap: "https://zaa-ds.vercel.app/sitemap.xml",
    host: "https://zaa-ds.vercel.app",
  };
}
