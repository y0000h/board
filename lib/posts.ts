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

// 입력 검사: 문제가 있으면 이유를, 없으면 null 을 돌려준다
export function validateName(name: string): string | null {
  const value = name.trim();
  if (!value) return "이름을 적어 줘. 띄어쓰기만으로는 안 돼요.";
  if (value.length > NAME_MAX) return `이름은 ${NAME_MAX}자까지 쓸 수 있어요.`;
  return null;
}

export function validateMessage(message: string): string | null {
  const value = message.trim();
  if (!value) return "한마디를 적어 줘. 띄어쓰기만으로는 안 돼요.";
  if (value.length > MESSAGE_MAX) return `한마디는 ${MESSAGE_MAX}자까지 쓸 수 있어요.`;
  return null;
}
