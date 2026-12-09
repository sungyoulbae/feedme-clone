const savedAtFormat = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Seoul",
});

/** Saved times are shown in Korea time, e.g. "2026년 12월 9일 오후 4:12". */
export function formatSavedAt(value: string) {
  return savedAtFormat.format(new Date(value));
}
