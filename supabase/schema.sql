-- MAHARA initial database schema
-- Run this file in Supabase SQL Editor. It uses the anon/publishable key safely with RLS.
create extension if not exists pgcrypto;

do $$ begin
  create type public.mahara_role as enum ('customer', 'professional', 'learner', 'company', 'admin');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role public.mahara_role not null default 'customer',
  city text not null default '',
  headline text not null default '',
  bio text not null default '',
  skills text[] not null default '{}',
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.mahara_handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare requested_role text;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'role', 'customer');
  if requested_role not in ('customer','professional','learner','company') then
    requested_role := 'customer';
  end if;
  insert into public.profiles (id, full_name, role, city)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    requested_role::public.mahara_role,
    coalesce(new.raw_user_meta_data ->> 'city', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists mahara_on_auth_user_created on auth.users;
create trigger mahara_on_auth_user_created
after insert on auth.users
for each row execute procedure public.mahara_handle_new_user();

create or replace function public.mahara_protect_profile()
returns trigger language plpgsql as $$
begin
  if auth.uid() = old.id and auth.uid() is not null then
    if new.role <> old.role then
      raise exception 'Role changes require administrator approval';
    end if;
    if new.is_verified <> old.is_verified then
      raise exception 'Verification status cannot be changed by the profile owner';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists mahara_profile_protection on public.profiles;
create trigger mahara_profile_protection before update on public.profiles
for each row execute procedure public.mahara_protect_profile();

create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  professional_id uuid references public.profiles(id) on delete set null,
  service_type text not null,
  details text not null,
  city text not null,
  address text not null default '',
  preferred_time timestamptz,
  status text not null default 'open' check (status in ('open','accepted','in_progress','completed','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.job_posts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text not null default '',
  description text not null,
  city text not null default '',
  work_mode text not null default 'onsite' check (work_mode in ('onsite','remote','hybrid')),
  status text not null default 'published' check (status in ('draft','published','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.job_posts(id) on delete cascade,
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  cover_letter text not null default '',
  status text not null default 'submitted' check (status in ('submitted','reviewing','accepted','rejected')),
  created_at timestamptz not null default now(),
  unique (job_id, applicant_id)
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default '',
  description text not null,
  provider_name text not null default '',
  duration text not null default '',
  level text not null default 'beginner',
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.course_enrollments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  learner_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'registered' check (status in ('registered','in_progress','completed','cancelled')),
  created_at timestamptz not null default now(),
  unique (course_id, learner_id)
);

create index if not exists service_requests_status_created_idx on public.service_requests(status, created_at desc);
create index if not exists service_requests_requester_idx on public.service_requests(requester_id);
create index if not exists job_posts_status_created_idx on public.job_posts(status, created_at desc);
create index if not exists job_applications_applicant_idx on public.job_applications(applicant_id);
create index if not exists course_enrollments_learner_idx on public.course_enrollments(learner_id);

alter table public.profiles enable row level security;
alter table public.service_requests enable row level security;
alter table public.job_posts enable row level security;
alter table public.job_applications enable row level security;
alter table public.courses enable row level security;
alter table public.course_enrollments enable row level security;

drop policy if exists "Profiles are visible to signed in users" on public.profiles;
create policy "Profiles are visible to signed in users" on public.profiles
for select to authenticated using (true);
drop policy if exists "Users update their own profile" on public.profiles;
create policy "Users update their own profile" on public.profiles
for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "View open requests and own assigned requests" on public.service_requests;
create policy "View open requests and own assigned requests" on public.service_requests
for select to authenticated using (
  (status = 'open' and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'professional'))
  or requester_id = auth.uid() or professional_id = auth.uid()
);
drop policy if exists "Customers create requests" on public.service_requests;
create policy "Customers create requests" on public.service_requests
for insert to authenticated with check (requester_id = auth.uid());
drop policy if exists "Request owners update open requests" on public.service_requests;
create policy "Request owners update open requests" on public.service_requests
for update to authenticated using (requester_id = auth.uid() and status = 'open')
with check (requester_id = auth.uid());

drop policy if exists "Published jobs and company own jobs are visible" on public.job_posts;
create policy "Published jobs and company own jobs are visible" on public.job_posts
for select to authenticated using (status = 'published' or company_id = auth.uid());
drop policy if exists "Companies create job posts" on public.job_posts;
create policy "Companies create job posts" on public.job_posts
for insert to authenticated with check (
  company_id = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('company','admin'))
);
drop policy if exists "Companies update own job posts" on public.job_posts;
create policy "Companies update own job posts" on public.job_posts
for update to authenticated using (
  company_id = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('company','admin'))
) with check (company_id = auth.uid());

drop policy if exists "Applicants and hiring companies view applications" on public.job_applications;
create policy "Applicants and hiring companies view applications" on public.job_applications
for select to authenticated using (
  applicant_id = auth.uid() or exists (
    select 1 from public.job_posts j where j.id = job_id and j.company_id = auth.uid()
  )
);
drop policy if exists "Users apply to jobs as themselves" on public.job_applications;
create policy "Users apply to jobs as themselves" on public.job_applications
for insert to authenticated with check (applicant_id = auth.uid());

drop policy if exists "Published courses visible to authenticated users" on public.courses;
create policy "Published courses visible to authenticated users" on public.courses
for select to authenticated using (is_published = true);

drop policy if exists "Learners view their enrollments" on public.course_enrollments;
create policy "Learners view their enrollments" on public.course_enrollments
for select to authenticated using (learner_id = auth.uid());
drop policy if exists "Learners enroll themselves" on public.course_enrollments;
create policy "Learners enroll themselves" on public.course_enrollments
for insert to authenticated with check (
  learner_id = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('learner','customer'))
);

create or replace function public.accept_service_request(request_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare current_role public.mahara_role;
begin
  select role into current_role from public.profiles where id = auth.uid();
  if current_role <> 'professional' then
    raise exception 'Only registered professionals can accept requests';
  end if;
  update public.service_requests
  set professional_id = auth.uid(), status = 'accepted'
  where id = request_id and status = 'open' and professional_id is null;
  if not found then
    raise exception 'This request is no longer available';
  end if;
end;
$$;
revoke all on function public.accept_service_request(uuid) from public;
grant execute on function public.accept_service_request(uuid) to authenticated;

-- Admin setup: after creating your first account, grant company/admin status manually only
-- to trusted people from the Supabase SQL editor. Never expose the service-role key in frontend code.
