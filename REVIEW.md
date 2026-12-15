# REVIEW.md — 묶음 4 코드 검토 기록

배포(Vercel) 전에 PLAN.md 묶음 4를 하나씩 확인한 결과.

## 4-1 열쇠 새는지 검사 ✅

| 확인 | 결과 |
|------|------|
| 깃이 관리하는 파일 중 `.env*` 파일 | 없음 (`.gitignore` 의 `.env*.local`, `.env*` 가 막음) |
| 지금 파일에서 열쇠 값·프로젝트 주소 검색 | 0건 |
| 깃 기록 전체(`git log --all -p`)에서 열쇠 값·프로젝트 주소 검색 | 0건 |
| 열쇠처럼 생긴 글자(`sb_publishable_…`, `sb_secret_…`, `eyJ…`) 검색 | 0건 |

참고: `NEXT_PUBLIC_` 이 붙은 열쇠는 원래 브라우저로 보내지는 **공개용** 열쇠다.
이 열쇠로 할 수 있는 일은 Supabase RLS·권한이 막는다 (4-3).
관리자용 열쇠(service_role / secret)는 이 프로젝트에서 쓰지도, 받지도 않았다.

## 4-2 계약표와 맞는지 검사 ✅

Supabase 를 부르는 곳은 [lib/postsApi.ts](lib/postsApi.ts) 한 곳뿐이다.

| | SPEC.md §3 | 코드 | 같음? |
|---|---|---|---|
| GET | `select('id, name, message, created_at')` + `order('created_at', { ascending: false })` | 똑같음 | ✅ |
| POST | `insert({ name, message })`, `id`·`created_at` 안 보냄 | `insert({ name, message })` | ✅ |
| 보내기 전 | 앞뒤 공백 제거 + 글자 수 확인 | `PostForm` 이 `trim()` 후 `validateName`·`validateMessage` 통과해야 보냄 | ✅ |
| 성공 뒤 | 화면이 GET 을 다시 부름 | `Guestbook` 이 `reloadKey` 를 올려 다시 불러옴 | ✅ |
| 실패 | 불러오기 실패 / 보내기 실패 상태 | `loadState = "error"` / `result = "failed"` | ✅ |

## 4-3 RLS 검사 ✅

브라우저와 같은 공개 열쇠로 `npm run check:db` 를 돌려 11개 모두 기대대로 나왔다.

| 시도 | 결과 |
|------|------|
| 읽기 | 200 됨 |
| 고치기(update) · 지우기(delete) | 401 거절 (정책도 권한도 없음) |
| 시각을 꾸며 쓰기 (`created_at` 보내기) | 401 거절 (`name`, `message` 두 칸만 쓰기 권한) |
| 번호를 정해 쓰기 (`id` 보내기) | 400 거절 (`GENERATED ALWAYS`) |
| 빈 이름 · 공백만 · 앞뒤 공백 · 21자 이름 · 빈 한마디 · 201자 한마디 | 400 거절 (check 규칙) |

Supabase 자동 점검(advisors): 보안 경고 0개. 성능은 "아직 안 쓴 색인" 안내 1개뿐인데,
최신순 정렬용 색인이라 글이 쌓이면 쓰이므로 그대로 둔다.

## 4-4 제외 목록 검사 ✅

`app`, `components`, `lib`, `scripts` 에서 로그인(`auth.`, `signIn`, `login`…), 댓글, 좋아요,
관리자, 실시간(`realtime`, `.channel(`, `subscribe`), 고치기·지우기(`.update(`, `.delete(`) 흔적을 찾았다 → **0건**.

- 페이지는 `app/page.tsx` 하나뿐 (관리자 화면 없음)
- `lib/supabase.ts` 의 `auth: { persistSession: false }` 는 로그인 기능이 아니라,
  로그인이 없으니 세션을 저장하지 말라는 설정이다.
