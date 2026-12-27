import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/", "/app/", "/auth/", "/announcements?"],
      },
      // 검색 유입과 무관한 SEO 분석 로봇. 요청의 90% 이상을 차지해 Vercel 한도를 소모했다(2026-12-27).
      { userAgent: "AhrefsBot", disallow: "/" },
    ],
    sitemap: "https://aisup.co.kr/sitemap.xml",
    host: "https://aisup.co.kr",
  };
}
