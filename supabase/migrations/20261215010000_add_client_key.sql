-- 번호표(client_key): 같은 글이 두 번 저장되지 않게 하기 (SPEC.md §2, §5-4)
-- 브라우저가 글마다 uuid 를 만들어 보내고, 같은 번호표는 한 번만 저장된다.
-- 예전 글은 번호표가 없어도 된다 (null 끼리는 겹쳐도 괜찮음).

alter table public.posts add column client_key uuid;

alter table public.posts
  add constraint posts_client_key_key unique (client_key);

-- 권한: 쓰기는 번호표까지 세 칸, 읽기는 번호표를 뺀 네 칸만
revoke select on table public.posts from anon, authenticated;
grant select (id, name, message, created_at) on table public.posts to anon, authenticated;
grant insert (name, message, client_key) on table public.posts to anon, authenticated;
