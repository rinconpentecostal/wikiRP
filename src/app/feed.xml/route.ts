export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";

function escape(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function GET() {
  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { updatedAt: "desc" },
    take: 30,
    select: { slug: true, title: true, excerpt: true, updatedAt: true, category: true },
  });

  const baseUrl = "https://rinconpentecostal.com";

  const items = articles
    .map(
      (a) => `
    <item>
      <title>${escape(a.title)}</title>
      <link>${baseUrl}/wiki/${a.slug}</link>
      <guid isPermaLink="true">${baseUrl}/wiki/${a.slug}</guid>
      <pubDate>${new Date(a.updatedAt).toUTCString()}</pubDate>
      ${a.excerpt ? `<description>${escape(a.excerpt)}</description>` : ""}
    </item>`
    )
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Rincón Pentecostal</title>
    <link>${baseUrl}</link>
    <description>Enciclopedia digital de la Iglesia Pentecostal Unida de Colombia</description>
    <language>es-co</language>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml"/>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
