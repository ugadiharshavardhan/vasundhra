-- ═══════════════════════════════════════════════════════════════════════
-- Vasundhara Diamond Roof — achievements.body on the live table
--
-- 0007 declares `body`, the story shown in an achievement's popup, but the
-- live table was created before that column was added to it, and `create
-- table if not exists` never adds a column to a table that is already
-- there. Without it the home page's read of achievements failed on every
-- request and fell back to src/data/achievements-store.json, so nothing
-- changed in the dashboard ever reached the site.
--
-- The stories are the ones the site has been showing from that file.
-- Safe to re-run: the column is added once, and a story is only written
-- where there is none.
-- ═══════════════════════════════════════════════════════════════════════

alter table public.achievements add column if not exists body text;

update public.achievements as a
set body = story.body
from (
  values
    ('Three Decades of Haute Joaillerie',
     'Founded on the principles of immaculate gemstone selection and uncompromising architectural integrity, Vasundhara Diamond Roof has spent over three decades perfecting the art of fine jewellery. Each bespoke piece is handcrafted by hereditary artisans whose families have preserved sacred goldsmithing traditions for centuries. From syndicate uncut diamonds to antique Colombian emeralds, every creation stands as an enduring heirloom passed down through generations.'),
    ('Excellence in Heritage Jewellery Design',
     'Celebrated nationally for pioneering contemporary silhouettes while fiercely safeguarding historic Deccan and South Indian goldsmithing techniques. Our master karigars employ hand-beaten 24kt gold foil setting (Kundan) without synthetic fillers, achieving an unmistakable luminosity and structural resilience that has garnered prestigious accolades across the country.'),
    ('Trusted by Generations of Brides',
     'For over three decades, mothers, daughters, and granddaughters have returned to our private salons in Hyderabad, Vijayawada, and Visakhapatnam to commemorate life''s most precious milestones. Every bridal trousseau suite is commissioned with bespoke neckline contouring and personalized gem matching, creating a living archive of timeless elegance.'),
    ('Ethically Sourced & Certified Solitaires',
     'Integrity is the cornerstone of the house. We adhere strictly to the Kimberley Process Certification Scheme and source natural diamonds exclusively from legitimate, conflict-free origins. Every solitaire diamond is individually graded and laser-inscribed by world-renowned gemological laboratories, ensuring absolute transparency, cut precision, and perpetual value.')
) as story(title, body)
where a.title = story.title
  and a.body is null;
