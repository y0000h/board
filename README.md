# AI 우리반 방명록 ✏️🥛

우리 반 전원이 이름과 한마디를 남기는 한 페이지짜리 방명록.
Next.js + Supabase(브라우저에서 `supabase-js` 로 직접 읽고 쓰기).

- 무엇을 만드는지: [SPEC.md](SPEC.md)
- 만든 순서: [PLAN.md](PLAN.md)
- 디자인 토큰: [DESIGN.md](DESIGN.md)
- 배포 전 검토 기록: [REVIEW.md](REVIEW.md)

## 내 컴퓨터에서 켜기

1. `.env.local` 파일에 열쇠 두 개를 넣는다 (값은 Supabase 대시보드 › Project Settings › API 에 있다).
   이 파일은 깃에 올라가지 않는다.
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
2. `npm install`
3. `npm run dev` → http://localhost:3000

## 검사

| 명령 | 하는 일 |
|------|---------|
| `npm run lint` | 코드 규칙 검사 |
| `npm run build` | 배포용으로 만들어 보기 |
| `npm run check:db` | 공개 열쇠로 Supabase 규칙(글자 수, 고치기·지우기 금지)이 잘 막는지 시험. 표에 글을 남기지 않음 |

## 데이터베이스

`posts` 표를 만든 SQL: [supabase/migrations/20261215000000_create_posts.sql](supabase/migrations/20261215000000_create_posts.sql)

## Vercel 배포할 때

- Vercel 프로젝트 › Settings › Environment Variables 에 `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` 두 개를 넣는다. 넣지 않으면 빌드가 일부러 실패하며 안내 문구가 나온다.
- 배포 뒤 주소에서 글을 하나 남기고 새로고침해서 남아 있는지 확인한다.
