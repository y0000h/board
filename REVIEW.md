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

## 4-5 빌드 검사 ✅

| 명령 | 결과 |
|------|------|
| `npm run lint` | 오류 0개 |
| `npx tsc --noEmit` | 오류 0개 |
| `npm run build` | 성공 (Next.js 16.5.1, `/` 는 정적 페이지, 글 목록은 브라우저에서 불러옴) |
| `next start` 로 배포용 서버 실행 | 폭 375px 에서 글 목록이 오류 없이 보임 |

### 코드를 다시 읽으며 찾은 것

고쳐야 할 버그는 없었다. 배포 때 알아 둘 것:

- **Vercel 환경 변수**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` 를 Vercel 에 넣어야 한다.
  없으면 `lib/supabase.ts` 가 일부러 오류를 내서 빌드가 멈추고 무엇을 넣을지 알려 준다
  (열쇠 없이 하얀 화면으로 배포되는 것보다 낫다).
- **드문 경우**: 글 저장은 됐는데 바로 다음 목록 불러오기가 실패하면 "남겼어요!" 와
  "글을 못 불러왔어요" 가 같이 보인다. 새로고침하면 해결되고 글은 저장돼 있다.
- **글자 수 세는 법**: 화면은 이모지를 2글자로 세고 데이터베이스는 1글자로 센다.
  화면 쪽이 더 엄격해서 데이터베이스 규칙에 걸릴 일은 없다.
- **Supabase 무료 플랜**: 일주일 동안 아무도 안 쓰면 프로젝트가 일시정지될 수 있다.
  그러면 대시보드에서 다시 켜면 된다.

## 4-6 SPEC 확인 목록 통과 ✅

SPEC.md §6 을 처음부터 다시 직접 해 봤다 (브라우저 두 개).

| 항목 | 결과 |
|------|------|
| 글을 남기면 목록 맨 위에 바로 보인다 | ✅ 입력 칸이 비고 "남겼어요!" 와 함께 맨 위에 보임 |
| **새로고침해도 글이 그대로 남아 있다** | ✅ 같은 브라우저 새로고침 · 다른 브라우저 모두 같은 목록 |
| 나중 글이 위에 있다 | ✅ |
| 빈 칸이나 너무 긴 글은 버튼이 안 눌린다 | ✅ (3-1) |
| `.env.local` 이 깃에 올라가지 않는다 | ✅ (4-1) |
| 어디에도 열쇠 값이 없다 | ✅ (4-1) |

## 남은 일

- 시험하며 넣은 글(이름이 `테스트-` 로 시작)이 표에 남아 있다. 배포 전에 지운다.
- 내일: Vercel 배포 (README 의 "Vercel 배포할 때" 참고)
