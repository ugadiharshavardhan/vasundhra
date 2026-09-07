-- ══════════════════════════════════════════════════════════════════
-- Vasundhara Diamond Roof - Branches Table & Seed
-- ══════════════════════════════════════════════════════════════════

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

-- Enable Row Level Security
alter table public.branches enable row level security;

-- Public read access for active branches
do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'branches' and policyname = 'branches_public_read'
  ) then
    create policy "branches_public_read"
      on public.branches
      for select
      using (true);
  end if;
end $$;

-- Seed branches
insert into public.branches (city, name, kind, address, phone, email, timings, image, sort_order)
values
  (
    'Hyderabad',
    'Hyderabad Flagship Palace Salon',
    'Main flagship store',
    'Plot No. 775-F, Road No. 45, Near Pillar No. 32, Cable Bridge Flyover Road, Jubilee Hills, Hyderabad, Telangana 500033',
    '+91 98490 00000',
    'hyderabad@vasundharadiamondroof.com',
    '10:30 AM – 8:30 PM (Mon – Sun)',
    '/branches/hyderabad.jpg',
    1
  ),
  (
    'Vijayawada',
    'Vijayawada Grand Salon',
    'Store',
    '39-1-36, Opposite The Gateway Hotel, MG Road, Labbipet, Vijayawada, Andhra Pradesh 520010',
    '+91 98490 11111',
    'vijayawada@vasundharadiamondroof.com',
    '10:30 AM – 8:30 PM (Mon – Sun)',
    '/branches/vijayawada.jpeg',
    2
  ),
  (
    'Visakhapatnam',
    'Visakhapatnam Private Consultation Salon',
    'Office and consultation',
    'Sri Nivasam, D.No. 10-27-1, 2nd Floor, Kailasametta, Facor Layout, Near Four Points Hotel, Visakhapatnam, Andhra Pradesh 530003',
    '+91 98490 22222',
    'vizag@vasundharadiamondroof.com',
    'By Appointment (10:30 AM – 7:30 PM)',
    '/branches/visakhapatnam.jpg',
    3
  )
on conflict do nothing;
