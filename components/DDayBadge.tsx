"use client";

import { useEffect, useState } from "react";

// 이 서비스의 시그니처: 모든 공고 카드의 우측에 붙는 마감 배지
// D-day는 브라우저에서 오늘 날짜로 계산한다. 캐시되는 페이지는 renderedAt을 넘기지 않아
// 첫 화면에 마감 날짜(~월.일)만 그리고, 요청마다 그리는 페이지만 서버 시각을 넘긴다.
export default function DDayBadge({
  applyEnd,
  renderedAt,
}: {
  applyEnd: string | null;
  renderedAt?: number;
}) {
  const [now, setNow] = useState<number | null>(renderedAt ?? null);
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
  if (now === null) {
    const [, month, day] = applyEnd.split("-");
    return (
      <span className="shrink-0 rounded-badge px-2 py-0.5 text-xs font-bold tabular-nums bg-primary-light text-primary">
        {`~${Number(month)}.${Number(day)}`}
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
