import { readFileSync } from 'node:fs';

const sql = `
create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(),
  city varchar(100) not null,
  name varchar(255) not null,
  kind varchar(100) default 'Store',
  address text not null,
  phone varchar(100),
  email varchar(150),
  timings varchar(200) default '10:30 AM – 8:30 PM (Mon – Sun)',
  image text,
  map_link text,
  sort_order int default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);
alter table public.branches enable row level security;
drop policy if exists "Allow public read active branches" on public.branches;
create policy "Allow public read active branches" on public.branches for select using (is_active = true);
`;

async function run() {
  const res = await fetch('https://caifxloihrcrqtwqpatw.supabase.co/rest/v1/rpc/exec_sql', {
    method: 'POST',
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: 'Bearer ' + process.env.SUPABASE_SERVICE_ROLE_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query: sql }),
  });
  console.log('Status:', res.status, await res.text());
}

run();
