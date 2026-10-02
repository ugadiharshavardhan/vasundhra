-- ═══════════════════════════════════════════════════════════════════════
-- Vasundhara Diamond Roof — Category Consolidation Migration
-- Updates categories to strictly: all, bridal, occasion, pret
-- ═══════════════════════════════════════════════════════════════════════

-- 1. Drop old check constraints
alter table if exists public.jewellery_items
  drop constraint if exists jewellery_items_category_check;

alter table if exists public.wedding_jewellery_items
  drop constraint if exists wedding_jewellery_items_category_check;

-- 2. Add interim permissive check constraints
alter table if exists public.jewellery_items
  add constraint jewellery_items_category_check
  check (category in ('all', 'bridal', 'occasion', 'pret', 'daily', 'baby', 'cocktail'));

alter table if exists public.wedding_jewellery_items
  add constraint wedding_jewellery_items_category_check
  check (category in ('all', 'bridal', 'occasion', 'pret', 'bride', 'groom', 'engagement'));

-- 3. Update existing records in jewellery_items
-- Occasion remains 'occasion', while daily, baby, cocktail become 'pret'
update public.jewellery_items
set category = 'pret'
where category in ('daily', 'baby', 'cocktail');

update public.jewellery_items
set category = 'occasion'
where category = 'occasion';

-- 4. Update existing records in wedding_jewellery_items
-- Bride, groom, and engagement become 'bridal'
update public.wedding_jewellery_items
set category = 'bridal'
where category in ('bride', 'groom', 'engagement');

-- 5. Tighten constraints to strictly bridal, occasion, pret
alter table if exists public.jewellery_items
  drop constraint if exists jewellery_items_category_check;

alter table if exists public.jewellery_items
  add constraint jewellery_items_category_check
  check (category in ('all', 'bridal', 'occasion', 'pret'));

alter table if exists public.wedding_jewellery_items
  drop constraint if exists wedding_jewellery_items_category_check;

alter table if exists public.wedding_jewellery_items
  add constraint wedding_jewellery_items_category_check
  check (category in ('all', 'bridal', 'occasion', 'pret'));
