-- AI 우리반 방명록: posts 표 (SPEC.md §2)
-- Supabase 프로젝트 ai-class-guestbook 에 적용한 그대로 남겨 둔 기록.

create table public.posts (
  id         bigint generated always as identity primary key,                       -- 번호 (자동)
  name       text not null
             check (name = btrim(name) and char_length(name) between 1 and 20),      -- 이름 1~20자
  message    text not null
             check (message = btrim(message) and char_length(message) between 1 and 200), -- 한마디 1~200자
  created_at timestamptz not null default now()                                    -- 시각 (서버가 넣음)
);

-- 최신순으로 자주 읽으니 시각 순서 색인
create index posts_created_at_idx on public.posts (created_at desc);

-- RLS: 읽기·쓰기만 허용, 고치기·지우기는 정책이 없으니 모두 거절
alter table public.posts enable row level security;

create policy "누구나 읽기" on public.posts
  for select to anon, authenticated
  using (true);

create policy "누구나 쓰기" on public.posts
  for insert to anon, authenticated
  with check (true);

-- 권한도 한 번 더 좁힌다: 읽기 + (name, message) 두 칸에만 쓰기
revoke all on table public.posts from anon, authenticated;
grant select on table public.posts to anon, authenticated;
grant insert (name, message) on table public.posts to anon, authenticated;
