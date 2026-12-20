"use client";

import { useEffect, useState } from "react";

// 이 서비스의 시그니처: 모든 공고 카드의 우측에 붙는 마감 배지
// 상세 페이지는 하루 동안 캐시되므로, 서버가 그린 날짜 대신 브라우저에서
// 오늘 날짜로 D-day를 다시 계산한다(첫 화면은 서버 값으로 그려 화면 불일치 없음).
export default function DDayBadge({
  applyEnd,
  renderedAt,
}: {
  applyEnd: string | null;
  renderedAt?: number;
}) {
  const [now, setNow] = useState<number>(() => renderedAt ?? Date.now());
  useEffect(() => {
    setNow(Date.now());
  }, []);

  if (!applyEnd) {
    return (
      <span className="shrink-0 rounded-badge px-2 py-0.5 text-xs font-semibold bg-slate-100 text-subtle">
        상시/미정
      </span>
    );
  }
  const end = new Date(applyEnd + "T23:59:59+09:00");
  const days = Math.ceil((end.getTime() - now) / 86400000);

  if (days < 0) {
    return (
      <span className="shrink-0 rounded-badge px-2 py-0.5 text-xs font-semibold bg-slate-200 text-slate-500">
        마감
      </span>
    );
  }
  const urgent = days <= 7;
  return (
    <span
      className={`shrink-0 rounded-badge px-2 py-0.5 text-xs font-bold tabular-nums ${
        urgent ? "bg-[#FCE8E6] text-urgent" : "bg-primary-light text-primary"
      }`}
    >
      {days === 0 ? "오늘 마감" : `D-${days}`}
    </span>
  );
}
