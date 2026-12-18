-- Calendar seed version 3.
-- Replaces January 2027 for both showrooms. Leaves every other month,
-- Meta Performance snapshots, and Morning Briefs untouched.

alter table posts add column if not exists title text not null default '';
alter table posts add column if not exists tone_note text not null default '';
alter table posts add column if not exists boost boolean not null default false;
alter table posts add column if not exists boost_objective text not null default '';
alter table posts add column if not exists boost_member_id text references team_members (id) on delete set null;

insert into team_members (id, name, sort_order) values
  ('tm-vakhim', 'Vakhim', 4),
  ('tm-sopheak', 'Sopheak', 7)
on conflict (id) do update set name = excluded.name;

update team_members set sort_order = 1 where id = 'tm-mengheang';
update team_members set sort_order = 2 where id = 'tm-sreynich';
update team_members set sort_order = 3 where id = 'tm-pisey';
update team_members set sort_order = 4 where id = 'tm-vakhim';
update team_members set sort_order = 5 where id = 'tm-sales';
update team_members set sort_order = 6 where id = 'tm-devit';
update team_members set sort_order = 7 where id = 'tm-sopheak';

insert into months (id, brand_id, year, month, title) values
  ('lpl-2027-01', 'lpl', 2027, 1, 'January 2027'),
  ('lph-2027-01', 'lph', 2027, 1, 'January 2027')
on conflict (id) do nothing;

delete from posts where month_id in ('lpl-2027-01', 'lph-2027-01');
delete from products where month_id in ('lpl-2027-01', 'lph-2027-01');
delete from week_themes where month_id in ('lpl-2027-01', 'lph-2027-01');
delete from month_notes where month_id in ('lpl-2027-01', 'lph-2027-01');

insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lpl-p-20270101$seed$, 'lpl', 'lpl-2027-01', $seed$2027-01-01$seed$, $seed$New Year, New Light: A Grand Opening Reel$seed$, $seed$New Year, New Light$seed$, $seed$Festive$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Reel (20-25s, multi-product)$seed$, $seed$Chandelier Gold Basket
Olivier 3 Seater
Olivier Coffee Table (Marble Top)$seed$, $seed$https://drive.google.com/file/d/1QIspKVZ8fqbURNeEcwSd5MEdJCnIebt_/view?usp=drive_link
https://drive.google.com/file/d/12d5wr0mOpKfyzgyZyW6uOwbhN4cEIuj0/view?usp=drivesdk
https://drive.google.com/file/d/1D_nTSuvNKmkYlhnhxVMdR4zupZM87s5Y/view?usp=drivesdk$seed$,
  $seed$Open in darkness; the Gold Basket chandelier lights up slowly. Glide down to the Olivier gold-leaf sofa and marble-top coffee table styled for a New Year reception. End on a wide, glowing room with a discreet 'Happy New Year 2027' serif line in gold. Calm instrumental music, no voice-over needed.$seed$, $seed$Elegant New Year greeting. Celebrate the new year with light, no selling.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', false, $seed$None (organic)$seed$, null,
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', null, null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lpl-p-20270103$seed$, 'lpl', 'lpl-2027-01', $seed$2027-01-03$seed$, $seed$The Olivier Salon: A Living Room for a Fresh Start$seed$, $seed$New Year, New Light$seed$, $seed$Room-Set Showcase$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Reel (20s, 3-piece room-set tour)$seed$, $seed$Olivier 3 Seater
Olivier Armchair
Olivier Coffee Table (Marble Top)$seed$, $seed$https://drive.google.com/file/d/12d5wr0mOpKfyzgyZyW6uOwbhN4cEIuj0/view?usp=drivesdk
https://drive.google.com/file/d/1cvuWerPF0ZOi8w7rykGVbdBBIHbzDLXB/view?usp=drivesdk
https://drive.google.com/file/d/1D_nTSuvNKmkYlhnhxVMdR4zupZM87s5Y/view?usp=drivesdk$seed$,
  $seed$Room-set tour of the full Olivier set. Start wide on the salon, then slow detail shots of the gold-leaf carving, the armchair profile and the marble top. Minimal gold text naming the set. Close on an invitation to message for a private viewing.$seed$, $seed$Refined, architectural, elevated. Slow camera, warm lighting, quiet confidence. No loud sale graphics.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Messaging conversations$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', 'tm-devit', null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lpl-p-20270105$seed$, 'lpl', 'lpl-2027-01', $seed$2027-01-05$seed$, $seed$Murano Crystal and Gold: Three Lights, One Mood$seed$, $seed$Timeless Classics$seed$, $seed$Lighting Collection$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Multi-product Reel (20s)$seed$, $seed$Chandelier 20 Lights Murano Crystal/Gold
Chandelier 6 Lights Murano Crystal/Gold
Wall Sconce 2 Lights Murano Crystal/Gold$seed$, $seed$https://drive.google.com/file/d/1NXQEM-66YGJE_2yMlta4TcsfSbg64H1y/view?usp=drive_link
https://drive.google.com/file/d/1uTM1bXQQYAF0sJmtif-D5r0K0sjupIDc/view?usp=drive_link
https://drive.google.com/file/d/1GqCUO-V6wrnEVzKLgzSeAAV_wEINy5hB/view?usp=drive_link$seed$,
  $seed$Lighting study in warm tones. Crystal close-ups catching the light, then the 20-light chandelier, the 6-light chandelier and the matching wall sconce revealed in turn. Soft reflections on the gold frame. Elegant instrumental music.$seed$, $seed$Refined, architectural, elevated. Slow camera, warm lighting, quiet confidence. No loud sale graphics.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Video views$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', null, null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lpl-p-20270107$seed$, 'lpl', 'lpl-2027-01', $seed$2027-01-07$seed$, $seed$Victory over Genocide Day: A Day of Remembrance$seed$, $seed$Remembrance$seed$, $seed$Brand / Commemoration$seed$,
  $seed$Facebook, Instagram, Telegram$seed$, $seed$Poster (no product)$seed$, $seed$$seed$, $seed$$seed$,
  $seed$Quiet commemorative poster in muted tones with generous empty space. Short message of remembrance and peace. Limperial Luxury signature kept small and discreet.$seed$, $seed$Respectful and dignified. No product, no promotion, no boost.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', false, $seed$None (organic)$seed$, null,
  'tm-sreynich', null, 'tm-pisey', null, null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lpl-p-20270109$seed$, 'lpl', 'lpl-2027-01', $seed$2027-01-09$seed$, $seed$An Entrance Composed in Gold Leaf$seed$, $seed$Timeless Classics$seed$, $seed$Styling Inspiration$seed$,
  $seed$Facebook, Instagram, Telegram$seed$, $seed$Carousel (4 slides, multi-product)$seed$, $seed$Venere Console (Top Inlay)
Venus Mirror
Flos Console
Flos Mirror$seed$, $seed$https://drive.google.com/file/d/1ysC7ByGbTaLoMn0SdGDEFsQZ7lwyq_Of/view?usp=drivesdk
https://drive.google.com/file/d/1gE4k0bIEI2MU_-nV-VcpIH0RpzB5POLC/view?usp=drivesdk
https://drive.google.com/file/d/14kumm37iVGDoaPta3PUeoZZJ9hDtHKvM/view?usp=drivesdk
https://drive.google.com/file/d/1GdFY6imurIHzlvWgMv_t4w4LpGk91E-t/view?usp=drivesdk$seed$,
  $seed$Entryway styling story. Slide 1: Venere console beneath the Venus mirror. Slide 2: Flos console with the Flos mirror. Slides 3-4: detail crops of inlay, gold leaf and mirror frames. Cream and gold palette, serif captions per slide.$seed$, $seed$Refined, architectural, elevated. Slow camera, warm lighting, quiet confidence. No loud sale graphics.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', false, $seed$None (organic)$seed$, null,
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', 'tm-devit', null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lpl-p-20270110$seed$, 'lpl', 'lpl-2027-01', $seed$2027-01-10$seed$, $seed$A Curated Chandelier Collection$seed$, $seed$Timeless Classics$seed$, $seed$Lighting Collection$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Multi-product Reel (20-25s)$seed$, $seed$24K Brass and Crystal Chandelier
Tiered Brass and Crystal Chandelier
Classic Brass and Crystal Chandelier
Chandelier Gold Pend 911 (SD)$seed$, $seed$https://drive.google.com/file/d/11PdJp8CHtd8aY0PHR8BHhxkJyqu6xGFF/view
https://drive.google.com/file/d/1KrRXH6OmC8QMbR_mzS66by3APsFTxRBQ/view
https://drive.google.com/file/d/1BnbHU5g2i4TTisF9Eu_qqwIxVTkxPghn/view
https://drive.google.com/file/d/1EwUJ2UT0-EkxNiwGoI4QTRGMZ3Ow0tdJ/view$seed$,
  $seed$Four chandeliers, one flowing camera move. Each piece lit alone against a dark backdrop, then a split reveal of all four. Crystal and brass details in close-up. End card invites viewers to message for details on the collection.$seed$, $seed$Elevated collection showcase. If an offer is featured, present it as a private collection event, never as a loud sale.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Messaging conversations$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', 'tm-devit', null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lpl-p-20270112$seed$, 'lpl', 'lpl-2027-01', $seed$2027-01-12$seed$, $seed$The Art of Crystal, Up Close$seed$, $seed$The Art of Detail$seed$, $seed$Craftsmanship$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Reel (20s, macro detail)$seed$, $seed$Chandelier Gold Pend 911 (SD)
Chandelier 20 Lights Murano Crystal/Gold
Grand Crystal Chandelier$seed$, $seed$https://drive.google.com/file/d/1EwUJ2UT0-EkxNiwGoI4QTRGMZ3Ow0tdJ/view
https://drive.google.com/file/d/1NXQEM-66YGJE_2yMlta4TcsfSbg64H1y/view?usp=drive_link
https://drive.google.com/file/d/1jjiDx4R4PKVOHcq3dg1H7RRzGByv9w27/view?usp=drive_link$seed$,
  $seed$Macro Reel: crystal drops, facets and light refractions across three statement chandeliers. Slow motion, soft highlights, almost no text. Craftsmanship is the story.$seed$, $seed$Refined, architectural, elevated. Slow camera, warm lighting, quiet confidence. No loud sale graphics.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', false, $seed$None (organic)$seed$, null,
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', null, null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lpl-p-20270116$seed$, 'lpl', 'lpl-2027-01', $seed$2027-01-16$seed$, $seed$The Curve of the Lady T Salon$seed$, $seed$The Art of Detail$seed$, $seed$Styling Inspiration$seed$,
  $seed$Facebook, Instagram, Telegram$seed$, $seed$Carousel (4 slides, room-set)$seed$, $seed$Lady T Half Moon Sofa
Lady T Armchair
Victoria Bench$seed$, $seed$https://drive.google.com/file/d/1Xy_QPjKkMsyWLlchHBMAMXOkb3iAqwY_/view?usp=drivesdk
https://drive.google.com/file/d/1STfEYOryHHYGYsIsnyoLEZUDQmxc5IwN/view?usp=drivesdk
https://drive.google.com/file/d/1CxWrKP4zQbMlllYI0qdamFgs4XSo8mye/view?usp=drivesdk$seed$,
  $seed$Curved silhouettes. Slide 1: full Lady T half moon sofa with armchairs and the Victoria bench. Slides 2-4: curves, fabric texture and bench detail. Soft daylight, cream background.$seed$, $seed$Refined, architectural, elevated. Slow camera, warm lighting, quiet confidence. No loud sale graphics.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', false, $seed$None (organic)$seed$, null,
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', null, null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lpl-p-20270117$seed$, 'lpl', 'lpl-2027-01', $seed$2027-01-17$seed$, $seed$Brass Glow: Warm Light for Elegant Evenings (Creative Test)$seed$, $seed$The Art of Detail$seed$, $seed$Creative Test$seed$,
  $seed$Facebook, Instagram, Telegram$seed$, $seed$Multi-image post (3-4 images)$seed$, $seed$Brass and Marble Table Lamp
Brass Decorative Accent
Compact Brass and Crystal Chandelier$seed$, $seed$https://drive.google.com/file/d/1pjrgCUIAnvlcAdUF-l0_fb1LFIsVhMpR/view
https://drive.google.com/file/d/1sF4lpydJKD1OIvbcAn9PcLQxzSCOMKmp/view?usp=drivesdk
https://drive.google.com/file/d/1u7ioTG-L1GgT1Q3aiMs1nRW4ZlxrkpcW/view$seed$,
  $seed$Fresh creative test: warm evening ambiance. Brass and marble table lamp, brass accent and compact brass and crystal chandelier glowing in a dim room. Compare spend per conversation against the Reel boosts.$seed$, $seed$Refined, architectural, elevated. Slow camera, warm lighting, quiet confidence. No loud sale graphics.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Messaging conversations$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', null, null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lpl-p-20270119$seed$, 'lpl', 'lpl-2027-01', $seed$2027-01-19$seed$, $seed$Pre-CNY Dining, Set for Hosting$seed$, $seed$Pre-CNY Home Refresh$seed$, $seed$Festive / Hosting$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Reel (20s, dining room-set tour)$seed$, $seed$Amouage Dining Table, Top Inlay with Mother of Pearl
Sevres Chair
Wine Cart Barolo$seed$, $seed$https://drive.google.com/file/d/1YN9qilhgJHNUHD-QhtgyGDiViXOQB_ly/view?usp=drivesdk
https://drive.google.com/file/d/16-EuXQJpypRpRDDkGHI_xn1yQPGQR2Hg/view?usp=drivesdk
https://drive.google.com/file/d/1hxAFxtKeYJmmwj2lNFJ41A8NHf1Lx-t9/view?usp=drivesdk$seed$,
  $seed$Dining room-set tour: the mother-of-pearl inlay of the Amouage dining table, Sevres chairs pulled in for guests, the Barolo wine cart arriving beside the table. Warm candlelit tone. End on the full table set for a family reunion.$seed$, $seed$Refined pre-CNY hosting. Prosperity expressed through craftsmanship, not discount language.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Messaging conversations$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', 'tm-devit', null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lpl-p-20270121$seed$, 'lpl', 'lpl-2027-01', $seed$2027-01-21$seed$, $seed$Crystal Objects for a Prosperous Table$seed$, $seed$Pre-CNY Home Refresh$seed$, $seed$Festive / Gifting$seed$,
  $seed$Facebook, Instagram, Telegram$seed$, $seed$Multi-image collection (carousel, 4 slides)$seed$, $seed$Swan with Ball, Gold
Pineapple Gold Crystal
Set of Three Oval Crystal Fruit Dishes$seed$, $seed$https://drive.google.com/file/d/1i_gnBjaio3_NA1-ERw1X946SvkcMS0Ed/view
https://drive.google.com/file/d/1ZmVmIIrzhhHjwjGPf93y6rFRhfZDgrLq/view
https://drive.google.com/file/d/1880lsx3qIQc7ISaUMk9wqZmRFrHdZTHt/view$seed$,
  $seed$Slide 1: all three crystal pieces styled on a dining table with subtle red and gold accents. Slides 2-4: each piece alone with a short elegant line. Soft sparkle, dark or cream backdrop.$seed$, $seed$Elegant gifting and table styling for pre-CNY.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Messaging conversations$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', null, null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lpl-p-20270123$seed$, 'lpl', 'lpl-2027-01', $seed$2027-01-23$seed$, $seed$Red, Gold and a Room Ready for Guests$seed$, $seed$Pre-CNY Home Refresh$seed$, $seed$Festive / Styling$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Reel (20s, room-set)$seed$, $seed$Tabriz Red Carpet
Imperius Red Cream Carpet
Roslinda 3 Seater
Roslinda Coffee Table (Top Inlay)$seed$, $seed$https://drive.google.com/file/d/1_Y4WI9vYOnzMGxaKw3kavr4WkeVe8NOG/view?usp=drivesdk
https://drive.google.com/file/d/1MNwh8zXsFFeS-XfQCHAVZ-0CbYQYeO7i/view?usp=drivesdk
https://drive.google.com/file/d/1DzdvcyabSOJWXuVkeaRvWPBzyNNu0Tfl/view?usp=drivesdk
https://drive.google.com/file/d/17JTeu1iKgBtYCSGpLcDB_AwvB0DacKp0/view?usp=drivesdk$seed$,
  $seed$Top-down and low-angle shots of the Tabriz red and Imperius red cream carpets, then reveal the Roslinda sofa and inlay coffee table placed on them. Slow, rich textures. Red used as an accent, never overwhelming.$seed$, $seed$Tasteful pre-CNY red accents within a luxury palette.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Video views$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', null, null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lpl-p-20270131$seed$, 'lpl', 'lpl-2027-01', $seed$2027-01-31$seed$, $seed$Six Days to Chinese New Year: The Hosting Room$seed$, $seed$Prosperity and Hosting$seed$, $seed$Festive / Hosting$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Reel (25-30s, full room-set tour)$seed$, $seed$Grand Crystal Chandelier
Amouage Dining Table, Top Inlay with Mother of Pearl
Sevres Chair
Tabriz Red Carpet
Elegante 3 Seater$seed$, $seed$https://drive.google.com/file/d/1jjiDx4R4PKVOHcq3dg1H7RRzGByv9w27/view?usp=drive_link
https://drive.google.com/file/d/1YN9qilhgJHNUHD-QhtgyGDiViXOQB_ly/view?usp=drivesdk
https://drive.google.com/file/d/16-EuXQJpypRpRDDkGHI_xn1yQPGQR2Hg/view?usp=drivesdk
https://drive.google.com/file/d/1_Y4WI9vYOnzMGxaKw3kavr4WkeVe8NOG/view?usp=drivesdk
https://drive.google.com/file/d/1Qk_vMVr-_QjJ8zp6TQJQOSA_WtUvblfb/view?usp=drivesdk$seed$,
  $seed$Full hosting room tour: grand crystal chandelier overhead, Amouage dining table with Sevres chairs, Tabriz red carpet, Elegante sofa in the adjoining lounge. One continuous, graceful camera path. End with a refined Chinese New Year greeting.$seed$, $seed$Grand, composed pre-CNY finale. Prosperity and hospitality.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Messaging conversations$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', 'tm-devit', null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lph-p-20270101$seed$, 'lph', 'lph-2027-01', $seed$2027-01-01$seed$, $seed$Happy New Year 2027: New Year, New Sofa Energy$seed$, $seed$New Year, New Sofa Energy$seed$, $seed$Festive$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Reel (15-20s, multi-product)$seed$, $seed$Zen Sofa Set
Neo Sofa Set
Gala Sofa Set$seed$, $seed$https://drive.google.com/file/d/1tt-JoyxtAXraXgfSxZT5_xhfnGi_NOSd/view?usp=drivesdk
https://drive.google.com/file/d/1T9_93oXokoK1LbdiztyV5djtBTJrjL-1/view?usp=drivesdk
https://drive.google.com/file/d/1mQmSLxo37c0w413s8oxbJ44d5JaHKrkr/view?usp=drivesdk$seed$,
  $seed$Sales team presenter jumps onto the Zen sofa, then quick happy cuts to the Neo and Gala sets dressed with New Year cushions. Upbeat music, big smiles, friendly New Year wish to followers.$seed$, $seed$Warm New Year greeting with a cheerful, playful beat.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', false, $seed$None (organic)$seed$, null,
  'tm-sreynich', 'tm-sreynich', 'tm-pisey', null, 'tm-sales'
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lph-p-20270103$seed$, 'lph', 'lph-2027-01', $seed$2027-01-03$seed$, $seed$Which Corner Wins? Zen vs Neo vs Gala$seed$, $seed$New Year, New Sofa Energy$seed$, $seed$Playful Comparison$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Reel (20-25s, presenter comparison)$seed$, $seed$Zen Sofa Set
Neo Sofa Set
Gala Sofa Set$seed$, $seed$https://drive.google.com/file/d/1tt-JoyxtAXraXgfSxZT5_xhfnGi_NOSd/view?usp=drivesdk
https://drive.google.com/file/d/1T9_93oXokoK1LbdiztyV5djtBTJrjL-1/view?usp=drivesdk
https://drive.google.com/file/d/1mQmSLxo37c0w413s8oxbJ44d5JaHKrkr/view?usp=drivesdk$seed$,
  $seed$Presenter walks between three sofa sets, giving each a fun one-line personality (cosy, modern, family-friendly). Split-screen finale with 'Which corner wins?' and a prompt to comment and message.$seed$, $seed$Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Messaging conversations$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-sreynich', 'tm-pisey', null, 'tm-sales'
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lph-p-20270105$seed$, 'lph', 'lph-2027-01', $seed$2027-01-05$seed$, $seed$Sit Test: Mozart Evo, Milano and Mustang$seed$, $seed$Which Corner Wins?$seed$, $seed$Hero Review$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Reel (25-30s, multi-product review)$seed$, $seed$Mozart Evo Sofa Set
Milano Sofa Set
Mustang Sofa Set$seed$, $seed$https://drive.google.com/file/d/1vVNH2OMFiLHZcs6Ivgh2JYt1Qsfn2cvX/view?usp=drivesdk
https://drive.google.com/file/d/1xx09nTj33URaINxp6pYgA5rgqg8uNf1U/view?usp=drivesdk
https://drive.google.com/file/d/1XFu61fGBR1rrHmXk6ZYyNWnCjX5nJ2d9/view?usp=drivesdk$seed$,
  $seed$Review format that worked for the Nov 26 Bed Review, now across three sofa sets. Presenter sits, presses cushions, shows fabric and stitching on each set, with playful reactions. End with 'Which one would you take home?'$seed$, $seed$Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Messaging conversations$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-sreynich', 'tm-pisey', 'tm-devit', 'tm-sales'
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lph-p-20270106$seed$, 'lph', 'lph-2027-01', $seed$2027-01-06$seed$, $seed$Modern vs Classic: Which Suits Your Home?$seed$, $seed$Which Corner Wins?$seed$, $seed$Tips / Education$seed$,
  $seed$Facebook, Instagram, Telegram$seed$, $seed$Carousel (4 slides, comparison)$seed$, $seed$Modern Sofa Set
Modern Sofa Set
Milano Sofa Set
Mustang Sofa Set$seed$, $seed$https://drive.google.com/file/d/1TfoU610ZJpI6Y3Nyyt729lirUeQLl4Gz/view?usp=drivesdk
https://drive.google.com/file/d/1rdX66Qdzjd4J1yRb73KNEdox_26W-b3c/view?usp=drivesdk
https://drive.google.com/file/d/1xx09nTj33URaINxp6pYgA5rgqg8uNf1U/view?usp=drivesdk
https://drive.google.com/file/d/1XFu61fGBR1rrHmXk6ZYyNWnCjX5nJ2d9/view?usp=drivesdk$seed$,
  $seed$Two corners as slides: modern Malaysian-style sets beside classic sets (Milano, Mustang). Each slide a quick, friendly tip on matching the style to a home. Last slide asks followers to comment.$seed$, $seed$Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', false, $seed$None (organic)$seed$, null,
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', null, null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lph-p-20270107$seed$, 'lph', 'lph-2027-01', $seed$2027-01-07$seed$, $seed$Victory over Genocide Day: A Day of Remembrance$seed$, $seed$Remembrance$seed$, $seed$Brand / Commemoration$seed$,
  $seed$Facebook, Instagram, Telegram$seed$, $seed$Poster (no product)$seed$, $seed$$seed$, $seed$$seed$,
  $seed$Quiet commemorative poster in calm, muted tones with a short message of remembrance and peace. LP Home signature kept small and discreet.$seed$, $seed$Respectful and dignified. No product, no promotion, no boost, no playful tone.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', false, $seed$None (organic)$seed$, null,
  'tm-sreynich', null, 'tm-pisey', null, null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lph-p-20270108$seed$, 'lph', 'lph-2027-01', $seed$2027-01-08$seed$, $seed$Bed Review, Upgraded: Mustang Relax Corner Motor Bed and Maximo TV Armchair$seed$, $seed$Real Reviews, Real Comfort$seed$, $seed$Hero Review$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Reel (25-30s, review)$seed$, $seed$Mustang Relax Corner Motor Bed
Maximo TV Armchair$seed$, $seed$https://drive.google.com/file/d/1OprsoAlzoU0cZBHNl7t1VxaTixGtuF90/view?usp=drivesdk
https://drive.google.com/file/d/1b6ZxqD2ooIdnFNLh1hjM6Peps539XQaW/view?usp=drivesdk$seed$,
  $seed$Follow-up to the Nov 26 Bed Review winner. Presenter shows the Mustang Relax corner motor bed reclining, then flops into the Maximo TV armchair for a funny 'movie night' moment. Comfort-first, light humour.$seed$, $seed$Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Messaging conversations$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-sreynich', 'tm-pisey', null, 'tm-sales'
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lph-p-20270109$seed$, 'lph', 'lph-2027-01', $seed$2027-01-09$seed$, $seed$Four Beds, One Cosy Choice: Malaysia Beds Showcase$seed$, $seed$Real Reviews, Real Comfort$seed$, $seed$Hero Review$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Multi-product Reel (20-25s)$seed$, $seed$Malaysia Beds (showcase of 4 beds)
Maximo TV Armchair$seed$, $seed$https://drive.google.com/file/d/1b6ZxqD2ooIdnFNLh1hjM6Peps539XQaW/view?usp=drivesdk$seed$,
  $seed$Showcase of four Malaysia beds, each with a quick playful 'sleep style' label from the presenter, ending with the Maximo TV armchair as the reading corner. Bright, cosy bedroom styling.$seed$, $seed$Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', false, $seed$None (organic)$seed$, null,
  'tm-sreynich', 'tm-sreynich', 'tm-pisey', 'tm-devit', 'tm-sales'
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lph-p-20270112$seed$, 'lph', 'lph-2027-01', $seed$2027-01-12$seed$, $seed$Sparkle Check: K9 Crystal Chandeliers$seed$, $seed$Real Reviews, Real Comfort$seed$, $seed$Lighting Collection$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Multi-product Reel (20s)$seed$, $seed$K9 Crystal Chandelier
K9 Crystal Chandelier
K9 Crystal Chandelier$seed$, $seed$$seed$,
  $seed$Presenter flicks the switch and three K9 crystal chandeliers light up one after another. Close-ups of crystal sparkle, then a wide shot of a family living room. Lighting boosts were the most efficient LP Home ads.$seed$, $seed$Warm and bright, with a little sparkle and playful light-switch moment.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Messaging conversations$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', null, 'tm-sales'
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lph-p-20270116$seed$, 'lph', 'lph-2027-01', $seed$2027-01-16$seed$, $seed$Family Dinner Table Tour: Mono and Otto$seed$, $seed$Real Reviews, Real Comfort$seed$, $seed$Room-Set Showcase$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Multi-product Reel (20s)$seed$, $seed$Mono Dining Set
Otto Dining Room Set
Mono Console and Mirror$seed$, $seed$https://drive.google.com/file/d/1Ga7nhfo4z_vkupf8aV18d4JiJMIJgxSt/view?usp=drivesdk
https://drive.google.com/file/d/1xClvy0CJhTEyB_t5Am8AACf36WMqt2vC/view?usp=drivesdk
https://drive.google.com/file/d/1C11bSXfkuhOBXyo_C22Lo2YKBu1ZZdS6/view?usp=drivesdk$seed$,
  $seed$Presenter sets two dining rooms for a family meal: Mono dining set and Otto dining room set, with the Mono console and mirror in the entry. Cheerful, homely styling.$seed$, $seed$Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Messaging conversations$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-sreynich', 'tm-pisey', 'tm-devit', 'tm-sales'
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lph-p-20270117$seed$, 'lph', 'lph-2027-01', $seed$2027-01-17$seed$, $seed$Brass vs K9 Crystal: Which Light Wins Your Room?$seed$, $seed$Real Reviews, Real Comfort$seed$, $seed$Playful Comparison$seed$,
  $seed$Facebook, Instagram, Telegram$seed$, $seed$Multi-image carousel (4-5 slides)$seed$, $seed$Brass Chandeliers for Outside Hall
Brass Wall Lamps
K9 Crystal Chandelier
K9 Crystal Chandelier$seed$, $seed$$seed$,
  $seed$Carousel face-off: brass chandeliers and brass wall lamps on one side, K9 crystal chandeliers on the other. Each slide a quick tip, last slide asks followers to vote in the comments.$seed$, $seed$Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', false, $seed$None (organic)$seed$, null,
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', null, null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lph-p-20270121$seed$, 'lph', 'lph-2027-01', $seed$2027-01-21$seed$, $seed$Modern Makeover: Three Contemporary Sofa Sets$seed$, $seed$Pre-CNY Home Refresh$seed$, $seed$Festive / Refresh$seed$,
  $seed$Facebook, Instagram, Telegram$seed$, $seed$Multi-image collection (carousel, 4 slides)$seed$, $seed$Modern Sofa Set
Modern Sofa Set
Premium Fabric Sofa Set$seed$, $seed$https://drive.google.com/file/d/1TfoU610ZJpI6Y3Nyyt729lirUeQLl4Gz/view?usp=drivesdk
https://drive.google.com/file/d/1rdX66Qdzjd4J1yRb73KNEdox_26W-b3c/view?usp=drivesdk
https://drive.google.com/file/d/1zQwQHddDoPBryxk6b5A9OD2kbBItDR6b/view?usp=drivesdk$seed$,
  $seed$Clear multi-set showcase in the style of the Year-End multi-image promo. Slide 1: all three modern sets together with a pre-CNY refresh headline. Slides 2-4: one set per slide in a styled room. Last slide: message us to choose yours.$seed$, $seed$Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Messaging conversations$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-mengheang', 'tm-pisey', null, null
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lph-p-20270123$seed$, 'lph', 'lph-2027-01', $seed$2027-01-23$seed$, $seed$Which Corner Wins? Round 2: Oscar vs Delhi vs Mustang Relax$seed$, $seed$Pre-CNY Home Refresh$seed$, $seed$Playful Comparison$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Reel (20-25s, presenter comparison)$seed$, $seed$Oscar Corner Sofa Set
Delhi Corner Full Set
Mustang Relax Corner Motor Bed$seed$, $seed$https://drive.google.com/file/d/1X9xnHVu3lGQKVRhr_NDPHBXGC04HcwEJ/view?usp=drivesdk
https://drive.google.com/file/d/1qWF6c7rwktlmswwAA9DE1NbbJPTaLCG9/view?usp=drivesdk
https://drive.google.com/file/d/1OprsoAlzoU0cZBHNl7t1VxaTixGtuF90/view?usp=drivesdk$seed$,
  $seed$Second round of the popular corner face-off, this time corner sets and the relax corner motor bed. Presenter keeps score with playful gestures; viewers vote in comments.$seed$, $seed$Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Video views$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-sreynich', 'tm-pisey', null, 'tm-sales'
);
insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  $seed$lph-p-20270131$seed$, 'lph', 'lph-2027-01', $seed$2027-01-31$seed$, $seed$Countdown to Chinese New Year: Hosting-Ready Home Tour$seed$, $seed$Countdown to CNY Hosting$seed$, $seed$Festive / Hosting$seed$,
  $seed$Facebook, Instagram, TikTok, Telegram$seed$, $seed$Multi-product Reel (25-30s, home tour)$seed$, $seed$Gala Sofa Set
Otto Dining Room Set
K9 Crystal Chandelier
Mustang Relax Corner Motor Bed$seed$, $seed$https://drive.google.com/file/d/1mQmSLxo37c0w413s8oxbJ44d5JaHKrkr/view?usp=drivesdk
https://drive.google.com/file/d/1xClvy0CJhTEyB_t5Am8AACf36WMqt2vC/view?usp=drivesdk
https://drive.google.com/file/d/1OprsoAlzoU0cZBHNl7t1VxaTixGtuF90/view?usp=drivesdk$seed$,
  $seed$Full home tour ahead of Chinese New Year (Sat, 6 Feb 2027): Gala sofa set for guests, Otto dining set for reunion dinner, K9 crystal chandelier overhead, Mustang Relax corner motor bed for the afternoon rest. Sales team welcomes viewers in.$seed$, $seed$Warm, joyful pre-CNY finale.$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, 'Planned', true, $seed$Messaging conversations$seed$, 'tm-vakhim',
  'tm-sreynich', 'tm-sreynich', 'tm-pisey', null, 'tm-sales'
);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-01$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$1 Jan$seed$, $seed$$seed$, $seed$Chandelier Gold Basket$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1QIspKVZ8fqbURNeEcwSd5MEdJCnIebt_/view?usp=drive_link$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-02$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$1 Jan$seed$, $seed$$seed$, $seed$Olivier 3 Seater$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/12d5wr0mOpKfyzgyZyW6uOwbhN4cEIuj0/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-03$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$1 Jan$seed$, $seed$$seed$, $seed$Olivier Coffee Table (Marble Top)$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1D_nTSuvNKmkYlhnhxVMdR4zupZM87s5Y/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-04$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$3 Jan$seed$, $seed$$seed$, $seed$Olivier Armchair$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1cvuWerPF0ZOi8w7rykGVbdBBIHbzDLXB/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-05$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$5 Jan$seed$, $seed$$seed$, $seed$Chandelier 20 Lights Murano Crystal/Gold$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1NXQEM-66YGJE_2yMlta4TcsfSbg64H1y/view?usp=drive_link$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-06$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$5 Jan$seed$, $seed$$seed$, $seed$Chandelier 6 Lights Murano Crystal/Gold$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1uTM1bXQQYAF0sJmtif-D5r0K0sjupIDc/view?usp=drive_link$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-07$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$5 Jan$seed$, $seed$$seed$, $seed$Wall Sconce 2 Lights Murano Crystal/Gold$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1GqCUO-V6wrnEVzKLgzSeAAV_wEINy5hB/view?usp=drive_link$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-08$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$9 Jan$seed$, $seed$$seed$, $seed$Venere Console (Top Inlay)$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1ysC7ByGbTaLoMn0SdGDEFsQZ7lwyq_Of/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-09$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$9 Jan$seed$, $seed$$seed$, $seed$Venus Mirror$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1gE4k0bIEI2MU_-nV-VcpIH0RpzB5POLC/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-10$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$9 Jan$seed$, $seed$$seed$, $seed$Flos Console$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/14kumm37iVGDoaPta3PUeoZZJ9hDtHKvM/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-11$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$9 Jan$seed$, $seed$$seed$, $seed$Flos Mirror$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1GdFY6imurIHzlvWgMv_t4w4LpGk91E-t/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-12$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$10 Jan$seed$, $seed$$seed$, $seed$24K Brass and Crystal Chandelier$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/11PdJp8CHtd8aY0PHR8BHhxkJyqu6xGFF/view$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-13$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$10 Jan$seed$, $seed$$seed$, $seed$Tiered Brass and Crystal Chandelier$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1KrRXH6OmC8QMbR_mzS66by3APsFTxRBQ/view$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-14$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$10 Jan$seed$, $seed$$seed$, $seed$Classic Brass and Crystal Chandelier$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1BnbHU5g2i4TTisF9Eu_qqwIxVTkxPghn/view$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-15$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$10 Jan$seed$, $seed$$seed$, $seed$Chandelier Gold Pend 911 (SD)$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1EwUJ2UT0-EkxNiwGoI4QTRGMZ3Ow0tdJ/view$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-16$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$12 Jan$seed$, $seed$$seed$, $seed$Grand Crystal Chandelier$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1jjiDx4R4PKVOHcq3dg1H7RRzGByv9w27/view?usp=drive_link$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-17$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$16 Jan$seed$, $seed$$seed$, $seed$Lady T Half Moon Sofa$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1Xy_QPjKkMsyWLlchHBMAMXOkb3iAqwY_/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-18$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$16 Jan$seed$, $seed$$seed$, $seed$Lady T Armchair$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1STfEYOryHHYGYsIsnyoLEZUDQmxc5IwN/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-19$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$16 Jan$seed$, $seed$$seed$, $seed$Victoria Bench$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1CxWrKP4zQbMlllYI0qdamFgs4XSo8mye/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-20$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$17 Jan$seed$, $seed$$seed$, $seed$Brass and Marble Table Lamp$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1pjrgCUIAnvlcAdUF-l0_fb1LFIsVhMpR/view$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-21$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$17 Jan$seed$, $seed$$seed$, $seed$Brass Decorative Accent$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1sF4lpydJKD1OIvbcAn9PcLQxzSCOMKmp/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-22$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$17 Jan$seed$, $seed$$seed$, $seed$Compact Brass and Crystal Chandelier$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1u7ioTG-L1GgT1Q3aiMs1nRW4ZlxrkpcW/view$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-23$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$19 Jan$seed$, $seed$$seed$, $seed$Amouage Dining Table, Top Inlay with Mother of Pearl$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1YN9qilhgJHNUHD-QhtgyGDiViXOQB_ly/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-24$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$19 Jan$seed$, $seed$$seed$, $seed$Sevres Chair$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/16-EuXQJpypRpRDDkGHI_xn1yQPGQR2Hg/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-25$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$19 Jan$seed$, $seed$$seed$, $seed$Wine Cart Barolo$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1hxAFxtKeYJmmwj2lNFJ41A8NHf1Lx-t9/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-26$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$21 Jan$seed$, $seed$$seed$, $seed$Swan with Ball, Gold$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1i_gnBjaio3_NA1-ERw1X946SvkcMS0Ed/view$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-27$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$21 Jan$seed$, $seed$$seed$, $seed$Pineapple Gold Crystal$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1ZmVmIIrzhhHjwjGPf93y6rFRhfZDgrLq/view$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-28$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$21 Jan$seed$, $seed$$seed$, $seed$Set of Three Oval Crystal Fruit Dishes$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1880lsx3qIQc7ISaUMk9wqZmRFrHdZTHt/view$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-29$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$23 Jan$seed$, $seed$$seed$, $seed$Tabriz Red Carpet$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1_Y4WI9vYOnzMGxaKw3kavr4WkeVe8NOG/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-30$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$23 Jan$seed$, $seed$$seed$, $seed$Imperius Red Cream Carpet$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1MNwh8zXsFFeS-XfQCHAVZ-0CbYQYeO7i/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-31$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$23 Jan$seed$, $seed$$seed$, $seed$Roslinda 3 Seater$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1DzdvcyabSOJWXuVkeaRvWPBzyNNu0Tfl/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-32$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$23 Jan$seed$, $seed$$seed$, $seed$Roslinda Coffee Table (Top Inlay)$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/17JTeu1iKgBtYCSGpLcDB_AwvB0DacKp0/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lpl-j27-33$seed$, 'lpl', 'lpl-2027-01', $seed$$seed$, $seed$31 Jan$seed$, $seed$$seed$, $seed$Elegante 3 Seater$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1Qk_vMVr-_QjJ8zp6TQJQOSA_WtUvblfb/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-01$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$1 Jan$seed$, $seed$$seed$, $seed$Zen Sofa Set$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1tt-JoyxtAXraXgfSxZT5_xhfnGi_NOSd/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-02$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$1 Jan$seed$, $seed$$seed$, $seed$Neo Sofa Set$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1T9_93oXokoK1LbdiztyV5djtBTJrjL-1/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-03$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$1 Jan$seed$, $seed$$seed$, $seed$Gala Sofa Set$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1mQmSLxo37c0w413s8oxbJ44d5JaHKrkr/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-04$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$5 Jan$seed$, $seed$$seed$, $seed$Mozart Evo Sofa Set$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1vVNH2OMFiLHZcs6Ivgh2JYt1Qsfn2cvX/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-05$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$5 Jan$seed$, $seed$$seed$, $seed$Milano Sofa Set$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1xx09nTj33URaINxp6pYgA5rgqg8uNf1U/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-06$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$5 Jan$seed$, $seed$$seed$, $seed$Mustang Sofa Set$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1XFu61fGBR1rrHmXk6ZYyNWnCjX5nJ2d9/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-07$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$6 Jan$seed$, $seed$$seed$, $seed$Modern Sofa Set$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1TfoU610ZJpI6Y3Nyyt729lirUeQLl4Gz/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-08$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$6 Jan$seed$, $seed$$seed$, $seed$Modern Sofa Set$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1rdX66Qdzjd4J1yRb73KNEdox_26W-b3c/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-09$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$8 Jan$seed$, $seed$$seed$, $seed$Mustang Relax Corner Motor Bed$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1OprsoAlzoU0cZBHNl7t1VxaTixGtuF90/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-10$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$8 Jan$seed$, $seed$$seed$, $seed$Maximo TV Armchair$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1b6ZxqD2ooIdnFNLh1hjM6Peps539XQaW/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-11$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$9 Jan$seed$, $seed$$seed$, $seed$Malaysia Beds (showcase of 4 beds)$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-12$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$12 Jan$seed$, $seed$$seed$, $seed$K9 Crystal Chandelier$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-13$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$16 Jan$seed$, $seed$$seed$, $seed$Mono Dining Set$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1Ga7nhfo4z_vkupf8aV18d4JiJMIJgxSt/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-14$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$16 Jan$seed$, $seed$$seed$, $seed$Otto Dining Room Set$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1xClvy0CJhTEyB_t5Am8AACf36WMqt2vC/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-15$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$16 Jan$seed$, $seed$$seed$, $seed$Mono Console and Mirror$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1C11bSXfkuhOBXyo_C22Lo2YKBu1ZZdS6/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-16$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$17 Jan$seed$, $seed$$seed$, $seed$Brass Chandeliers for Outside Hall$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-17$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$17 Jan$seed$, $seed$$seed$, $seed$Brass Wall Lamps$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-18$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$21 Jan$seed$, $seed$$seed$, $seed$Premium Fabric Sofa Set$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1zQwQHddDoPBryxk6b5A9OD2kbBItDR6b/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-19$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$23 Jan$seed$, $seed$$seed$, $seed$Oscar Corner Sofa Set$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1X9xnHVu3lGQKVRhr_NDPHBXGC04HcwEJ/view?usp=drivesdk$seed$, $seed$$seed$);
insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values ($seed$lph-j27-20$seed$, 'lph', 'lph-2027-01', $seed$$seed$, $seed$23 Jan$seed$, $seed$$seed$, $seed$Delhi Corner Full Set$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$$seed$, $seed$https://drive.google.com/file/d/1qWF6c7rwktlmswwAA9DE1NbbJPTaLCG9/view?usp=drivesdk$seed$, $seed$$seed$);
insert into week_themes (id, month_id, label, summary, sort_order) values ($seed$lpl-week-1$seed$, 'lpl-2027-01', $seed$Week 1 · 1–3 Jan$seed$, $seed$New Year, New Light: a grand opening and the Olivier salon.$seed$, 1);
insert into week_themes (id, month_id, label, summary, sort_order) values ($seed$lpl-week-2$seed$, 'lpl-2027-01', $seed$Week 2 · 4–10 Jan$seed$, $seed$Timeless Classics: Murano light, a gold-leaf entrance, and a chandelier collection. Thu, 7 Jan is a remembrance poster only.$seed$, 2);
insert into week_themes (id, month_id, label, summary, sort_order) values ($seed$lpl-week-3$seed$, 'lpl-2027-01', $seed$Week 3 · 11–17 Jan$seed$, $seed$The Art of Detail: crystal close-ups, the Lady T salon, and a brass evening creative test.$seed$, 3);
insert into week_themes (id, month_id, label, summary, sort_order) values ($seed$lpl-week-4$seed$, 'lpl-2027-01', $seed$Week 4 · 18–24 Jan$seed$, $seed$Pre-CNY Home Refresh: dining for hosting, crystal for the table, and a red-and-gold room.$seed$, 4);
insert into week_themes (id, month_id, label, summary, sort_order) values ($seed$lpl-week-5$seed$, 'lpl-2027-01', $seed$Week 5 · 25–31 Jan$seed$, $seed$Prosperity and Hosting: a full room tour six days before Chinese New Year on Sat, 6 Feb 2027.$seed$, 5);
insert into week_themes (id, month_id, label, summary, sort_order) values ($seed$lph-week-1$seed$, 'lph-2027-01', $seed$Week 1 · 1–3 Jan$seed$, $seed$New Year, New Sofa Energy: a greeting and Which Corner Wins?$seed$, 1);
insert into week_themes (id, month_id, label, summary, sort_order) values ($seed$lph-week-2$seed$, 'lph-2027-01', $seed$Week 2 · 4–10 Jan$seed$, $seed$Playful comparisons and real reviews. Thu, 7 Jan is a remembrance poster only.$seed$, 2);
insert into week_themes (id, month_id, label, summary, sort_order) values ($seed$lph-week-3$seed$, 'lph-2027-01', $seed$Week 3 · 11–17 Jan$seed$, $seed$K9 crystal sparkle, a family dinner tour, and brass versus crystal.$seed$, 3);
insert into week_themes (id, month_id, label, summary, sort_order) values ($seed$lph-week-4$seed$, 'lph-2027-01', $seed$Week 4 · 18–24 Jan$seed$, $seed$Pre-CNY refresh: a modern sofa collection and round two of Which Corner Wins?$seed$, 4);
insert into week_themes (id, month_id, label, summary, sort_order) values ($seed$lph-week-5$seed$, 'lph-2027-01', $seed$Week 5 · 25–31 Jan$seed$, $seed$Countdown to Chinese New Year hosting on Sat, 6 Feb 2027.$seed$, 5);
insert into month_notes (id, month_id, body, sort_order) values ($seed$lpl-jan-note-1$seed$, 'lpl-2027-01', $seed$13 posts for Limperial Luxury. Eight are multi-product boost candidates. Sreynich writes every Khmer caption and does not shoot these videos.$seed$, 1);
insert into month_notes (id, month_id, body, sort_order) values ($seed$lpl-jan-note-2$seed$, 'lpl-2027-01', $seed$Thu, 7 Jan Victory over Genocide Day is a respectful poster: no product, no promotion, no boost.$seed$, 2);
insert into month_notes (id, month_id, body, sort_order) values ($seed$lpl-jan-note-3$seed$, 'lpl-2027-01', $seed$Chinese New Year is Sat, 6 Feb 2027. January builds toward hosting. Any offer is framed as a private collection event.$seed$, 3);
insert into month_notes (id, month_id, body, sort_order) values ($seed$lpl-jan-note-4$seed$, 'lpl-2027-01', $seed$Mengheang shoots the eight pro Reels and the stills. Pisey designs five carousels and posters, plus Reel covers. Vakhim boosts the eight multi-product candidates. Devit confirms availability before a shoot. Sopheak is unassigned.$seed$, 4);
insert into month_notes (id, month_id, body, sort_order) values ($seed$lph-jan-note-1$seed$, 'lph-2027-01', $seed$13 posts for LP Home. Eight are multi-product boost candidates. Sreynich leads eight phone Reels and writes every Khmer caption.$seed$, 1);
insert into month_notes (id, month_id, body, sort_order) values ($seed$lph-jan-note-2$seed$, 'lph-2027-01', $seed$Mengheang films one hero Reel, Sparkle Check: K9 Crystal Chandeliers, on Tue, 12 Jan, plus stills for Pisey's pieces.$seed$, 2);
insert into month_notes (id, month_id, body, sort_order) values ($seed$lph-jan-note-3$seed$, 'lph-2027-01', $seed$Thu, 7 Jan Victory over Genocide Day is a respectful poster: no product, no promotion, no boost.$seed$, 3);
insert into month_notes (id, month_id, body, sort_order) values ($seed$lph-jan-note-4$seed$, 'lph-2027-01', $seed$Sales team presents the videos. Vakhim boosts only multi-product Reels and multi-image collections. Lighting and Malaysia bed photos are filled from the shoot. Sopheak is unassigned.$seed$, 4);

delete from catalog_terms ct
where ct.brand_id in ('lpl', 'lph')
  and not exists (
    select 1 from posts p
    where p.brand_id = ct.brand_id
      and (
        (ct.kind = 'format' and p.format = ct.label)
        or (ct.kind = 'pillar' and p.pillar = ct.label)
        or (ct.kind = 'theme' and p.theme = ct.label)
      )
  );

insert into catalog_terms (id, brand_id, kind, label, sort_order)
select
  'ct-' || brand_id || '-j27-' || kind || '-' || lpad(rn::text, 3, '0'),
  brand_id,
  kind,
  label,
  rn
from (
  select brand_id, kind, label, row_number() over (partition by brand_id, kind order by label) as rn
  from (
    select brand_id, 'format' as kind, btrim(format) as label from posts where month_id in ('lpl-2027-01', 'lph-2027-01') and btrim(format) <> ''
    union
    select brand_id, 'pillar', btrim(pillar) from posts where month_id in ('lpl-2027-01', 'lph-2027-01') and btrim(pillar) <> ''
    union
    select brand_id, 'theme', btrim(theme) from posts where month_id in ('lpl-2027-01', 'lph-2027-01') and btrim(theme) <> ''
  ) grouped
) numbered
on conflict (brand_id, kind, label) do nothing;

create table if not exists calendar_seed (
  id integer primary key,
  version integer not null,
  applied_at timestamptz not null default now()
);

insert into calendar_seed (id, version) values (1, 3)
on conflict (id) do update set version = 3, applied_at = now();
