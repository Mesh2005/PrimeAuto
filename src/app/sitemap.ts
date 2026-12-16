import type { MetadataRoute } from "next";
import { NAV, SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE.url, priority: 1 }, ...NAV.map((n) => ({ url: SITE.url + n.href, priority: 0.8 }))];
}
