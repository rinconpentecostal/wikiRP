import { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rinconpentecostal.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard/", "/editor/", "/api/", "/perfil/"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
