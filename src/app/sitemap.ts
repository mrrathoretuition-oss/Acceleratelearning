import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.SITE_URL || "https://acceleratelearning-programme.netlify.app").replace(/\/$/, "");
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/a-level-chemistry`, changeFrequency: "weekly", priority: 0.9 },
  ];
}
