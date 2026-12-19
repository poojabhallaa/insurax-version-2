import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/about", "/services", "/solutions", "/faq", "/contact", "/quote", "/privacy", "/terms"].map((path) => ({ url: site.url + path }));
}
