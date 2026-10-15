-- ═══════════════════════════════════════════════════════════════════════
-- Vasundhara Diamond Roof — Schemes (Gold & Jewellery Accumulation Plans)
--
-- Migration: 0011_schemes.sql
-- ═══════════════════════════════════════════════════════════════════════

create table if not exists public.schemes (
  id                   text primary key,
  title                text not null,
  slug                 text unique not null,
  tagline              text,
  badge                text,
  description          text not null,
  duration_months      integer not null default 11,
  monthly_amount       text not null,
  bonus_benefit        text not null,
  features             jsonb default '[]'::jsonb,
  terms_summary        text,
  image                text,
  enquiry_button_label text default 'Enquire / Join Plan',
  sort_order           integer default 0,
  is_active            boolean default true,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

-- Index for public lookup
create index if not exists idx_schemes_active_order on public.schemes(is_active, sort_order);

-- Automatic updated_at trigger
drop trigger if exists schemes_touch on public.schemes;
create trigger schemes_touch
  before update on public.schemes
  for each row execute function public.touch_updated_at();

-- Row Level Security
alter table public.schemes enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'schemes' and policyname = 'schemes_public_read'
  ) then
    create policy "schemes_public_read"
      on public.schemes
      for select
      using (is_active = true);
  end if;
end $$;

-- Initial Seed Data
insert into public.schemes (
  id, title, slug, tagline, badge, description, duration_months,
  monthly_amount, bonus_benefit, features, terms_summary, image,
  enquiry_button_label, sort_order, is_active
) values
(
  'scheme-swarna-nidhi',
  'Swarna Nidhi 11-Month Gold Scheme',
  'swarna-nidhi',
  'Accumulate 22kt Gold with Vasundhara''s 1-Month Courtesy Contribution',
  'Most Popular',
  'A cherished savings tradition designed for families planning weddings, milestones, and precious heirloom jewellery. Pay for 11 months, and Vasundhara contributes the 12th installment as our festive blessing.',
  11,
  '₹5,000 / ₹10,000 / ₹25,000 / ₹50,000 onwards',
  '1 Full Month Bonus Contributed by Vasundhara on Maturity',
  '["100% BIS 916 Hallmarked Gold Jewellery redemption", "Special exemption on value addition & making charges up to 18%", "Flexible monthly payment dates with online & in-salon deposit options", "Rate lock benefit on booking date for complete peace of mind"]'::jsonb,
  'Redeemable at all Vasundhara Salons (Hyderabad, Vijayawada, Visakhapatnam) within 12 months from the date of the first installment.',
  '/photos/web/thumb/Vasundhara1277 1 1.webp',
  'Enroll in Swarna Nidhi',
  1,
  true
),
(
  'scheme-vajra-crown',
  'Vajra Crown Diamond Privilege Plan',
  'vajra-crown',
  'Curated For Natural Uncut Polki, Solitaires & Haute Joaillerie',
  'Diamond Exclusive',
  'Exclusive membership plan crafted for patrons acquiring statement solitaires, uncut diamond bridal necklaces, and museum-grade diamond jewels with preferential privilege additions.',
  12,
  '₹15,000 / ₹30,000 / ₹1,00,000 onwards',
  '12% Total Loyalty Privilege Credit Added Towards Diamond Valuations',
  '["Natural, conflict-free IGI & GIA certified diamonds only", "Priority access to bespoke design sessions with the Kasaraneni atelier", "Zero making charges on select solitaire settings", "Complimentary annual jewellery cleaning, prong inspection & valuation certificate"]'::jsonb,
  'Redeemable exclusively against diamond jewellery, solitaires, and uncut polki sets across all flagship boutiques.',
  '/photos/web/thumb/Vasundhara1544 1 1.webp',
  'Join Vajra Crown',
  2,
  true
),
(
  'scheme-samruddhi-bridal',
  'Samruddhi Bridal Trousseau Reserve',
  'samruddhi-bridal',
  'Comprehensive Trousseau Accumulation with Bespoke Atelier Access',
  'Bridal Reserve',
  'Tailored for brides and families curating complete multi-generational wedding trousseaus. Combine the timeless stability of 22kt gold with private styling consultations.',
  11,
  '₹25,000 / ₹50,000 / ₹1,00,000+ per month',
  'Special Bridal Privilege Credit + Complimentary Pure Gold Coin on Enrolment',
  '["Dedicated bridal concierge and private salon suite reservations", "Complete bridal suite harmony matching chokers, jhumkas, and vanki", "Special exchange protection against purity differentials", "Complimentary heirloom presentation box in handcrafted silk"]'::jsonb,
  'Redemption valid for bridal jewellery sets with personalised atelier delivery across India.',
  '/photos/web/thumb/Vasundhara1159 1 1.webp',
  'Reserve Bridal Plan',
  3,
  true
)
on conflict (id) do nothing;
