-- ==========================================================
-- 다산리세움 웹앱 DB 스키마
-- Supabase 대시보드 → SQL Editor → 새 쿼리에 붙여넣고 실행하세요.
-- ==========================================================

-- 1. 회원 프로필 테이블 (auth.users와 1:1 연결)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '이름없음',
  avatar_url text,
  role text not null default 'member', -- 'member' | 'admin'
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. 공지사항
create table if not exists notices (
  id bigint generated always as identity primary key,
  author_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  content text not null,
  created_at timestamptz not null default now()
);

-- 3. 캘린더 (주요 일정)
create table if not exists events (
  id bigint generated always as identity primary key,
  title text not null,
  description text,
  start_date date not null,
  end_date date,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 4. 저널 (창작 / 서평 / 유튜브 동영상제작 / 유튜브 영상비평)
create table if not exists journal_entries (
  id bigint generated always as identity primary key,
  author_id uuid not null references profiles(id) on delete cascade,
  category text not null check (category in ('창작', '서평', '유튜브 동영상제작', '유튜브 영상비평')),
  title text not null,
  content text not null,
  link_url text, -- 유튜브 영상 등 외부 링크 (선택)
  created_at timestamptz not null default now()
);

-- 5. 저널 피드백(댓글)
create table if not exists journal_comments (
  id bigint generated always as identity primary key,
  entry_id bigint not null references journal_entries(id) on delete cascade,
  author_id uuid not null references profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

-- ==========================================================
-- RLS (Row Level Security)
-- ==========================================================
alter table profiles enable row level security;
alter table notices enable row level security;
alter table events enable row level security;
alter table journal_entries enable row level security;
alter table journal_comments enable row level security;

-- profiles: 로그인한 사람은 전체 조회 가능, 본인 정보 수정 가능, 관리자는 전체 수정 가능(등급 변경용)
create policy "profiles_select_all" on profiles for select to authenticated using (true);
create policy "profiles_update_own" on profiles for update to authenticated using (auth.uid() = id);
create policy "profiles_update_admin" on profiles for update to authenticated using (
  exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
);

-- notices: 로그인한 사람은 조회만, 작성/수정/삭제는 관리자만
create policy "notices_select_all" on notices for select to authenticated using (true);
create policy "notices_insert_admin" on notices for insert to authenticated with check (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "notices_update_admin" on notices for update to authenticated using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "notices_delete_admin" on notices for delete to authenticated using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- events: 로그인한 사람은 조회만, 작성/수정/삭제는 관리자만
create policy "events_select_all" on events for select to authenticated using (true);
create policy "events_insert_admin" on events for insert to authenticated with check (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "events_update_admin" on events for update to authenticated using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "events_delete_admin" on events for delete to authenticated using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- journal_entries: 로그인한 사람은 조회/작성 가능, 본인 글이거나 관리자만 수정/삭제
create policy "journal_select_all" on journal_entries for select to authenticated using (true);
create policy "journal_insert_own" on journal_entries for insert to authenticated with check (auth.uid() = author_id);
create policy "journal_update_own_or_admin" on journal_entries for update to authenticated using (
  auth.uid() = author_id or exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "journal_delete_own_or_admin" on journal_entries for delete to authenticated using (
  auth.uid() = author_id or exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- journal_comments: 로그인한 사람은 조회/작성 가능, 본인 댓글이거나 관리자만 삭제
create policy "comments_select_all" on journal_comments for select to authenticated using (true);
create policy "comments_insert_own" on journal_comments for insert to authenticated with check (auth.uid() = author_id);
create policy "comments_delete_own_or_admin" on journal_comments for delete to authenticated using (
  auth.uid() = author_id or exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
