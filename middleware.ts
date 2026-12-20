import type { NextRequest } from "next/server";
import { updateAuthSession } from "@/lib/supabase/auth-middleware";

export async function middleware(request: NextRequest) {
  return updateAuthSession(request);
}

// 미들웨어는 캐시된 페이지 요청에도 매번 서버 함수로 실행되어 Vercel 사용량을 쓴다.
// 그래서 서버에서 로그인 상태를 읽는 곳(/app 레이아웃, /admin, /auth)에만 건다.
// 공개 페이지(/, /announcements, 상세, 법적 문서)는 로그인 상태를 브라우저가
// /api/auth/session 에서 따로 가져가므로(WebAuthControl) 미들웨어가 필요 없다.
export const config = {
  matcher: ["/app/:path*", "/app", "/admin/:path*", "/admin", "/auth/:path*"],
};
