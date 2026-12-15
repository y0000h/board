import type { Post } from "./posts";

// 가짜 글 세 개 (묶음 2에서 Supabase 진짜 목록으로 바꾸고 이 파일은 지운다)
// 최신순 정렬이 잘 되는지 보려고 일부러 순서를 섞어 두었다.
export const FAKE_POSTS: Post[] = [
  {
    id: 2,
    name: "준호",
    message: "체육대회 때 우리 반 응원 진짜 최고였어. 내년에도 같은 반 하고 싶다!",
    created_at: "2026-12-15T00:05:00Z", // 12월 15일 오전 9:05
  },
  {
    id: 1,
    name: "서연",
    message: "AI 방명록 첫 글! 다들 한마디씩 남겨 줘~",
    created_at: "2026-12-14T07:42:00Z", // 12월 14일 오후 4:42
  },
  {
    id: 3,
    name: "민지",
    message: "다들 1년 동안 고마웠어! 방학 때도 자주 보자",
    created_at: "2026-12-15T03:20:00Z", // 12월 15일 오후 12:20
  },
];
