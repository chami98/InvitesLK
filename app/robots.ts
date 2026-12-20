import { SITE_URL } from "@/lib/site";
import type { MetadataRoute } from "next";

// Invitation pages stay crawlable so that search engines see their noindex tag
// and WhatsApp or Facebook can build link previews.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
