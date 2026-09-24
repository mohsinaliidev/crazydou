import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api", "/chat", "/seo", "/settings"],
      },
    ],
    sitemap: "https://crazydou.com/sitemap.xml",
  };
}
