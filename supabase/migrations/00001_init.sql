-- ============================================================
-- ARC platform — full schema (Phases 1–3)
-- Apply via Supabase SQL Editor or `supabase db push`
-- ============================================================

-- ── Helpers ─────────────────────────────────────────────────

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── Profiles (extends auth.users) ───────────────────────────

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Businesses (tenants) ────────────────────────────────────

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$'),
  description text,
  industry text,
  -- Billing lands post-MVP; accounts are active by default for now.
  subscription_status text not null default 'active'
    check (subscription_status in ('active', 'past_due', 'canceled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index businesses_owner_idx on public.businesses (owner_id);

create trigger businesses_updated_at
  before update on public.businesses
  for each row execute function public.set_updated_at();

alter table public.businesses enable row level security;

create policy "businesses: owner all" on public.businesses
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- Ownership helper used by every child table's policies.
create or replace function public.owns_business(b_id uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.businesses b
    where b.id = b_id and b.owner_id = auth.uid()
  );
$$;

-- ── Websites ────────────────────────────────────────────────

create table public.websites (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null unique references public.businesses (id) on delete cascade,
  draft_content jsonb,
  published_content jsonb,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger websites_updated_at
  before update on public.websites
  for each row execute function public.set_updated_at();

alter table public.websites enable row level security;

create policy "websites: owner all" on public.websites
  for all using (public.owns_business(business_id))
  with check (public.owns_business(business_id));

-- Published-site reads happen server-side via the service role,
-- so no anonymous read policy is required.

create table public.website_versions (
  id uuid primary key default gen_random_uuid(),
  website_id uuid not null references public.websites (id) on delete cascade,
  business_id uuid not null references public.businesses (id) on delete cascade,
  content jsonb not null,
  created_at timestamptz not null default now()
);

create index website_versions_website_idx on public.website_versions (website_id, created_at desc);

alter table public.website_versions enable row level security;

create policy "website_versions: owner all" on public.website_versions
  for all using (public.owns_business(business_id))
  with check (public.owns_business(business_id));

-- ── Form submissions ────────────────────────────────────────

create table public.form_submissions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  website_id uuid references public.websites (id) on delete set null,
  page text,
  data jsonb not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index form_submissions_business_idx on public.form_submissions (business_id, created_at desc);

alter table public.form_submissions enable row level security;

-- Inserts come only from the public API route using the service role.
create policy "form_submissions: owner read" on public.form_submissions
  for select using (public.owns_business(business_id));
create policy "form_submissions: owner update" on public.form_submissions
  for update using (public.owns_business(business_id));
create policy "form_submissions: owner delete" on public.form_submissions
  for delete using (public.owns_business(business_id));

-- ── Automations ─────────────────────────────────────────────

create table public.automations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null,
  trigger_type text not null
    check (trigger_type in ('form_submission', 'booking_created', 'whatsapp_message')),
  -- e.g. [{"type":"send_email","to":"owner","subject":"...","body":"..."}]
  actions jsonb not null default '[]',
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index automations_business_idx on public.automations (business_id);

create trigger automations_updated_at
  before update on public.automations
  for each row execute function public.set_updated_at();

alter table public.automations enable row level security;

create policy "automations: owner all" on public.automations
  for all using (public.owns_business(business_id))
  with check (public.owns_business(business_id));

create table public.automation_runs (
  id uuid primary key default gen_random_uuid(),
  automation_id uuid not null references public.automations (id) on delete cascade,
  business_id uuid not null references public.businesses (id) on delete cascade,
  status text not null check (status in ('success', 'failed')),
  error text,
  context jsonb,
  created_at timestamptz not null default now()
);

create index automation_runs_business_idx on public.automation_runs (business_id, created_at desc);

alter table public.automation_runs enable row level security;

create policy "automation_runs: owner read" on public.automation_runs
  for select using (public.owns_business(business_id));

-- ── Contacts (CRM) ──────────────────────────────────────────

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  email text,
  name text,
  phone text,
  tags text[] not null default '{}',
  source text, -- 'form' | 'booking' | 'whatsapp' | 'manual'
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, email)
);

create index contacts_business_idx on public.contacts (business_id, created_at desc);

create trigger contacts_updated_at
  before update on public.contacts
  for each row execute function public.set_updated_at();

alter table public.contacts enable row level security;

create policy "contacts: owner all" on public.contacts
  for all using (public.owns_business(business_id))
  with check (public.owns_business(business_id));

-- ── Custom domains (Phase 2) ────────────────────────────────

create table public.domains (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  hostname text not null unique,
  status text not null default 'pending'
    check (status in ('pending', 'verifying', 'active', 'error')),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create index domains_business_idx on public.domains (business_id);

alter table public.domains enable row level security;

create policy "domains: owner all" on public.domains
  for all using (public.owns_business(business_id))
  with check (public.owns_business(business_id));

-- ── Calendar booking (Phase 3) ──────────────────────────────

create table public.booking_types (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null,
  description text,
  duration_minutes int not null default 30 check (duration_minutes > 0),
  price numeric,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index booking_types_business_idx on public.booking_types (business_id);

alter table public.booking_types enable row level security;

create policy "booking_types: owner all" on public.booking_types
  for all using (public.owns_business(business_id))
  with check (public.owns_business(business_id));

create table public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  booking_type_id uuid references public.booking_types (id) on delete cascade,
  day_of_week int not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  created_at timestamptz not null default now()
);

create index availability_rules_business_idx on public.availability_rules (business_id);

alter table public.availability_rules enable row level security;

create policy "availability_rules: owner all" on public.availability_rules
  for all using (public.owns_business(business_id))
  with check (public.owns_business(business_id));

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  booking_type_id uuid references public.booking_types (id) on delete set null,
  contact_id uuid references public.contacts (id) on delete set null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'confirmed'
    check (status in ('confirmed', 'canceled', 'completed', 'no_show')),
  notes text,
  created_at timestamptz not null default now()
);

create index bookings_business_idx on public.bookings (business_id, starts_at desc);

alter table public.bookings enable row level security;

create policy "bookings: owner all" on public.bookings
  for all using (public.owns_business(business_id))
  with check (public.owns_business(business_id));

-- ── WhatsApp agent (Phase 3) ────────────────────────────────
-- Credentials are the business's own Meta WhatsApp Cloud API keys.

create table public.whatsapp_configs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null unique references public.businesses (id) on delete cascade,
  phone_number_id text,
  access_token text,
  verify_token text,
  app_secret text,
  agent_enabled boolean not null default false,
  agent_instructions text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger whatsapp_configs_updated_at
  before update on public.whatsapp_configs
  for each row execute function public.set_updated_at();

alter table public.whatsapp_configs enable row level security;

create policy "whatsapp_configs: owner all" on public.whatsapp_configs
  for all using (public.owns_business(business_id))
  with check (public.owns_business(business_id));

create table public.whatsapp_conversations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  wa_phone text not null,
  contact_id uuid references public.contacts (id) on delete set null,
  human_takeover boolean not null default false,
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  unique (business_id, wa_phone)
);

create index whatsapp_conversations_business_idx
  on public.whatsapp_conversations (business_id, last_message_at desc);

alter table public.whatsapp_conversations enable row level security;

create policy "whatsapp_conversations: owner all" on public.whatsapp_conversations
  for all using (public.owns_business(business_id))
  with check (public.owns_business(business_id));

create table public.whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.whatsapp_conversations (id) on delete cascade,
  business_id uuid not null references public.businesses (id) on delete cascade,
  direction text not null check (direction in ('inbound', 'outbound')),
  body text,
  payload jsonb,
  created_at timestamptz not null default now()
);

create index whatsapp_messages_conversation_idx
  on public.whatsapp_messages (conversation_id, created_at);

alter table public.whatsapp_messages enable row level security;

create policy "whatsapp_messages: owner read" on public.whatsapp_messages
  for select using (public.owns_business(business_id));
