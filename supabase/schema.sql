-- =====================================================================
-- LS GYM 2.0 — Supabase PostgreSQL Schema
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor -> Run
-- =====================================================================

-- 1. Tabel Pengaturan Gym
create table if not exists public.gym_settings (
  id integer primary key default 1 check (id = 1),
  gym_name text not null default 'LS GYM 2.0',
  address text default 'Jl. Sudirman No. 48, Jakarta Selatan',
  phone text default '021-5550-8899',
  id_prefix text not null default 'FC',
  expiring_warning_days integer not null default 7,
  next_member_seq integer not null default 1,
  next_invoice_seq integer not null default 1001,
  updated_at timestamptz not null default now()
);

-- 2. Tabel Paket Membership
create table if not exists public.plans (
  id text primary key,
  name text not null,
  price bigint not null default 0,
  duration_days integer not null default 30,
  active boolean not null default true,
  benefits jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 3. Tabel Member
create table if not exists public.members (
  id text primary key,
  name text not null,
  phone text not null,
  email text default '',
  gender text default 'L',
  birth_date text default '',
  plan_id text references public.plans(id) on delete set null,
  start_date text not null,
  end_date text not null,
  frozen boolean not null default false,
  notes text default '',
  photo text default '',
  created_at text not null
);

-- 4. Tabel Pembayaran / Invoice
create table if not exists public.payments (
  id text primary key,
  member_id text not null,
  member_name text not null,
  plan_id text,
  plan_name text not null,
  amount bigint not null default 0,
  method text not null default 'QRIS',
  date text not null,
  type text not null default 'Pendaftaran Baru',
  created_at timestamptz not null default now()
);

-- 5. Tabel Check-in Harian
create table if not exists public.checkins (
  id text primary key,
  member_id text not null,
  member_name text not null,
  plan_name text not null,
  date text not null,
  "timestamp" timestamptz not null default now(),
  status text not null default 'Diizinkan'
);

-- Aktifkan Row Level Security (RLS)
alter table public.gym_settings enable row level security;
alter table public.plans enable row level security;
alter table public.members enable row level security;
alter table public.payments enable row level security;
alter table public.checkins enable row level security;

-- Berikan hak akses tabel untuk role authenticated (wajib di project Supabase baru)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.gym_settings to authenticated;
grant select, insert, update, delete on public.plans to authenticated;
grant select, insert, update, delete on public.members to authenticated;
grant select, insert, update, delete on public.payments to authenticated;
grant select, insert, update, delete on public.checkins to authenticated;

-- Kebijakan akses: hanya Admin yang sudah Login (authenticated)
drop policy if exists "Admin full access gym_settings" on public.gym_settings;
create policy "Admin full access gym_settings"
  on public.gym_settings for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Admin full access plans" on public.plans;
create policy "Admin full access plans"
  on public.plans for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin full access members" on public.members;
create policy "Admin full access members"
  on public.members for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin full access payments" on public.payments;
create policy "Admin full access payments"
  on public.payments for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin full access checkins" on public.checkins;
create policy "Admin full access checkins"
  on public.checkins for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Data awal (Settings & Paket Default)
insert into public.gym_settings (id, gym_name, address, phone, id_prefix, expiring_warning_days, next_member_seq, next_invoice_seq)
values (1, 'LS GYM 2.0', 'Jl. Sudirman No. 48, Jakarta Selatan', '021-5550-8899', 'LS', 7, 1, 1001)
on conflict (id) do nothing;

insert into public.plans (id, name, price, duration_days, active, benefits) values
  ('plan-visit', 'Harian (Visit)', 50000, 1, true, '["Akses semua alat gym 1 hari","Akses loker & shower","Air minum isi ulang"]'::jsonb),
  ('plan-basic', 'Bulanan Basic', 250000, 30, true, '["Akses gym tak terbatas","Akses loker & ruang ganti","Konsultasi awal 1x"]'::jsonb),
  ('plan-pro', 'Bulanan Pro', 380000, 30, true, '["Akses semua alat + kelas grup","Handuk latihan gratis","Pengukuran komposisi tubuh"]'::jsonb),
  ('plan-quarterly', 'Kuartalan (3 Bulan)', 950000, 90, true, '["Hemat Rp 190.000 dibanding bulanan","Semua benefit paket Pro","Free 1x sesi Personal Trainer"]'::jsonb),
  ('plan-annual', 'Tahunan VIP', 3200000, 365, true, '["Akses 24/7 semua cabang","Gratis 4x sesi Personal Trainer","Guest pass 2x per bulan","Loker pribadi & handuk"]'::jsonb)
on conflict (id) do nothing;
