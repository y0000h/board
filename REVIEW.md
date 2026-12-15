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
