import type { MetadataRoute } from "next";
import { supabaseAnonCached as supabaseAnon } from "@/lib/supabase/anon";

export const revalidate = 86400;

const SITE_URL = "https://aisup.co.kr";
const PAGE_SIZE = 1000;

type SitemapAnnouncement = {
  id: number;
  created_at: string;
};

const MAX_ATTEMPTS = 3;

async function fetchOpenPage(from: number): Promise<SitemapAnnouncement[]> {
  let message = "";
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const { data, error } = await supabaseAnon
      .from("announcements_public")
      .select("id,created_at")
      .eq("status", "open")
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (!error) return (data ?? []) as SitemapAnnouncement[];
    message = error.message;
    if (attempt < MAX_ATTEMPTS) {
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
  throw new Error(`사이트맵 공고 조회 실패(from=${from}): ${message}`);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    {
      url: `${SITE_URL}/announcements`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.2,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.2,
    },
  ];

  // DB 없이 빌드하는 mock 모드에서는 고정 페이지만 담는다.
  if (
    process.env.NEXT_PUBLIC_USE_MOCK === "true" ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL
  ) {
    return staticPages;
  }

  // 조회에 끝내 실패하면 오류를 그대로 던진다. 공고가 빠진 사이트맵을 돌려주면 하루 동안
  // 캐시되지만, 오류를 던지면 마지막으로 성공한 사이트맵(또는 이전 배포)이 유지된다.
  const announcements: SitemapAnnouncement[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const rows = await fetchOpenPage(from);
    announcements.push(...rows);
    if (rows.length < PAGE_SIZE) break;
  }

  return [
    ...staticPages,
    ...announcements.map((item) => ({
      url: `${SITE_URL}/announcements/${item.id}`,
      lastModified: new Date(item.created_at),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
