import { writeFileSync } from "node:fs";

const M = "tm-mengheang";
const S = "tm-sreynich";
const P = "tm-pisey";
const D = "tm-devit";
const T = "tm-sales";
const V = "tm-vakhim";
const ALL = ["Facebook", "Instagram", "TikTok", "Telegram"];
const NO_TT = ["Facebook", "Instagram", "Telegram"];

function reel(extra) {
  return {
    content: S,
    edit: P,
    talent: extra.talent ?? "",
    product: extra.product ?? "",
    ...extra,
  };
}

const lpl = [
  reel({
    date: "2027-01-01",
    title: "New Year, New Light: A Grand Opening Reel",
    pillar: "Festive",
    theme: "New Year, New Light",
    format: "Reel (20-25s, multi-product)",
    shoot: M,
    platforms: ALL,
    boost: false,
    objective: "None (organic)",
    tone: "Elegant New Year greeting. Celebrate the new year with light, no selling.",
    brief:
      "Open in darkness; the Gold Basket chandelier lights up slowly. Glide down to the Olivier gold-leaf sofa and marble-top coffee table styled for a New Year reception. End on a wide, glowing room with a discreet 'Happy New Year 2027' serif line in gold. Calm instrumental music, no voice-over needed.",
    products: [
      ["Chandelier Gold Basket", "https://drive.google.com/file/d/1QIspKVZ8fqbURNeEcwSd5MEdJCnIebt_/view?usp=drive_link"],
      ["Olivier 3 Seater", "https://drive.google.com/file/d/12d5wr0mOpKfyzgyZyW6uOwbhN4cEIuj0/view?usp=drivesdk"],
      ["Olivier Coffee Table (Marble Top)", "https://drive.google.com/file/d/1D_nTSuvNKmkYlhnhxVMdR4zupZM87s5Y/view?usp=drivesdk"],
    ],
  }),
  reel({
    date: "2027-01-03",
    title: "The Olivier Salon: A Living Room for a Fresh Start",
    pillar: "Room-Set Showcase",
    theme: "New Year, New Light",
    format: "Reel (20s, 3-piece room-set tour)",
    shoot: M,
    product: D,
    platforms: ALL,
    boost: true,
    objective: "Messaging conversations",
    tone: "Refined, architectural, elevated. Slow camera, warm lighting, quiet confidence. No loud sale graphics.",
    brief:
      "Room-set tour of the full Olivier set. Start wide on the salon, then slow detail shots of the gold-leaf carving, the armchair profile and the marble top. Minimal gold text naming the set. Close on an invitation to message for a private viewing.",
    products: [
      ["Olivier 3 Seater", "https://drive.google.com/file/d/12d5wr0mOpKfyzgyZyW6uOwbhN4cEIuj0/view?usp=drivesdk"],
      ["Olivier Armchair", "https://drive.google.com/file/d/1cvuWerPF0ZOi8w7rykGVbdBBIHbzDLXB/view?usp=drivesdk"],
      ["Olivier Coffee Table (Marble Top)", "https://drive.google.com/file/d/1D_nTSuvNKmkYlhnhxVMdR4zupZM87s5Y/view?usp=drivesdk"],
    ],
  }),
  reel({
    date: "2027-01-05",
    title: "Murano Crystal and Gold: Three Lights, One Mood",
    pillar: "Lighting Collection",
    theme: "Timeless Classics",
    format: "Multi-product Reel (20s)",
    shoot: M,
    platforms: ALL,
    boost: true,
    objective: "Video views",
    tone: "Refined, architectural, elevated. Slow camera, warm lighting, quiet confidence. No loud sale graphics.",
    brief:
      "Lighting study in warm tones. Crystal close-ups catching the light, then the 20-light chandelier, the 6-light chandelier and the matching wall sconce revealed in turn. Soft reflections on the gold frame. Elegant instrumental music.",
    products: [
      ["Chandelier 20 Lights Murano Crystal/Gold", "https://drive.google.com/file/d/1NXQEM-66YGJE_2yMlta4TcsfSbg64H1y/view?usp=drive_link"],
      ["Chandelier 6 Lights Murano Crystal/Gold", "https://drive.google.com/file/d/1uTM1bXQQYAF0sJmtif-D5r0K0sjupIDc/view?usp=drive_link"],
      ["Wall Sconce 2 Lights Murano Crystal/Gold", "https://drive.google.com/file/d/1GqCUO-V6wrnEVzKLgzSeAAV_wEINy5hB/view?usp=drive_link"],
    ],
  }),
  reel({
    date: "2027-01-07",
    title: "Victory over Genocide Day: A Day of Remembrance",
    pillar: "Brand / Commemoration",
    theme: "Remembrance",
    format: "Poster (no product)",
    shoot: "",
    edit: P,
    talent: "",
    platforms: NO_TT,
    boost: false,
    objective: "None (organic)",
    tone: "Respectful and dignified. No product, no promotion, no boost.",
    brief:
      "Quiet commemorative poster in muted tones with generous empty space. Short message of remembrance and peace. Limperial Luxury signature kept small and discreet.",
    products: [],
  }),
  reel({
    date: "2027-01-09",
    title: "An Entrance Composed in Gold Leaf",
    pillar: "Styling Inspiration",
    theme: "Timeless Classics",
    format: "Carousel (4 slides, multi-product)",
    shoot: M,
    edit: P,
    product: D,
    talent: "",
    platforms: NO_TT,
    boost: false,
    objective: "None (organic)",
    tone: "Refined, architectural, elevated. Slow camera, warm lighting, quiet confidence. No loud sale graphics.",
    brief:
      "Entryway styling story. Slide 1: Venere console beneath the Venus mirror. Slide 2: Flos console with the Flos mirror. Slides 3-4: detail crops of inlay, gold leaf and mirror frames. Cream and gold palette, serif captions per slide.",
    products: [
      ["Venere Console (Top Inlay)", "https://drive.google.com/file/d/1ysC7ByGbTaLoMn0SdGDEFsQZ7lwyq_Of/view?usp=drivesdk"],
      ["Venus Mirror", "https://drive.google.com/file/d/1gE4k0bIEI2MU_-nV-VcpIH0RpzB5POLC/view?usp=drivesdk"],
      ["Flos Console", "https://drive.google.com/file/d/14kumm37iVGDoaPta3PUeoZZJ9hDtHKvM/view?usp=drivesdk"],
      ["Flos Mirror", "https://drive.google.com/file/d/1GdFY6imurIHzlvWgMv_t4w4LpGk91E-t/view?usp=drivesdk"],
    ],
  }),
  reel({
    date: "2027-01-10",
    title: "A Curated Chandelier Collection",
    pillar: "Lighting Collection",
    theme: "Timeless Classics",
    format: "Multi-product Reel (20-25s)",
    shoot: M,
    product: D,
    platforms: ALL,
    boost: true,
    objective: "Messaging conversations",
    tone: "Elevated collection showcase. If an offer is featured, present it as a private collection event, never as a loud sale.",
    brief:
      "Four chandeliers, one flowing camera move. Each piece lit alone against a dark backdrop, then a split reveal of all four. Crystal and brass details in close-up. End card invites viewers to message for details on the collection.",
    products: [
      ["24K Brass and Crystal Chandelier", "https://drive.google.com/file/d/11PdJp8CHtd8aY0PHR8BHhxkJyqu6xGFF/view"],
      ["Tiered Brass and Crystal Chandelier", "https://drive.google.com/file/d/1KrRXH6OmC8QMbR_mzS66by3APsFTxRBQ/view"],
      ["Classic Brass and Crystal Chandelier", "https://drive.google.com/file/d/1BnbHU5g2i4TTisF9Eu_qqwIxVTkxPghn/view"],
      ["Chandelier Gold Pend 911 (SD)", "https://drive.google.com/file/d/1EwUJ2UT0-EkxNiwGoI4QTRGMZ3Ow0tdJ/view"],
    ],
  }),
  reel({
    date: "2027-01-12",
    title: "The Art of Crystal, Up Close",
    pillar: "Craftsmanship",
    theme: "The Art of Detail",
    format: "Reel (20s, macro detail)",
    shoot: M,
    platforms: ALL,
    boost: false,
    objective: "None (organic)",
    tone: "Refined, architectural, elevated. Slow camera, warm lighting, quiet confidence. No loud sale graphics.",
    brief:
      "Macro Reel: crystal drops, facets and light refractions across three statement chandeliers. Slow motion, soft highlights, almost no text. Craftsmanship is the story.",
    products: [
      ["Chandelier Gold Pend 911 (SD)", "https://drive.google.com/file/d/1EwUJ2UT0-EkxNiwGoI4QTRGMZ3Ow0tdJ/view"],
      ["Chandelier 20 Lights Murano Crystal/Gold", "https://drive.google.com/file/d/1NXQEM-66YGJE_2yMlta4TcsfSbg64H1y/view?usp=drive_link"],
      ["Grand Crystal Chandelier", "https://drive.google.com/file/d/1jjiDx4R4PKVOHcq3dg1H7RRzGByv9w27/view?usp=drive_link"],
    ],
  }),
  reel({
    date: "2027-01-16",
    title: "The Curve of the Lady T Salon",
    pillar: "Styling Inspiration",
    theme: "The Art of Detail",
    format: "Carousel (4 slides, room-set)",
    shoot: M,
    edit: P,
    talent: "",
    platforms: NO_TT,
    boost: false,
    objective: "None (organic)",
    tone: "Refined, architectural, elevated. Slow camera, warm lighting, quiet confidence. No loud sale graphics.",
    brief:
      "Curved silhouettes. Slide 1: full Lady T half moon sofa with armchairs and the Victoria bench. Slides 2-4: curves, fabric texture and bench detail. Soft daylight, cream background.",
    products: [
      ["Lady T Half Moon Sofa", "https://drive.google.com/file/d/1Xy_QPjKkMsyWLlchHBMAMXOkb3iAqwY_/view?usp=drivesdk"],
      ["Lady T Armchair", "https://drive.google.com/file/d/1STfEYOryHHYGYsIsnyoLEZUDQmxc5IwN/view?usp=drivesdk"],
      ["Victoria Bench", "https://drive.google.com/file/d/1CxWrKP4zQbMlllYI0qdamFgs4XSo8mye/view?usp=drivesdk"],
    ],
  }),
  reel({
    date: "2027-01-17",
    title: "Brass Glow: Warm Light for Elegant Evenings (Creative Test)",
    pillar: "Creative Test",
    theme: "The Art of Detail",
    format: "Multi-image post (3-4 images)",
    shoot: M,
    edit: P,
    talent: "",
    platforms: NO_TT,
    boost: true,
    objective: "Messaging conversations",
    tone: "Refined, architectural, elevated. Slow camera, warm lighting, quiet confidence. No loud sale graphics.",
    brief:
      "Fresh creative test: warm evening ambiance. Brass and marble table lamp, brass accent and compact brass and crystal chandelier glowing in a dim room. Compare spend per conversation against the Reel boosts.",
    products: [
      ["Brass and Marble Table Lamp", "https://drive.google.com/file/d/1pjrgCUIAnvlcAdUF-l0_fb1LFIsVhMpR/view"],
      ["Brass Decorative Accent", "https://drive.google.com/file/d/1sF4lpydJKD1OIvbcAn9PcLQxzSCOMKmp/view?usp=drivesdk"],
      ["Compact Brass and Crystal Chandelier", "https://drive.google.com/file/d/1u7ioTG-L1GgT1Q3aiMs1nRW4ZlxrkpcW/view"],
    ],
  }),
  reel({
    date: "2027-01-19",
    title: "Pre-CNY Dining, Set for Hosting",
    pillar: "Festive / Hosting",
    theme: "Pre-CNY Home Refresh",
    format: "Reel (20s, dining room-set tour)",
    shoot: M,
    product: D,
    platforms: ALL,
    boost: true,
    objective: "Messaging conversations",
    tone: "Refined pre-CNY hosting. Prosperity expressed through craftsmanship, not discount language.",
    brief:
      "Dining room-set tour: the mother-of-pearl inlay of the Amouage dining table, Sevres chairs pulled in for guests, the Barolo wine cart arriving beside the table. Warm candlelit tone. End on the full table set for a family reunion.",
    products: [
      ["Amouage Dining Table, Top Inlay with Mother of Pearl", "https://drive.google.com/file/d/1YN9qilhgJHNUHD-QhtgyGDiViXOQB_ly/view?usp=drivesdk"],
      ["Sevres Chair", "https://drive.google.com/file/d/16-EuXQJpypRpRDDkGHI_xn1yQPGQR2Hg/view?usp=drivesdk"],
      ["Wine Cart Barolo", "https://drive.google.com/file/d/1hxAFxtKeYJmmwj2lNFJ41A8NHf1Lx-t9/view?usp=drivesdk"],
    ],
  }),
  reel({
    date: "2027-01-21",
    title: "Crystal Objects for a Prosperous Table",
    pillar: "Festive / Gifting",
    theme: "Pre-CNY Home Refresh",
    format: "Multi-image collection (carousel, 4 slides)",
    shoot: M,
    edit: P,
    talent: "",
    platforms: NO_TT,
    boost: true,
    objective: "Messaging conversations",
    tone: "Elegant gifting and table styling for pre-CNY.",
    brief:
      "Slide 1: all three crystal pieces styled on a dining table with subtle red and gold accents. Slides 2-4: each piece alone with a short elegant line. Soft sparkle, dark or cream backdrop.",
    products: [
      ["Swan with Ball, Gold", "https://drive.google.com/file/d/1i_gnBjaio3_NA1-ERw1X946SvkcMS0Ed/view"],
      ["Pineapple Gold Crystal", "https://drive.google.com/file/d/1ZmVmIIrzhhHjwjGPf93y6rFRhfZDgrLq/view"],
      ["Set of Three Oval Crystal Fruit Dishes", "https://drive.google.com/file/d/1880lsx3qIQc7ISaUMk9wqZmRFrHdZTHt/view"],
    ],
  }),
  reel({
    date: "2027-01-23",
    title: "Red, Gold and a Room Ready for Guests",
    pillar: "Festive / Styling",
    theme: "Pre-CNY Home Refresh",
    format: "Reel (20s, room-set)",
    shoot: M,
    platforms: ALL,
    boost: true,
    objective: "Video views",
    tone: "Tasteful pre-CNY red accents within a luxury palette.",
    brief:
      "Top-down and low-angle shots of the Tabriz red and Imperius red cream carpets, then reveal the Roslinda sofa and inlay coffee table placed on them. Slow, rich textures. Red used as an accent, never overwhelming.",
    products: [
      ["Tabriz Red Carpet", "https://drive.google.com/file/d/1_Y4WI9vYOnzMGxaKw3kavr4WkeVe8NOG/view?usp=drivesdk"],
      ["Imperius Red Cream Carpet", "https://drive.google.com/file/d/1MNwh8zXsFFeS-XfQCHAVZ-0CbYQYeO7i/view?usp=drivesdk"],
      ["Roslinda 3 Seater", "https://drive.google.com/file/d/1DzdvcyabSOJWXuVkeaRvWPBzyNNu0Tfl/view?usp=drivesdk"],
      ["Roslinda Coffee Table (Top Inlay)", "https://drive.google.com/file/d/17JTeu1iKgBtYCSGpLcDB_AwvB0DacKp0/view?usp=drivesdk"],
    ],
  }),
  reel({
    date: "2027-01-31",
    title: "Six Days to Chinese New Year: The Hosting Room",
    pillar: "Festive / Hosting",
    theme: "Prosperity and Hosting",
    format: "Reel (25-30s, full room-set tour)",
    shoot: M,
    product: D,
    platforms: ALL,
    boost: true,
    objective: "Messaging conversations",
    tone: "Grand, composed pre-CNY finale. Prosperity and hospitality.",
    brief:
      "Full hosting room tour: grand crystal chandelier overhead, Amouage dining table with Sevres chairs, Tabriz red carpet, Elegante sofa in the adjoining lounge. One continuous, graceful camera path. End with a refined Chinese New Year greeting.",
    products: [
      ["Grand Crystal Chandelier", "https://drive.google.com/file/d/1jjiDx4R4PKVOHcq3dg1H7RRzGByv9w27/view?usp=drive_link"],
      ["Amouage Dining Table, Top Inlay with Mother of Pearl", "https://drive.google.com/file/d/1YN9qilhgJHNUHD-QhtgyGDiViXOQB_ly/view?usp=drivesdk"],
      ["Sevres Chair", "https://drive.google.com/file/d/16-EuXQJpypRpRDDkGHI_xn1yQPGQR2Hg/view?usp=drivesdk"],
      ["Tabriz Red Carpet", "https://drive.google.com/file/d/1_Y4WI9vYOnzMGxaKw3kavr4WkeVe8NOG/view?usp=drivesdk"],
      ["Elegante 3 Seater", "https://drive.google.com/file/d/1Qk_vMVr-_QjJ8zp6TQJQOSA_WtUvblfb/view?usp=drivesdk"],
    ],
  }),
];

const lph = [
  reel({
    date: "2027-01-01",
    title: "Happy New Year 2027: New Year, New Sofa Energy",
    pillar: "Festive",
    theme: "New Year, New Sofa Energy",
    format: "Reel (15-20s, multi-product)",
    shoot: S,
    talent: T,
    platforms: ALL,
    boost: false,
    objective: "None (organic)",
    tone: "Warm New Year greeting with a cheerful, playful beat.",
    brief:
      "Sales team presenter jumps onto the Zen sofa, then quick happy cuts to the Neo and Gala sets dressed with New Year cushions. Upbeat music, big smiles, friendly New Year wish to followers.",
    products: [
      ["Zen Sofa Set", "https://drive.google.com/file/d/1tt-JoyxtAXraXgfSxZT5_xhfnGi_NOSd/view?usp=drivesdk"],
      ["Neo Sofa Set", "https://drive.google.com/file/d/1T9_93oXokoK1LbdiztyV5djtBTJrjL-1/view?usp=drivesdk"],
      ["Gala Sofa Set", "https://drive.google.com/file/d/1mQmSLxo37c0w413s8oxbJ44d5JaHKrkr/view?usp=drivesdk"],
    ],
  }),
  reel({
    date: "2027-01-03",
    title: "Which Corner Wins? Zen vs Neo vs Gala",
    pillar: "Playful Comparison",
    theme: "New Year, New Sofa Energy",
    format: "Reel (20-25s, presenter comparison)",
    shoot: S,
    talent: T,
    platforms: ALL,
    boost: true,
    objective: "Messaging conversations",
    tone: "Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.",
    brief:
      "Presenter walks between three sofa sets, giving each a fun one-line personality (cosy, modern, family-friendly). Split-screen finale with 'Which corner wins?' and a prompt to comment and message.",
    products: [
      ["Zen Sofa Set", "https://drive.google.com/file/d/1tt-JoyxtAXraXgfSxZT5_xhfnGi_NOSd/view?usp=drivesdk"],
      ["Neo Sofa Set", "https://drive.google.com/file/d/1T9_93oXokoK1LbdiztyV5djtBTJrjL-1/view?usp=drivesdk"],
      ["Gala Sofa Set", "https://drive.google.com/file/d/1mQmSLxo37c0w413s8oxbJ44d5JaHKrkr/view?usp=drivesdk"],
    ],
  }),
  reel({
    date: "2027-01-05",
    title: "Sit Test: Mozart Evo, Milano and Mustang",
    pillar: "Hero Review",
    theme: "Which Corner Wins?",
    format: "Reel (25-30s, multi-product review)",
    shoot: S,
    talent: T,
    product: D,
    platforms: ALL,
    boost: true,
    objective: "Messaging conversations",
    tone: "Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.",
    brief:
      "Review format that worked for the Nov 26 Bed Review, now across three sofa sets. Presenter sits, presses cushions, shows fabric and stitching on each set, with playful reactions. End with 'Which one would you take home?'",
    products: [
      ["Mozart Evo Sofa Set", "https://drive.google.com/file/d/1vVNH2OMFiLHZcs6Ivgh2JYt1Qsfn2cvX/view?usp=drivesdk"],
      ["Milano Sofa Set", "https://drive.google.com/file/d/1xx09nTj33URaINxp6pYgA5rgqg8uNf1U/view?usp=drivesdk"],
      ["Mustang Sofa Set", "https://drive.google.com/file/d/1XFu61fGBR1rrHmXk6ZYyNWnCjX5nJ2d9/view?usp=drivesdk"],
    ],
  }),
  reel({
    date: "2027-01-06",
    title: "Modern vs Classic: Which Suits Your Home?",
    pillar: "Tips / Education",
    theme: "Which Corner Wins?",
    format: "Carousel (4 slides, comparison)",
    shoot: M,
    edit: P,
    talent: "",
    platforms: NO_TT,
    boost: false,
    objective: "None (organic)",
    tone: "Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.",
    brief:
      "Two corners as slides: modern Malaysian-style sets beside classic sets (Milano, Mustang). Each slide a quick, friendly tip on matching the style to a home. Last slide asks followers to comment.",
    products: [
      ["Modern Sofa Set", "https://drive.google.com/file/d/1TfoU610ZJpI6Y3Nyyt729lirUeQLl4Gz/view?usp=drivesdk"],
      ["Modern Sofa Set", "https://drive.google.com/file/d/1rdX66Qdzjd4J1yRb73KNEdox_26W-b3c/view?usp=drivesdk"],
      ["Milano Sofa Set", "https://drive.google.com/file/d/1xx09nTj33URaINxp6pYgA5rgqg8uNf1U/view?usp=drivesdk"],
      ["Mustang Sofa Set", "https://drive.google.com/file/d/1XFu61fGBR1rrHmXk6ZYyNWnCjX5nJ2d9/view?usp=drivesdk"],
    ],
  }),
  reel({
    date: "2027-01-07",
    title: "Victory over Genocide Day: A Day of Remembrance",
    pillar: "Brand / Commemoration",
    theme: "Remembrance",
    format: "Poster (no product)",
    shoot: "",
    edit: P,
    talent: "",
    platforms: NO_TT,
    boost: false,
    objective: "None (organic)",
    tone: "Respectful and dignified. No product, no promotion, no boost, no playful tone.",
    brief:
      "Quiet commemorative poster in calm, muted tones with a short message of remembrance and peace. LP Home signature kept small and discreet.",
    products: [],
  }),
  reel({
    date: "2027-01-08",
    title: "Bed Review, Upgraded: Mustang Relax Corner Motor Bed and Maximo TV Armchair",
    pillar: "Hero Review",
    theme: "Real Reviews, Real Comfort",
    format: "Reel (25-30s, review)",
    shoot: S,
    talent: T,
    platforms: ALL,
    boost: true,
    objective: "Messaging conversations",
    tone: "Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.",
    brief:
      "Follow-up to the Nov 26 Bed Review winner. Presenter shows the Mustang Relax corner motor bed reclining, then flops into the Maximo TV armchair for a funny 'movie night' moment. Comfort-first, light humour.",
    products: [
      ["Mustang Relax Corner Motor Bed", "https://drive.google.com/file/d/1OprsoAlzoU0cZBHNl7t1VxaTixGtuF90/view?usp=drivesdk"],
      ["Maximo TV Armchair", "https://drive.google.com/file/d/1b6ZxqD2ooIdnFNLh1hjM6Peps539XQaW/view?usp=drivesdk"],
    ],
  }),
  reel({
    date: "2027-01-09",
    title: "Four Beds, One Cosy Choice: Malaysia Beds Showcase",
    pillar: "Hero Review",
    theme: "Real Reviews, Real Comfort",
    format: "Multi-product Reel (20-25s)",
    shoot: S,
    talent: T,
    product: D,
    platforms: ALL,
    boost: false,
    objective: "None (organic)",
    tone: "Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.",
    brief:
      "Showcase of four Malaysia beds, each with a quick playful 'sleep style' label from the presenter, ending with the Maximo TV armchair as the reading corner. Bright, cosy bedroom styling.",
    products: [
      ["Malaysia Beds (showcase of 4 beds)", ""],
      ["Maximo TV Armchair", "https://drive.google.com/file/d/1b6ZxqD2ooIdnFNLh1hjM6Peps539XQaW/view?usp=drivesdk"],
    ],
  }),
  reel({
    date: "2027-01-12",
    title: "Sparkle Check: K9 Crystal Chandeliers",
    pillar: "Lighting Collection",
    theme: "Real Reviews, Real Comfort",
    format: "Multi-product Reel (20s)",
    shoot: M,
    talent: T,
    platforms: ALL,
    boost: true,
    objective: "Messaging conversations",
    tone: "Warm and bright, with a little sparkle and playful light-switch moment.",
    brief:
      "Presenter flicks the switch and three K9 crystal chandeliers light up one after another. Close-ups of crystal sparkle, then a wide shot of a family living room. Lighting boosts were the most efficient LP Home ads.",
    products: [
      ["K9 Crystal Chandelier", ""],
      ["K9 Crystal Chandelier", ""],
      ["K9 Crystal Chandelier", ""],
    ],
  }),
  reel({
    date: "2027-01-16",
    title: "Family Dinner Table Tour: Mono and Otto",
    pillar: "Room-Set Showcase",
    theme: "Real Reviews, Real Comfort",
    format: "Multi-product Reel (20s)",
    shoot: S,
    talent: T,
    product: D,
    platforms: ALL,
    boost: true,
    objective: "Messaging conversations",
    tone: "Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.",
    brief:
      "Presenter sets two dining rooms for a family meal: Mono dining set and Otto dining room set, with the Mono console and mirror in the entry. Cheerful, homely styling.",
    products: [
      ["Mono Dining Set", "https://drive.google.com/file/d/1Ga7nhfo4z_vkupf8aV18d4JiJMIJgxSt/view?usp=drivesdk"],
      ["Otto Dining Room Set", "https://drive.google.com/file/d/1xClvy0CJhTEyB_t5Am8AACf36WMqt2vC/view?usp=drivesdk"],
      ["Mono Console and Mirror", "https://drive.google.com/file/d/1C11bSXfkuhOBXyo_C22Lo2YKBu1ZZdS6/view?usp=drivesdk"],
    ],
  }),
  reel({
    date: "2027-01-17",
    title: "Brass vs K9 Crystal: Which Light Wins Your Room?",
    pillar: "Playful Comparison",
    theme: "Real Reviews, Real Comfort",
    format: "Multi-image carousel (4-5 slides)",
    shoot: M,
    edit: P,
    talent: "",
    platforms: NO_TT,
    boost: false,
    objective: "None (organic)",
    tone: "Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.",
    brief:
      "Carousel face-off: brass chandeliers and brass wall lamps on one side, K9 crystal chandeliers on the other. Each slide a quick tip, last slide asks followers to vote in the comments.",
    products: [
      ["Brass Chandeliers for Outside Hall", ""],
      ["Brass Wall Lamps", ""],
      ["K9 Crystal Chandelier", ""],
      ["K9 Crystal Chandelier", ""],
    ],
  }),
  reel({
    date: "2027-01-21",
    title: "Modern Makeover: Three Contemporary Sofa Sets",
    pillar: "Festive / Refresh",
    theme: "Pre-CNY Home Refresh",
    format: "Multi-image collection (carousel, 4 slides)",
    shoot: M,
    edit: P,
    talent: "",
    platforms: NO_TT,
    boost: true,
    objective: "Messaging conversations",
    tone: "Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.",
    brief:
      "Clear multi-set showcase in the style of the Year-End multi-image promo. Slide 1: all three modern sets together with a pre-CNY refresh headline. Slides 2-4: one set per slide in a styled room. Last slide: message us to choose yours.",
    products: [
      ["Modern Sofa Set", "https://drive.google.com/file/d/1TfoU610ZJpI6Y3Nyyt729lirUeQLl4Gz/view?usp=drivesdk"],
      ["Modern Sofa Set", "https://drive.google.com/file/d/1rdX66Qdzjd4J1yRb73KNEdox_26W-b3c/view?usp=drivesdk"],
      ["Premium Fabric Sofa Set", "https://drive.google.com/file/d/1zQwQHddDoPBryxk6b5A9OD2kbBItDR6b/view?usp=drivesdk"],
    ],
  }),
  reel({
    date: "2027-01-23",
    title: "Which Corner Wins? Round 2: Oscar vs Delhi vs Mustang Relax",
    pillar: "Playful Comparison",
    theme: "Pre-CNY Home Refresh",
    format: "Reel (20-25s, presenter comparison)",
    shoot: S,
    talent: T,
    platforms: ALL,
    boost: true,
    objective: "Video views",
    tone: "Warm, friendly and a bit playful. Everyday Cambodian home moments, light humour, Sales team presenter energy.",
    brief:
      "Second round of the popular corner face-off, this time corner sets and the relax corner motor bed. Presenter keeps score with playful gestures; viewers vote in comments.",
    products: [
      ["Oscar Corner Sofa Set", "https://drive.google.com/file/d/1X9xnHVu3lGQKVRhr_NDPHBXGC04HcwEJ/view?usp=drivesdk"],
      ["Delhi Corner Full Set", "https://drive.google.com/file/d/1qWF6c7rwktlmswwAA9DE1NbbJPTaLCG9/view?usp=drivesdk"],
      ["Mustang Relax Corner Motor Bed", "https://drive.google.com/file/d/1OprsoAlzoU0cZBHNl7t1VxaTixGtuF90/view?usp=drivesdk"],
    ],
  }),
  reel({
    date: "2027-01-31",
    title: "Countdown to Chinese New Year: Hosting-Ready Home Tour",
    pillar: "Festive / Hosting",
    theme: "Countdown to CNY Hosting",
    format: "Multi-product Reel (25-30s, home tour)",
    shoot: S,
    talent: T,
    platforms: ALL,
    boost: true,
    objective: "Messaging conversations",
    tone: "Warm, joyful pre-CNY finale.",
    brief:
      "Full home tour ahead of Chinese New Year (Sat, 6 Feb 2027): Gala sofa set for guests, Otto dining set for reunion dinner, K9 crystal chandelier overhead, Mustang Relax corner motor bed for the afternoon rest. Sales team welcomes viewers in.",
    products: [
      ["Gala Sofa Set", "https://drive.google.com/file/d/1mQmSLxo37c0w413s8oxbJ44d5JaHKrkr/view?usp=drivesdk"],
      ["Otto Dining Room Set", "https://drive.google.com/file/d/1xClvy0CJhTEyB_t5Am8AACf36WMqt2vC/view?usp=drivesdk"],
      ["K9 Crystal Chandelier", ""],
      ["Mustang Relax Corner Motor Bed", "https://drive.google.com/file/d/1OprsoAlzoU0cZBHNl7t1VxaTixGtuF90/view?usp=drivesdk"],
    ],
  }),
];

function isVideo(format) {
  const value = format.toLowerCase();
  return value.includes("reel") || value.includes("tiktok") || value.includes("video");
}

function check(brand, posts, expect) {
  const videos = posts.filter((post) => isVideo(post.format));
  const mengheang = videos.filter((post) => post.shoot === M);
  const sreynich = videos.filter((post) => post.shoot === S);
  const pisey = posts.filter((post) => !isVideo(post.format) && post.edit === P);
  const boosts = posts.filter((post) => post.boost);
  const multiBoosts = boosts.filter((post) => post.products.length >= 2);
  const sopheak = posts.filter((post) => [post.shoot, post.edit, post.content, post.product, post.talent].includes("tm-sopheak"));
  const problems = [];
  if (posts.length !== 13) problems.push(`${brand} posts ${posts.length}`);
  if (mengheang.length !== expect.mengheang) problems.push(`${brand} Mengheang reels ${mengheang.length}`);
  if (sreynich.length !== expect.sreynich) problems.push(`${brand} Sreynich reels ${sreynich.length}`);
  if (pisey.length !== expect.pisey) problems.push(`${brand} Pisey pieces ${pisey.length}`);
  if (multiBoosts.length !== 8 || boosts.length !== 8) problems.push(`${brand} boosts ${boosts.length}/${multiBoosts.length}`);
  if (sopheak.length) problems.push(`${brand} Sopheak assigned`);
  if (posts.some((post) => post.content !== S)) problems.push(`${brand} caption owner`);
  if (posts.some((post) => post.boost && !post.objective)) problems.push(`${brand} missing objective`);
  if (brand === "lpl" && posts.filter((post) => post.boost && post.objective === "Video views").length !== 2) {
    problems.push("lpl video-view boosts");
  }
  if (brand === "lph" && !posts.some((post) => post.date === "2027-01-12" && post.shoot === M && post.title.includes("K9"))) {
    problems.push("lph K9 hero missing");
  }
  const dates = new Set(posts.map((post) => post.date));
  if (dates.size !== posts.length) problems.push(`${brand} duplicate dates`);
  if (problems.length) throw new Error(problems.join("; "));
}

check("lpl", lpl, { mengheang: 8, sreynich: 0, pisey: 5 });
check("lph", lph, { mengheang: 1, sreynich: 8, pisey: 4 });

function q(value) {
  const text = value == null ? "" : String(value);
  if (text.includes("$seed$")) throw new Error("dollar delimiter in content");
  return `$seed$${text}$seed$`;
}

function sqlId(member) {
  return member ? `'${member}'` : "null";
}

function postSql(brand, post) {
  const id = `${brand}-p-${post.date.replace(/-/g, "")}`;
  const names = post.products.map((item) => item[0]).join("\n");
  const images = post.products.map((item) => item[1]).filter(Boolean).join("\n");
  const boostMember = post.boost ? V : "";
  return `insert into posts (
  id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
  design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective, boost_member_id,
  content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
) values (
  ${q(id)}, '${brand}', '${brand}-2027-01', ${q(post.date)}, ${q(post.title)}, ${q(post.theme)}, ${q(post.pillar)},
  ${q(post.platforms.join(", "))}, ${q(post.format)}, ${q(names)}, ${q(images)},
  ${q(post.brief)}, ${q(post.tone)}, ${q("")}, ${q("")}, ${q("")}, 'Planned', ${post.boost ? "true" : "false"}, ${q(post.objective)}, ${sqlId(boostMember)},
  ${sqlId(post.content)}, ${sqlId(post.shoot)}, ${sqlId(post.edit)}, ${sqlId(post.product)}, ${sqlId(post.talent)}
);`;
}

function productSql(brand, posts) {
  const seen = new Set();
  const lines = [];
  let n = 1;
  for (const post of posts) {
    const used = `${Number(post.date.slice(8))} Jan`;
    for (const [name, image] of post.products) {
      const key = `${name}\n${image}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const id = `${brand}-j27-${String(n).padStart(2, "0")}`;
      n += 1;
      lines.push(
        `insert into products (id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes) values (${q(id)}, '${brand}', '${brand}-2027-01', ${q("")}, ${q(used)}, ${q("")}, ${q(name)}, ${q("")}, ${q("")}, ${q("")}, ${q("")}, ${q("")}, ${q("")}, ${q("")}, ${q("")}, ${q("")}, ${q(image)}, ${q("")});`,
      );
    }
  }
  return lines.join("\n");
}

const lplWeeks = [
  ["Week 1 · 1–3 Jan", "New Year, New Light: a grand opening and the Olivier salon."],
  ["Week 2 · 4–10 Jan", "Timeless Classics: Murano light, a gold-leaf entrance, and a chandelier collection. Thu, 7 Jan is a remembrance poster only."],
  ["Week 3 · 11–17 Jan", "The Art of Detail: crystal close-ups, the Lady T salon, and a brass evening creative test."],
  ["Week 4 · 18–24 Jan", "Pre-CNY Home Refresh: dining for hosting, crystal for the table, and a red-and-gold room."],
  ["Week 5 · 25–31 Jan", "Prosperity and Hosting: a full room tour six days before Chinese New Year on Sat, 6 Feb 2027."],
];
const lphWeeks = [
  ["Week 1 · 1–3 Jan", "New Year, New Sofa Energy: a greeting and Which Corner Wins?"],
  ["Week 2 · 4–10 Jan", "Playful comparisons and real reviews. Thu, 7 Jan is a remembrance poster only."],
  ["Week 3 · 11–17 Jan", "K9 crystal sparkle, a family dinner tour, and brass versus crystal."],
  ["Week 4 · 18–24 Jan", "Pre-CNY refresh: a modern sofa collection and round two of Which Corner Wins?"],
  ["Week 5 · 25–31 Jan", "Countdown to Chinese New Year hosting on Sat, 6 Feb 2027."],
];
const lplNotes = [
  "13 posts for Limperial Luxury. Eight are multi-product boost candidates. Sreynich writes every Khmer caption and does not shoot these videos.",
  "Thu, 7 Jan Victory over Genocide Day is a respectful poster: no product, no promotion, no boost.",
  "Chinese New Year is Sat, 6 Feb 2027. January builds toward hosting. Any offer is framed as a private collection event.",
  "Mengheang shoots the eight pro Reels and the stills. Pisey designs five carousels and posters, plus Reel covers. Vakhim boosts the eight multi-product candidates. Devit confirms availability before a shoot. Sopheak is unassigned.",
];
const lphNotes = [
  "13 posts for LP Home. Eight are multi-product boost candidates. Sreynich leads eight phone Reels and writes every Khmer caption.",
  "Mengheang films one hero Reel, Sparkle Check: K9 Crystal Chandeliers, on Tue, 12 Jan, plus stills for Pisey's pieces.",
  "Thu, 7 Jan Victory over Genocide Day is a respectful poster: no product, no promotion, no boost.",
  "Sales team presents the videos. Vakhim boosts only multi-product Reels and multi-image collections. Lighting and Malaysia bed photos are filled from the shoot. Sopheak is unassigned.",
];

function themes(brand, rows) {
  return rows
    .map(
      (row, index) =>
        `insert into week_themes (id, month_id, label, summary, sort_order) values (${q(`${brand}-week-${index + 1}`)}, '${brand}-2027-01', ${q(row[0])}, ${q(row[1])}, ${index + 1});`,
    )
    .join("\n");
}
function notes(brand, rows) {
  return rows
    .map(
      (body, index) =>
        `insert into month_notes (id, month_id, body, sort_order) values (${q(`${brand}-jan-note-${index + 1}`)}, '${brand}-2027-01', ${q(body)}, ${index + 1});`,
    )
    .join("\n");
}

const forbidden = /costing|margin|sales price|promo price|product code|stock qty|days in stock|showroom location|youtube/i;
const blob = JSON.stringify({ lpl, lph, lplNotes, lphNotes, lplWeeks, lphWeeks });
if (forbidden.test(blob)) throw new Error("forbidden display language in seed");
if (/\bLimperial\b(?! Luxury)/.test(blob)) throw new Error("short Limperial name in seed");

const sql = `-- Calendar seed version 3.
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

${lpl.map((post) => postSql("lpl", post)).join("\n")}
${lph.map((post) => postSql("lph", post)).join("\n")}
${productSql("lpl", lpl)}
${productSql("lph", lph)}
${themes("lpl", lplWeeks)}
${themes("lph", lphWeeks)}
${notes("lpl", lplNotes)}
${notes("lph", lphNotes)}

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
`;

writeFileSync("migrations/009_january_2027_rebuild.sql", sql);
console.log("wrote migration", sql.length);
