create table if not exists listings (
  id uuid primary key default gen_random_uuid(),
  seller text not null, area text not null, hood text, category text,
  item text not null, was int not null, now int not null, left int not null,
  pickup text, photo_url text, verified boolean default false,
  created_at timestamptz default now(), expires_at timestamptz
);
alter table listings enable row level security;
create policy "public read live" on listings for select using (true);
create policy "seller insert" on listings for insert with check (now < was and left > 0);
create table if not exists reservations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references listings(id), code text not null,
  qty int default 1, paid_commitment boolean default false,
  created_at timestamptz default now()
);
alter table reservations enable row level security;
create policy "insert reservation" on reservations for insert with check (true);
