update brands set name = 'Limperial Luxury' where id = 'lpl';

update products set sales_price = '', promo_price = '', promotion = '';

update posts set
  theme = replace(replace(theme, 'L''Imperial', 'Limperial'), 'L’Imperial', 'Limperial'),
  product_name = replace(replace(product_name, 'L''Imperial', 'Limperial'), 'L’Imperial', 'Limperial'),
  design_direction = replace(replace(design_direction, 'L''Imperial', 'Limperial'), 'L’Imperial', 'Limperial'),
  caption_khmer = replace(replace(caption_khmer, 'L''Imperial', 'Limperial'), 'L’Imperial', 'Limperial'),
  caption_english = replace(replace(caption_english, 'L''Imperial', 'Limperial'), 'L’Imperial', 'Limperial'),
  hashtags = replace(replace(hashtags, 'L''Imperial', 'Limperial'), 'L’Imperial', 'Limperial');

update week_themes set
  label = replace(replace(label, 'L''Imperial', 'Limperial'), 'L’Imperial', 'Limperial'),
  summary = replace(replace(summary, 'L''Imperial', 'Limperial'), 'L’Imperial', 'Limperial');

update month_notes set
  body = replace(replace(body, 'L''Imperial', 'Limperial'), 'L’Imperial', 'Limperial');

update month_notes
set body = 'Stock is a snapshot from 16 Dec 2026. Re-check QTY in Limperial V4 before each post goes live.'
where id = 'lpl-note-3';

delete from month_notes where id = 'lpl-note-5';
