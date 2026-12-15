import { createClient } from "@supabase/supabase-js";

// 열쇠는 이름으로만 읽는다. 값은 .env.local 에만 있다 (CLAUDE.md 규칙 2)
// NEXT_PUBLIC_ 이 붙은 이름이라 브라우저에서도 쓸 수 있다.
// 이 열쇠는 공개용이고, 무엇을 할 수 있는지는 Supabase 의 RLS 규칙이 막는다.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL 과 NEXT_PUBLIC_SUPABASE_ANON_KEY 가 없어요. " +
      "내 컴퓨터에서는 .env.local 에, Vercel 에서는 Settings › Environment Variables 에 넣어 주세요.",
  );
}

export const supabase = createClient(url, key, {
  auth: { persistSession: false }, // 로그인 기능이 없으니 세션을 저장하지 않는다
});
