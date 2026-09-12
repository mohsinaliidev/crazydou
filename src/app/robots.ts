import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/api",
          "/dashboard",
          "/automations",
          "/agents",
          "/apps",
          "/assistant",
          "/connections",
          "/runs",
          "/settings",
          "/team",
          "/templates",
          "/usage",
          "/marketing",
          "/social",
          "/competitors",
          "/caption-generator",
          "/voice",
          "/strategy",
          "/content-calendar",
          "/ads",
          "/brand",
          "/marketing-ai",
        ],
      },
    ],
    sitemap: "https://crazydou.com/sitemap.xml",
  };
}
