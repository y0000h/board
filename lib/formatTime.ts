// 시각을 "12월 15일 오후 12:20" 꼴로 바꾼다 (SPEC.md §5, 한국 시간)
const formatter = new Intl.DateTimeFormat("ko-KR", {
  month: "long",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Seoul",
});

export function formatTime(iso: string): string {
  return formatter.format(new Date(iso));
}
