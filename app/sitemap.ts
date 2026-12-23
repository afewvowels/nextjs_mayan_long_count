import type { MetadataRoute } from "next";
import { SITE } from "@/lib/links";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about", "/wall"].map((path) => ({ url: SITE + path }));
}
