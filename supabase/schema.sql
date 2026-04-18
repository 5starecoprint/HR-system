-- HR Logistics — Supabase schema
-- Run this in the Supabase SQL editor to set up all tables, RLS, and storage.

-- ============================================================
-- ENUMS
-- ============================================================
create type driver_status as enum ('active', 'inactive');
create type day_type as enum ('weekday', 'rest_day', 'public_holiday');
create type claim_type as enum ('fuel', 'toll', 'parking', 'outstation');
create type claim_status as enum ('pending', 'approved', 'rejected');
create type payroll_status as enum ('draft', 'finalized');

-- ============================================================
-- TABLES
-- ============================================================

create table drivers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  ic_number text not null unique,
  phone text,
  monthly_salary numeric(10,2) not null check (monthly_salary >= 0),
  epf_number text,
  employment_date date,
  status driver_status not null default 'active',
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public_holidays (
  date date primary key,
  name text not null
);

create table attendance (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references drivers(id) on delete cascade,
  date date not null,
  clock_in timestamptz,
  clock_out timestamptz,
  hours_worked numeric(5,2),
  day_type day_type not null default 'weekday',
  ot_hours numeric(5,2) not null default 0,
  created_at timestamptz not null default now(),
  unique (driver_id, date)
);

create table claims (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references drivers(id) on delete cascade,
  claim_month date not null,
  type claim_type not null,
  amount numeric(10,2) not null check (amount > 0),
  description text,
  receipt_url text,
  status claim_status not null default 'pending',
  submitted_at timestamptz not null default now(),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz
);

create table payroll (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references drivers(id) on delete cascade,
  pay_month date not null,
  basic_salary numeric(10,2) not null,
  ot_hours numeric(6,2) not null default 0,
  ot_amount numeric(10,2) not null default 0,
  gross_pay numeric(10,2) not null,
  epf_employee numeric(10,2) not null default 0,
  epf_employer numeric(10,2) not null default 0,
  socso_employee numeric(10,2) not null default 0,
  socso_employer numeric(10,2) not null default 0,
  eis_employee numeric(10,2) not null default 0,
  eis_employer numeric(10,2) not null default 0,
  pcb numeric(10,2) not null default 0,
  net_pay numeric(10,2) not null,
  status payroll_status not null default 'draft',
  payslip_url text,
  finalized_at timestamptz,
  created_at timestamptz not null default now(),
  unique (driver_id, pay_month)
);

-- ============================================================
-- INDEXES
-- ============================================================
create index on attendance (driver_id, date);
create index on claims (driver_id, status);
create index on claims (claim_month);
create index on payroll (driver_id, pay_month);
create index on payroll (pay_month, status);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table drivers enable row level security;
alter table attendance enable row level security;
alter table claims enable row level security;
alter table payroll enable row level security;
alter table public_holidays enable row level security;

-- Helper: check if caller is admin
create or replace function is_admin()
returns boolean language sql security definer as $$
  select coalesce(
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin',
    false
  );
$$;

-- Helper: get driver id for current user
create or replace function my_driver_id()
returns uuid language sql security definer as $$
  select id from drivers where user_id = auth.uid() limit 1;
$$;

-- drivers
create policy "Admins can do anything on drivers"
  on drivers for all using (is_admin()) with check (is_admin());

create policy "Drivers can read their own record"
  on drivers for select using (user_id = auth.uid());

-- attendance
create policy "Admins full access on attendance"
  on attendance for all using (is_admin()) with check (is_admin());

create policy "Drivers read their own attendance"
  on attendance for select using (driver_id = my_driver_id());

-- claims
create policy "Admins full access on claims"
  on claims for all using (is_admin()) with check (is_admin());

create policy "Drivers read their own claims"
  on claims for select using (driver_id = my_driver_id());

create policy "Drivers can insert their own pending claims"
  on claims for insert with check (driver_id = my_driver_id() and status = 'pending');

create policy "Drivers can update their own pending claims"
  on claims for update using (driver_id = my_driver_id() and status = 'pending')
  with check (status = 'pending');

-- payroll
create policy "Admins full access on payroll"
  on payroll for all using (is_admin()) with check (is_admin());

create policy "Drivers read finalized payroll"
  on payroll for select
  using (driver_id = my_driver_id() and status = 'finalized');

-- public_holidays
create policy "Anyone can read public holidays"
  on public_holidays for select using (true);

create policy "Admins manage public holidays"
  on public_holidays for all using (is_admin()) with check (is_admin());

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================
-- Run these in the Supabase Dashboard → Storage → New bucket:
-- 1. Bucket name: receipts    | Public: false
-- 2. Bucket name: payslips    | Public: false

-- Storage policies (run in SQL editor after creating buckets):

-- receipts bucket
insert into storage.buckets (id, name, public) values ('receipts', 'receipts', false)
  on conflict (id) do nothing;

insert into storage.buckets (id, name, public) values ('payslips', 'payslips', false)
  on conflict (id) do nothing;

create policy "Drivers upload to their own folder"
  on storage.objects for insert
  with check (
    bucket_id = 'receipts'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = (select id::text from drivers where user_id = auth.uid() limit 1)
  );

create policy "Drivers read their own receipts"
  on storage.objects for select
  using (
    bucket_id = 'receipts'
    and (storage.foldername(name))[1] = (select id::text from drivers where user_id = auth.uid() limit 1)
  );

create policy "Admins read all receipts"
  on storage.objects for select
  using (bucket_id = 'receipts' and is_admin());

create policy "Admins manage payslips"
  on storage.objects for all
  using (bucket_id = 'payslips' and is_admin())
  with check (bucket_id = 'payslips' and is_admin());
