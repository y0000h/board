// posts 표 한 줄의 모양 (SPEC.md §2)
export type Post = {
  id: number; // 번호
  name: string; // 이름
  message: string; // 한마디
  created_at: string; // 시각 (ISO 문자열)
};

// 글자 수 제한 (SPEC.md §5) — 데이터베이스 check 규칙과 같은 값
export const NAME_MAX = 20;
export const MESSAGE_MAX = 200;

// 번호표(uuid) 만들기 (SPEC.md §2 client_key)
// crypto.randomUUID 는 https·localhost 에서만 되므로,
// 휴대폰으로 http://192.168… 주소에 들어온 경우를 위해 getRandomValues 로도 만든다
export function newClientKey(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40; // 버전 4
  b[8] = (b[8] & 0x3f) | 0x80; // 변형 표시
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

// 남은 글자 수 문구: 넘으면 "○자 넘었어요" (SPEC.md §1-2)
export function counterText(length: number, max: number): string {
  const left = max - length;
  return left >= 0 ? `${left}자 남음` : `${-left}자 넘었어요`;
}

// 입력 검사: 문제가 있으면 "무엇이 문제고 어떻게 고치는지"를, 없으면 null 을 돌려준다
// (앞뒤 공백을 뺀 길이로 센다 — 저장할 때도 공백을 빼고 보내기 때문)
export function validateName(name: string): string | null {
  const value = name.trim();
  if (!value) return "이름이 비어 있어요. 누가 남겼는지 알 수 있게 적어 줘! (띄어쓰기만으로는 안 돼요)";
  if (value.length > NAME_MAX)
    return `이름은 ${NAME_MAX}자까지예요. 지금 ${value.length}자라서 ${value.length - NAME_MAX}자만 줄여 줘.`;
  return null;
}

export function validateMessage(message: string): string | null {
  const value = message.trim();
  if (!value) return "한마디가 비어 있어요. 한 줄이라도 좋으니 적어 줘! (띄어쓰기만으로는 안 돼요)";
  if (value.length > MESSAGE_MAX)
    return `한마디는 ${MESSAGE_MAX}자까지예요. 지금 ${value.length}자라서 ${value.length - MESSAGE_MAX}자만 줄여 줘.`;
  return null;
}
