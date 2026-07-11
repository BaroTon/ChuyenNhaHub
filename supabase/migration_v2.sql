-- Chuyển Nhà Hub - migration v2
-- Chạy file này SAU schema.sql (chỉ chạy 1 lần) trong Supabase SQL Editor.
-- Thêm: ví/tài khoản, giao dịch định kỳ, mục tiêu tiết kiệm,
-- ngân sách theo danh mục, ngày đóng tiền nhà, liên kết sự kiện <-> hợp đồng.

create table if not exists accounts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in ('cash', 'bank', 'ewallet', 'other')),
  created_at timestamptz not null default now()
);

create table if not exists recurring_rules (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('income', 'expense')),
  amount numeric not null,
  category text not null,
  day_of_month int not null check (day_of_month between 1 and 28),
  account_id uuid references accounts(id) on delete set null,
  note text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  target_amount numeric not null default 0,
  saved_amount numeric not null default 0,
  deadline date,
  created_at timestamptz not null default now()
);

alter table transactions add column if not exists account_id uuid references accounts(id) on delete set null;
alter table transactions add column if not exists recurring_rule_id uuid references recurring_rules(id) on delete set null;

alter table budget add column if not exists category_budgets jsonb not null default '{}'::jsonb;

alter table contracts add column if not exists rent_due_day int;

alter table events add column if not exists contract_id uuid references contracts(id) on delete set null;

alter table accounts enable row level security;
alter table recurring_rules enable row level security;
alter table goals enable row level security;

create policy "public read/write accounts" on accounts for all using (true) with check (true);
create policy "public read/write recurring_rules" on recurring_rules for all using (true) with check (true);
create policy "public read/write goals" on goals for all using (true) with check (true);

-- Seed 2 ví mặc định nếu bảng accounts đang trống
insert into accounts (name, type)
select 'Tiền mặt', 'cash'
where not exists (select 1 from accounts);

insert into accounts (name, type)
select 'Ngân hàng', 'bank'
where (select count(*) from accounts) = 1;
