-- Chuyển Nhà Hub - Supabase schema
-- Chạy toàn bộ file này trong Supabase Dashboard > SQL Editor > New query > Run

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('income', 'expense')),
  amount numeric not null,
  category text not null,
  date date not null,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  date date not null,
  category text not null check (category in ('payment', 'moving', 'utility', 'other')),
  amount numeric,
  done boolean not null default false,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists checklist_items (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  category text not null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists contracts (
  id uuid primary key default gen_random_uuid(),
  landlord_name text not null,
  address text not null,
  start_date date not null,
  end_date date,
  monthly_rent numeric not null default 0,
  deposit_amount numeric not null default 0,
  deposit_refunded boolean not null default false,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists utilities (
  id uuid primary key default gen_random_uuid(),
  month text not null,
  electric_prev numeric not null default 0,
  electric_current numeric not null default 0,
  water_prev numeric not null default 0,
  water_current numeric not null default 0,
  electric_rate numeric not null default 0,
  water_rate numeric not null default 0,
  paid boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists budget (
  id int primary key default 1,
  monthly_income_target numeric not null default 0,
  monthly_expense_budget numeric not null default 0,
  constraint single_row check (id = 1)
);

insert into budget (id, monthly_income_target, monthly_expense_budget)
values (1, 0, 0)
on conflict (id) do nothing;

-- Row Level Security: app này dùng cho 1 người dùng cá nhân, không có đăng nhập,
-- nên cho phép anon key đọc/ghi toàn bộ bảng qua policy mở.
-- Nếu sau này có đăng nhập nhiều người dùng, cần thêm cột user_id và policy theo auth.uid().

alter table transactions enable row level security;
alter table events enable row level security;
alter table checklist_items enable row level security;
alter table contracts enable row level security;
alter table utilities enable row level security;
alter table budget enable row level security;

create policy "public read/write transactions" on transactions for all using (true) with check (true);
create policy "public read/write events" on events for all using (true) with check (true);
create policy "public read/write checklist_items" on checklist_items for all using (true) with check (true);
create policy "public read/write contracts" on contracts for all using (true) with check (true);
create policy "public read/write utilities" on utilities for all using (true) with check (true);
create policy "public read/write budget" on budget for all using (true) with check (true);
