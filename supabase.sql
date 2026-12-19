-- ============================================================
--  SNLE Practice — قاعدة البيانات
--  انسخ كل هذا الملف والصقه في Supabase > SQL Editor ثم اضغط Run
-- ============================================================

-- جدول تقدم كل مستخدم (صف واحد لكل حساب)
create table if not exists public.progress (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  username     text unique not null,
  display_name text,
  gender       text check (gender in ('male', 'female')),
  email        text,
  done         jsonb not null default '{}'::jsonb,   -- الاختبارات المنتهية ونتيجتها
  saved        jsonb not null default '[]'::jsonb,   -- أرقام الأسئلة المحفوظة 🔖
  days         jsonb not null default '[]'::jsonb,   -- أيام الستريك 🔥
  prefs        jsonb not null default '{}'::jsonb,   -- زرعتي (النبتة والحوض) + موعد الاختبار
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
alter table public.progress add column if not exists prefs jsonb not null default '{}'::jsonb;

-- الحماية: كل مستخدم يشوف ويعدّل صفه هو بس
alter table public.progress enable row level security;

drop policy if exists "read own progress"   on public.progress;
drop policy if exists "insert own progress" on public.progress;
drop policy if exists "update own progress" on public.progress;

create policy "read own progress" on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "insert own progress" on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "update own progress" on public.progress
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update on public.progress to authenticated;
