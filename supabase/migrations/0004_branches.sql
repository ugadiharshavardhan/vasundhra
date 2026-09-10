-- ══════════════════════════════════════════════════════════════════
-- Vasundhara Diamond Roof - Branches Table & Seed
--
-- The salons the dashboard's Store Branches section edits and the home
-- and Experience pages show. Until this ran on the live project, the
-- dashboard fell back to saving branches in src/data/branches-store.json:
-- a tracked source file, so a git restore wiped the saves and a production
-- build never saw them. The seed is that file's content, so the site shows
-- the same three salons from here as it did from there.
--
-- Safe to re-run: every statement is guarded, and the seed only fills an
-- empty table.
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
  alt text,
  map_link text,
  sort_order int default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);

alter table public.branches add column if not exists alt text;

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
insert into public.branches (city, name, kind, address, phone, email, timings, image, alt, sort_order)
select * from (
  values
    ('Hyderabad', 'Hyderabad Flagship Palace Salon', 'Flagship Store', 'Plot No.- 1367/1, Rd Number 67, Jubilee Hills, Hyderabad, Telangana 500033', '+91 98490 00000', 'hyderabad@vasundharadiamondroof.com', '10:30 AM – 8:30 PM (Mon – Sun)', '/branches/hyderabad.jpg', 'Vasundhara flagship store in Jubilee Hills, Hyderabad', 1),
    ('Vijayawada', 'Vijayawada Grand Salon', 'Store', '39-1-36, Opposite The Gateway Hotel, MG Road, Labbipet, Vijayawada, Andhra Pradesh 520010', '+91 98490 11111', 'vijayawada@vasundharadiamondroof.com', E'Mon - Sat, 11am - 7pm\nSunday, 11:30am - 5:30pm', '/branches/vijayawada.jpeg', 'The Vasundhara grand jewellery salon on MG Road, Vijayawada', 2),
    ('Visakhapatnam', 'Visakhapatnam Private Consultation Salon', 'Office and consultation', 'Sri Nivasam, D.No. 10-27-1, 2nd Floor, Kailasametta, Facor Layout, Near Four Points Hotel, Visakhapatnam, Andhra Pradesh 530003', '+91 98490 22222', 'vizag@vasundharadiamondroof.com', 'By Appointment (10:30 AM – 7:30 PM)', '/branches/visakhapatnam.jpg', 'The Vasundhara private consultation salon in Facor Layout, Visakhapatnam', 3)
) as seed(city, name, kind, address, phone, email, timings, image, alt, sort_order)
where not exists (select 1 from public.branches);
