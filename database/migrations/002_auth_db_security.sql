create extension if not exists "pgcrypto";

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  credit_balance integer not null default 50 check (credit_balance >= 0),
  mfa_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Admin roles (explicit RBAC mapping)
create table if not exists public.admin_roles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  granted_by uuid references public.profiles(id) on delete set null,
  permissions jsonb not null default '["users:read","billing:read","audit:read"]'::jsonb,
  created_at timestamptz not null default now()
);

-- Helper for RLS without recursion
create or replace function public.is_admin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_roles where user_id = uid
  ) or exists (
    select 1 from public.profiles where id = uid and role = 'admin'
  );
$$;

-- 3. Sessions
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  session_type text not null check (session_type in ('interview_practice', 'mock_interview', 'meeting_assistance', 'coding_practice')),
  job_role text,
  difficulty text default 'medium',
  ai_model text default 'gemini',
  status text not null default 'active' check (status in ('scheduled', 'active', 'completed', 'archived')),
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now()
);

-- 4. Transcripts
create table if not exists public.transcripts (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  speaker text default 'User',
  content text not null,
  timestamp_ms integer default 0,
  created_at timestamptz not null default now()
);

-- 5. Documents
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  folder text default 'General',
  file_name text not null,
  file_type text not null check (file_type in ('pdf', 'docx', 'txt')),
  storage_path text not null,
  file_size_bytes integer not null check (file_size_bytes > 0),
  created_at timestamptz not null default now()
);

-- 6. Conversations
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  style text default 'professional',
  model text default 'gemini',
  created_at timestamptz not null default now()
);

-- 7. Messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamptz not null default now()
);

-- 8. AI Notes
create table if not exists public.ai_notes (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  summary text,
  key_topics jsonb default '[]'::jsonb,
  action_items jsonb default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 9. Resumes
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  template text default 'modern',
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 10. Job Applications
create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  company text not null,
  role_title text not null,
  status text default 'saved' check (status in ('saved', 'applied', 'interviewing', 'offer', 'rejected')),
  match_score integer check (match_score between 0 and 100),
  job_description text,
  created_at timestamptz not null default now()
);

-- 11. Subscriptions
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references public.profiles(id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  plan text not null default 'free' check (plan in ('free', 'weekly', 'monthly', 'yearly')),
  status text not null default 'active',
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

-- 12. Payments
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  stripe_payment_intent_id text unique,
  amount numeric(10,2) not null,
  currency text not null default 'USD',
  status text not null,
  created_at timestamptz not null default now()
);

-- 13. Credits ledger
create table if not exists public.credits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  delta integer not null,
  reason text not null,
  created_at timestamptz not null default now()
);

-- 14. Usage History
create table if not exists public.usage_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  action_type text not null,
  credits_used integer not null default 1,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 15. Audit Logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  event text not null,
  metadata jsonb default '{}'::jsonb,
  ip_address text,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_sessions_user on public.sessions(user_id, created_at desc);
create index if not exists idx_transcripts_session on public.transcripts(session_id);
create index if not exists idx_messages_conversation on public.messages(conversation_id);
create index if not exists idx_credits_user on public.credits(user_id, created_at desc);
create index if not exists idx_usage_user on public.usage_history(user_id, created_at desc);
create index if not exists idx_audit_user on public.audit_logs(user_id, created_at desc);

-- Auto-provision profile + free subscription on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', '')
  )
  on conflict (id) do nothing;

  insert into public.subscriptions (user_id, plan, status)
  values (new.id, 'free', 'active')
  on conflict (user_id) do nothing;

  insert into public.credits (user_id, delta, reason)
  values (new.id, 50, 'starter_grant');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.admin_roles enable row level security;
alter table public.sessions enable row level security;
alter table public.transcripts enable row level security;
alter table public.documents enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.ai_notes enable row level security;
alter table public.resumes enable row level security;
alter table public.job_applications enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.credits enable row level security;
alter table public.usage_history enable row level security;
alter table public.audit_logs enable row level security;

create policy "profiles_owner_or_admin" on public.profiles
  for all using (auth.uid() = id or public.is_admin(auth.uid()))
  with check (auth.uid() = id or public.is_admin(auth.uid()));

create policy "admin_roles_admin_only" on public.admin_roles
  for all using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

create policy "sessions_owner" on public.sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "transcripts_owner" on public.transcripts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "documents_owner" on public.documents for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "conversations_owner" on public.conversations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "messages_owner" on public.messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notes_owner" on public.ai_notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "resumes_owner" on public.resumes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "jobs_owner" on public.job_applications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "subscriptions_owner_select" on public.subscriptions for select using (auth.uid() = user_id or public.is_admin(auth.uid()));
create policy "payments_owner_select" on public.payments for select using (auth.uid() = user_id or public.is_admin(auth.uid()));
create policy "credits_owner_select" on public.credits for select using (auth.uid() = user_id or public.is_admin(auth.uid()));
create policy "usage_owner_select" on public.usage_history for select using (auth.uid() = user_id or public.is_admin(auth.uid()));
create policy "audit_owner_or_admin_select" on public.audit_logs for select using (auth.uid() = user_id or public.is_admin(auth.uid()));
create policy "audit_authenticated_insert" on public.audit_logs for insert with check (auth.uid() = user_id);