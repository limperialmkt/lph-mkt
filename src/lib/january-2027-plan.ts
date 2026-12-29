export type JanuaryProduct = { name: string; imageUrl: string; catalogName?: string };

export type JanuaryPost = {
  date: string;
  title: string;
  pillar: string;
  theme: string;
  format: string;
  products: JanuaryProduct[];
  boost: boolean;
  boostObjective: string;
  platforms: string[];
  toneNote: string;
  creativeBrief: string;
  shoot: "mengheang" | "sreynich" | null;
  presenter: boolean;
  devit: boolean;
  cover: "pisey" | "native" | "none";
  status: "Draft for review" | "Planned";
};

const REEL = ["Facebook", "Instagram", "TikTok", "Telegram"];
const STILL = ["Facebook", "Instagram", "Telegram"];

const LPL_BATCH =
  "Photo batch for Limperial Luxury: shoot the entrance, Lady T, crystal objects and Roslinda stills in one showroom session, then hand the selects to Pisey.";
const LPH_BATCH =
  "Photo batch for LP Home: shoot the cosy corners, the modern sets and the bundle stills in one showroom session, then hand the selects to Pisey.";

export const JANUARY_ANALYSIS = {
  boostRule: "Most boost candidates feature multiple products (2-5) in one video or post.",
  limperialLuxury: {
    headline:
      "Reach and engagement grew strongly, driven by Reels and ads; standalone Stories and the IG carousel barely reached anyone.",
    keyNumbers: {
      views: "60,042 (+83.8%): 27,839 organic (+96.2%), 32,203 from ads (+74.3%)",
      viewers: "11,621 (-26.7%)",
      interactions: "814 (+287.6%)",
      conversationsStarted: "51 (+16.4%)",
      netFollows: "+29 (+625%)",
      facebookVisits: "4.1K (+131.3%)",
      threeSecondViews: "8.8K (+278.2%)",
    },
    whatsWorking: [
      "Reels: the Nov 30 Classic Italian wood craftsmanship Reel reached 8,754 views organically, and the Dec 10 Year-End chandelier Reel reached 8,000 views (7,658 from ads) with 32 interactions.",
      "Clear promo showcases: the active Dec 16 Year-End 50% multi-media boost spent $11.75 for 5 messaging conversations ($2.35 per result), 1,868 views.",
      "Organic momentum: organic views +96.2%, interactions +287.6%, net follows +625%, so brand content is resonating.",
      "Historical boosts confirm video and engagement objectives scale cheaply (Aug 5 boosted Reel: 50,625 views, 9,015 ThruPlays for $21.14).",
    ],
    whatsNotWorking: [
      "Standalone Stories: only 3-77 views each (for example Dec 18 IG Story 3 views, Dec 12 FB Story 77 views).",
      "Instagram carousel on Dec 16: 39 views, reach 14, 2 interactions.",
      "Viewers fell 26.7% even while views rose, so repeated viewers are seeing more content; fresh multi-product creative is needed to widen reach.",
      "Single static images and Telegram-only single-product drops from the old plan do not match the formats that drove reach.",
    ],
    januaryStrategy: [
      "Make Reels the core format (room-set tours, lighting collections, craftsmanship details), supported by multi-image carousels; no standalone Stories as planned posts.",
      "Replace single-product statics with 3-5 product room sets and collections.",
      "Keep the tone refined and architectural: quiet craftsmanship, warm lighting, statement pieces, elevated pre-CNY hosting ahead of Chinese New Year on Sat, 6 Feb 2027.",
      "Thu, 7 Jan 2027 Victory over Genocide Day: respectful commemorative poster only, no product, no promotion, no boost.",
      "Offers, if any, are framed as private collection events rather than loud sales.",
    ],
    boostPlan:
      "Boost multi-product Reels and multi-image collections only, mostly optimised for messaging conversations (benchmark $2.35 per conversation), with two video-view boosts to widen reach. Review spend per conversation after 3-4 days and move budget to the best multi-product creative.",
  },
  lpHome: {
    headline:
      "Reels and multi-photo posts carry LP Home views. The boosted Year-End multi-photo sofa post was the strongest recent result.",
    keyNumbers: {},
    whatsWorking: [],
    whatsNotWorking: [],
    januaryStrategy: [
      "Fri 1 Jan is a New Year event poster only. No posts on 2-3 Jan.",
      "New Year Sale, 1-15 Jan 2027: selected Turkey and Malaysia sofa sets, headline up to 50%. Launch on Mon 4 Jan and last call on Thu 14 Jan.",
      "Chinese New Year, 16 Jan-5 Feb 2027: Gloria, Luna and Twin dining tables from the Pchum Ben promotion. Launch on Sat 16 Jan. Gloria and Luna dining tables are 30% per the catalog. Twin is included, with its discount still to be confirmed. Do not state a campaign-wide percentage.",
      "Lead with multi-product Reels and poster albums. Keep LP Home warm, everyday and a bit playful.",
      "Thu 7 Jan is the remembrance poster only, at 10:00 AM.",
    ],
    boostPlan: "Boost only multi-product Reels and multi-image albums featuring 2 or more LP Home products. 8 boosts. Vakhim handles boosting.",
  },
};

export const JANUARY_POSTS: Record<"lpl" | "lph", JanuaryPost[]> = {
  "lpl": [
    {
      "date": "Fri, 1 Jan 2027",
      "title": "New Year, New Light: A Grand Opening Reel",
      "pillar": "Festive",
      "theme": "New Year, New Light",
      "format": "Reel (20-25s, multi-product)",
      "products": [
        {
          "name": "Chandelier Gold Basket",
          "imageUrl": "https://drive.google.com/file/d/1QIspKVZ8fqbURNeEcwSd5MEdJCnIebt_/view"
        },
        {
          "name": "Olivier 3 Seater",
          "imageUrl": "https://drive.google.com/file/d/12d5wr0mOpKfyzgyZyW6uOwbhN4cEIuj0/view"
        },
        {
          "name": "Olivier Coffee Table (Marble Top)",
          "imageUrl": "https://drive.google.com/file/d/1D_nTSuvNKmkYlhnhxVMdR4zupZM87s5Y/view"
        }
      ],
      "boost": false,
      "boostObjective": "None (organic)",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Elevated luxury. Quiet craftsmanship, warm light, no loud sale.",
      "creativeBrief": "Open in darkness; the Gold Basket chandelier lights up slowly. Glide down to the Olivier sofa and marble-top coffee table styled for a New Year reception. End on a wide, glowing room with a discreet \"Happy New Year 2027\" serif line in gold. Calm instrumental music. LPL artwork rules: Cinzel (EN) + Kantumruy Pro (KH), logo off by default, phone-only footer (016 610 222 | 061 610 222). Export sizes: 9:16 (Reels & Reel cover). Reel cover: Custom Reel cover (Pisey). Recommended post time: 5:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": "mengheang",
      "presenter": false,
      "devit": false,
      "cover": "pisey",
      "status": "Draft for review"
    },
    {
      "date": "Sat, 2 Jan 2027",
      "title": "The Olivier Salon: A Living Room for a Fresh Start",
      "pillar": "Room-Set Showcase",
      "theme": "New Year, New Light",
      "format": "Reel (20s, 3-piece room-set tour)",
      "products": [
        {
          "name": "Olivier 3 Seater",
          "imageUrl": "https://drive.google.com/file/d/12d5wr0mOpKfyzgyZyW6uOwbhN4cEIuj0/view"
        },
        {
          "name": "Olivier Armchair",
          "imageUrl": "https://drive.google.com/file/d/1cvuWerPF0ZOi8w7rykGVbdBBIHbzDLXB/view"
        },
        {
          "name": "Olivier Coffee Table (Marble Top)",
          "imageUrl": "https://drive.google.com/file/d/1D_nTSuvNKmkYlhnhxVMdR4zupZM87s5Y/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Elevated luxury. Quiet craftsmanship, warm light, no loud sale.",
      "creativeBrief": "Room-set tour of the full Olivier set: gold-leaf carving, armchair profile, marble top. Minimal gold text naming the set. Close on an invitation to message for a private viewing. LPL artwork rules: Cinzel (EN) + Kantumruy Pro (KH), logo off by default, phone-only footer (016 610 222 | 061 610 222). Export sizes: 9:16 (Reels & Reel cover). Reel cover: Custom Reel cover (Pisey). Recommended post time: 5:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": "mengheang",
      "presenter": false,
      "devit": true,
      "cover": "pisey",
      "status": "Draft for review"
    },
    {
      "date": "Tue, 5 Jan 2027",
      "title": "Murano Crystal and Gold: Three Lights, One Mood",
      "pillar": "Lighting Collection",
      "theme": "Timeless Classics",
      "format": "Multi-product Reel (20s)",
      "products": [
        {
          "name": "Chandelier 20 Lights Murano Crystal/Gold",
          "imageUrl": "https://drive.google.com/file/d/1NXQEM-66YGJE_2yMlta4TcsfSbg64H1y/view"
        },
        {
          "name": "Chandelier 6 Lights Murano Crystal/Gold",
          "imageUrl": "https://drive.google.com/file/d/1b97oaARHh-JBsxz4CcNIBVo9u-g72eHj/view"
        },
        {
          "name": "Wall Sconce 2 Lights Murano Crystal/Gold",
          "imageUrl": "https://drive.google.com/file/d/1GqCUO-V6wrnEVzKLgzSeAAV_wEINy5hB/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Elevated luxury. Quiet craftsmanship, warm light, no loud sale.",
      "creativeBrief": "Lighting study in warm tones: crystal close-ups, then the 20-light chandelier, the 6-light chandelier and the matching wall sconce revealed in turn. Elegant instrumental music. LPL artwork rules: Cinzel (EN) + Kantumruy Pro (KH), logo off by default, phone-only footer (016 610 222 | 061 610 222). Keep the lighting maker internal-only; only Asfour may be named publicly. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Custom Reel cover (Pisey). Recommended post time: 5:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": "mengheang",
      "presenter": false,
      "devit": false,
      "cover": "pisey",
      "status": "Draft for review"
    },
    {
      "date": "Thu, 7 Jan 2027",
      "title": "Victory over Genocide Day: A Day of Remembrance",
      "pillar": "Brand / Commemoration",
      "theme": "Remembrance",
      "format": "Poster (no product)",
      "products": [],
      "boost": false,
      "boostObjective": "None (organic)",
      "platforms": [
        "Facebook",
        "Instagram",
        "Telegram"
      ],
      "toneNote": "Respectful and dignified. No product, no promotion, no boost.",
      "creativeBrief": "Quiet commemorative poster in muted tones with generous empty space. Short message of remembrance and peace. Logo-free and footer-free (no logo, signature, or phone footer; Sopheak adds logo if needed). No product, no promo, no boost. Export sizes: 4:5 (Facebook/Instagram); 1:1 (Telegram). Recommended post time: 5:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": null,
      "presenter": false,
      "devit": false,
      "cover": "none",
      "status": "Draft for review"
    },
    {
      "date": "Fri, 8 Jan 2027",
      "title": "An Entrance Composed in Gold Leaf",
      "pillar": "Styling Inspiration",
      "theme": "Timeless Classics",
      "format": "Carousel (4 slides, multi-product)",
      "products": [
        {
          "name": "Rose Console (Top Inlay)",
          "imageUrl": "https://drive.google.com/file/d/1ioIdKV4h-SdWBiWEOqhXtkkZbsy-NpzL/view"
        },
        {
          "name": "Venus Mirror",
          "imageUrl": "https://drive.google.com/file/d/1gE4k0bIEI2MU_-nV-VcpIH0RpzB5POLC/view"
        },
        {
          "name": "Flos Console",
          "imageUrl": "https://drive.google.com/file/d/14kumm37iVGDoaPta3PUeoZZJ9hDtHKvM/view"
        },
        {
          "name": "Flos Mirror",
          "imageUrl": "https://drive.google.com/file/d/1GdFY6imurIHzlvWgMv_t4w4LpGk91E-t/view"
        }
      ],
      "boost": false,
      "boostObjective": "None (organic)",
      "platforms": [
        "Facebook",
        "Instagram",
        "Telegram"
      ],
      "toneNote": "Elevated luxury. Quiet craftsmanship, warm light, no loud sale.",
      "creativeBrief": "Entryway styling story. Slide 1: Rose console beneath the Venus mirror. Slide 2: Flos console with the Flos mirror. Slides 3-4: detail crops of inlay, gold leaf and mirror frames. Use Limperial Luxury dark-and-gold (#C9A45C) framing even where showroom photos are in daylight. Cinzel (EN) + Kantumruy Pro (KH), logo off by default, phone-only footer (សម្រាប់ព័ត៌មានបន្ថែម៖ / 016 610 222 | 061 610 222). Export sizes: 4:5 (Facebook/Instagram); 1:1 (Telegram). Recommended post time: 5:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": "mengheang",
      "presenter": false,
      "devit": true,
      "cover": "none",
      "status": "Draft for review"
    },
    {
      "date": "Tue, 12 Jan 2027",
      "title": "The Princess Reception Room",
      "pillar": "Room-Set Showcase",
      "theme": "The Art of Detail",
      "format": "Reel (15-20s, 3-piece room-set tour)",
      "products": [
        {
          "name": "Princess 3 Seater",
          "imageUrl": "https://drive.google.com/file/d/1F7gbEJiffoqShP7vTfRKrl4-Tu7roSGy/view"
        },
        {
          "name": "Princess Armchair",
          "imageUrl": "https://drive.google.com/file/d/1sBXiZUxH4sx-J2G94VnGujrnFXJ8TXXX/view"
        },
        {
          "name": "Princess Coffee Table (Solid Top)",
          "imageUrl": "https://drive.google.com/file/d/1Q4KNNqcJ-gGUuQiUzoY2NQseiNDIAtZg/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Elevated luxury. Quiet craftsmanship, warm light, no loud sale.",
      "creativeBrief": "Slow cinematic pan across the Princess 3-seater, cutting to the armchair and the solid-top coffee table. Warm light, gentle fabric and gold-leaf close-ups. Minimal gold text overlay. LPL artwork rules: Cinzel (EN) + Kantumruy Pro (KH), logo off by default, phone-only footer (016 610 222 | 061 610 222). Export sizes: 9:16 (Reels & Reel cover). Reel cover: Custom Reel cover (Pisey). Recommended post time: 5:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": "mengheang",
      "presenter": false,
      "devit": true,
      "cover": "pisey",
      "status": "Draft for review"
    },
    {
      "date": "Thu, 14 Jan 2027",
      "title": "A Curated Crystal Lighting Collection",
      "pillar": "Lighting Collection",
      "theme": "The Art of Detail",
      "format": "Multi-product Reel (20-25s)",
      "products": [
        {
          "name": "Gold Pendant Crystal Chandelier",
          "catalogName": "Chandelier Gold Pend 911 (SD)",
          "imageUrl": "https://drive.google.com/file/d/1EwUJ2UT0-EkxNiwGoI4QTRGMZ3Ow0tdJ/view"
        },
        {
          "name": "Grand Crystal Chandelier",
          "imageUrl": "https://drive.google.com/file/d/1jjiDx4R4PKVOHcq3dg1H7RRzGByv9w27/view"
        },
        {
          "name": "Crystal Ceiling Fixture",
          "catalogName": "Water 8 Ceiling Fixture",
          "imageUrl": "https://drive.google.com/file/d/1Cwtov0tcBOlR7FV_x0Uj1iEGZ32O0PqA/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Elevated luxury. Quiet craftsmanship, warm light, no loud sale.",
      "creativeBrief": "Three crystal lights, one flowing camera move: the gold pendant crystal chandelier, the grand crystal chandelier, and the crystal ceiling fixture, each lit alone against a dark backdrop, then a reveal of all three. Crystal details in close-up. Keep catalog model names in internal shoot notes only; only Asfour may be named publicly. End card invites viewers to message for details (Cinzel EN + Kantumruy Pro KH, logo off by default, phone-only footer: 016 610 222 | 061 610 222). Export sizes: 9:16 (Reels & Reel cover). Reel cover: Custom Reel cover (Pisey). Recommended post time: 5:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": "mengheang",
      "presenter": false,
      "devit": true,
      "cover": "pisey",
      "status": "Draft for review"
    },
    {
      "date": "Fri, 15 Jan 2027",
      "title": "The Curve of the Lady T Salon",
      "pillar": "Styling Inspiration",
      "theme": "The Art of Detail",
      "format": "Carousel (4 slides, room-set)",
      "products": [
        {
          "name": "Lady T Half Moon Sofa",
          "imageUrl": "https://drive.google.com/file/d/1Xy_QPjKkMsyWLlchHBMAMXOkb3iAqwY_/view"
        },
        {
          "name": "Lady T Armchair",
          "imageUrl": "https://drive.google.com/file/d/1STfEYOryHHYGYsIsnyoLEZUDQmxc5IwN/view"
        },
        {
          "name": "Victoria Bench",
          "imageUrl": "https://drive.google.com/file/d/1CxWrKP4zQbMlllYI0qdamFgs4XSo8mye/view"
        }
      ],
      "boost": false,
      "boostObjective": "None (organic)",
      "platforms": [
        "Facebook",
        "Instagram",
        "Telegram"
      ],
      "toneNote": "Elevated luxury. Quiet craftsmanship, warm light, no loud sale.",
      "creativeBrief": "Curved silhouettes. Slide 1: full Lady T half moon sofa with armchairs and the Victoria bench. Slides 2-4: curves, fabric texture and bench detail. Even where showroom photos are in soft daylight, wrap in Limperial Luxury dark-and-gold (#C9A45C) framing. Cinzel (EN) + Kantumruy Pro (KH), logo off by default, phone-only footer (សម្រាប់ព័ត៌មានបន្ថែម៖ / 016 610 222 | 061 610 222). Export sizes: 4:5 (Facebook/Instagram); 1:1 (Telegram). Recommended post time: 5:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": "mengheang",
      "presenter": false,
      "devit": false,
      "cover": "none",
      "status": "Draft for review"
    },
    {
      "date": "Tue, 19 Jan 2027",
      "title": "Pre-CNY Dining, Set for Hosting",
      "pillar": "Festive / Hosting",
      "theme": "Pre-CNY Home Refresh",
      "format": "Reel (20s, dining room-set tour)",
      "products": [
        {
          "name": "Amouage Dining Table, Top Inlay with Mother of Pearl",
          "imageUrl": "https://drive.google.com/file/d/1YN9qilhgJHNUHD-QhtgyGDiViXOQB_ly/view"
        },
        {
          "name": "Sevres Chair",
          "imageUrl": "https://drive.google.com/file/d/16-EuXQJpypRpRDDkGHI_xn1yQPGQR2Hg/view"
        },
        {
          "name": "Flos Console",
          "imageUrl": "https://drive.google.com/file/d/14kumm37iVGDoaPta3PUeoZZJ9hDtHKvM/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Elevated luxury. Quiet craftsmanship, warm light, no loud sale.",
      "creativeBrief": "Dining room-set tour: the mother-of-pearl inlay of the Amouage dining table, Sevres chairs pulled in for guests, and the Flos console styled along the dining wall. Warm candlelit tone. End on the full table set for a family reunion. LPL artwork rules: Cinzel (EN) + Kantumruy Pro (KH), logo off by default, phone-only footer (016 610 222 | 061 610 222). Export sizes: 9:16 (Reels & Reel cover). Reel cover: Custom Reel cover (Pisey). Recommended post time: 5:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": "mengheang",
      "presenter": false,
      "devit": true,
      "cover": "pisey",
      "status": "Draft for review"
    },
    {
      "date": "Wed, 20 Jan 2027",
      "title": "Crystal Lamps for Elegant Evenings",
      "pillar": "Lighting Collection",
      "theme": "Pre-CNY Home Refresh",
      "format": "Multi-image collection (carousel, 4 slides)",
      "products": [
        {
          "name": "Table Lamp Gold Ox. Ball & Oct.",
          "imageUrl": "https://drive.google.com/file/d/1VkouGFFjk24N9qMVRSbm0l3Z0VGi3WCF/view"
        },
        {
          "name": "Table Lamp Gold Ox. Ball & Oct. (smaller)",
          "imageUrl": "https://drive.google.com/file/d/1VkouGFFjk24N9qMVRSbm0l3Z0VGi3WCF/view"
        },
        {
          "name": "Crystal Stand Lamp",
          "imageUrl": "https://drive.google.com/file/d/1ev0pQXdUXmh46ntBldIMQvn8eObSHq3Y/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "Telegram"
      ],
      "toneNote": "Elevated luxury. Quiet craftsmanship, warm light, no loud sale.",
      "creativeBrief": "Slide 1: all three crystal table and stand lamps lit together on a dark backdrop with subtle gold accents only (no cream or red accents). Slides 2-4: each lamp alone against a dark backdrop with a short elegant line. Shoot flag: two Asfour table lamps share one catalog photo, so Mengheang and Pisey need fresh separate showroom stills plus a 3-lamp lit group shot. Only Asfour may be named publicly. Cinzel (EN) + Kantumruy Pro (KH), logo off by default, phone-only footer (016 610 222 | 061 610 222). Export sizes: 4:5 (Facebook/Instagram); 1:1 (Telegram). Recommended post time: 5:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": "mengheang",
      "presenter": false,
      "devit": false,
      "cover": "none",
      "status": "Draft for review"
    },
    {
      "date": "Sat, 23 Jan 2027",
      "title": "The Roslinda Salon, in Warm Gold Light",
      "pillar": "Room-Set Showcase",
      "theme": "Pre-CNY Home Refresh",
      "format": "Reel (20s, room-set)",
      "products": [
        {
          "name": "Roslinda 3 Seater",
          "imageUrl": "https://drive.google.com/file/d/1DzdvcyabSOJWXuVkeaRvWPBzyNNu0Tfl/view"
        },
        {
          "name": "Roslinda Coffee Table (Top Inlay)",
          "imageUrl": "https://drive.google.com/file/d/17JTeu1iKgBtYCSGpLcDB_AwvB0DacKp0/view"
        },
        {
          "name": "Roslinda Armchair",
          "imageUrl": "https://drive.google.com/file/d/1CrVDdDYNkiTjf9Bd_SkQDD9ADqdVs71y/view"
        },
        {
          "name": "Grand Crystal Chandelier",
          "imageUrl": "https://drive.google.com/file/d/1jjiDx4R4PKVOHcq3dg1H7RRzGByv9w27/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Elevated luxury. Quiet craftsmanship, warm light, no loud sale.",
      "creativeBrief": "Slow reveal of the Roslinda 3-seater, armchair and inlay coffee table, then tilt up to the grand crystal chandelier glowing above. Rich textures, dark backdrop with refined gold (#C9A45C) accents. Only Asfour may be named publicly. Boost pacing: run this 23 Jan boost through the last week before 30 Jan so Roslinda is not double-boosted. Cinzel (EN) + Kantumruy Pro (KH), logo off by default, phone-only footer (016 610 222 | 061 610 222). Export sizes: 9:16 (Reels & Reel cover). Reel cover: Custom Reel cover (Pisey). Recommended post time: 5:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": "mengheang",
      "presenter": false,
      "devit": false,
      "cover": "pisey",
      "status": "Draft for review"
    },
    {
      "date": "Wed, 27 Jan 2027",
      "title": "The Roslinda Salon, Ready for Family Visits",
      "pillar": "Room-Set Showcase",
      "theme": "Prosperity and Hosting",
      "format": "Carousel (3 slides, room-set)",
      "products": [
        {
          "name": "Roslinda 3 Seater",
          "imageUrl": "https://drive.google.com/file/d/1DzdvcyabSOJWXuVkeaRvWPBzyNNu0Tfl/view"
        },
        {
          "name": "Roslinda 4 Seater",
          "imageUrl": "https://drive.google.com/file/d/13hcC0HxLcvAg680lEHai6b7GdaC9sTKH/view"
        },
        {
          "name": "Roslinda Coffee Table (Top Inlay)",
          "imageUrl": "https://drive.google.com/file/d/17JTeu1iKgBtYCSGpLcDB_AwvB0DacKp0/view"
        }
      ],
      "boost": false,
      "boostObjective": "None (organic)",
      "platforms": [
        "Facebook",
        "Instagram",
        "Telegram"
      ],
      "toneNote": "Elevated luxury. Quiet craftsmanship, warm light, no loud sale.",
      "creativeBrief": "Distinct angle from the 23 Jan chandelier-reveal Reel: focus on generous seating layout and close-up Italian craftsmanship for multi-generation family visits. Slide 1: Roslinda 3-seater, 4-seater and inlay coffee table arranged for effortless conversation. Slides 2-3: close-ups of brushed-gold joinery and inlay tabletop. Dark-and-gold (#C9A45C) framing, Cinzel (EN) + Kantumruy Pro (KH), logo off by default, phone-only footer (សម្រាប់ព័ត៌មានបន្ថែម៖ / 016 610 222 | 061 610 222). Organic only (no boost). Export sizes: 4:5 (Facebook/Instagram); 1:1 (Telegram). Recommended post time: 5:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": "mengheang",
      "presenter": false,
      "devit": true,
      "cover": "none",
      "status": "Draft for review"
    },
    {
      "date": "Sat, 30 Jan 2027",
      "title": "Seven Days to Chinese New Year: The Hosting Room",
      "pillar": "Festive / Hosting",
      "theme": "Prosperity and Hosting",
      "format": "Reel (25-30s, full room-set tour)",
      "products": [
        {
          "name": "Grand Crystal Chandelier",
          "imageUrl": "https://drive.google.com/file/d/1jjiDx4R4PKVOHcq3dg1H7RRzGByv9w27/view"
        },
        {
          "name": "Amouage Dining Table, Top Inlay with Mother of Pearl",
          "imageUrl": "https://drive.google.com/file/d/1YN9qilhgJHNUHD-QhtgyGDiViXOQB_ly/view"
        },
        {
          "name": "Sevres Chair",
          "imageUrl": "https://drive.google.com/file/d/16-EuXQJpypRpRDDkGHI_xn1yQPGQR2Hg/view"
        },
        {
          "name": "Elegante 3 Seater",
          "imageUrl": "https://drive.google.com/file/d/1GTCs7du-FfjVsnntjlRw8j5GlTeNDbP4/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Elevated luxury. Quiet craftsmanship, warm light, no loud sale.",
      "creativeBrief": "Full hosting room tour: grand crystal chandelier overhead, Amouage dining table with Sevres chairs, Elegante sofa in the adjoining lounge. One continuous, graceful camera path. End with a refined Chinese New Year greeting. LPL artwork rules: Cinzel (EN) + Kantumruy Pro (KH), logo off by default, phone-only footer (016 610 222 | 061 610 222). Keep lighting makers internal-only; only Asfour may be named publicly. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Custom Reel cover (Pisey). Recommended post time: 5:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": "mengheang",
      "presenter": false,
      "devit": true,
      "cover": "pisey",
      "status": "Draft for review"
    }
  ],
  "lph": [
    {
      "date": "Fri, 1 Jan 2027",
      "title": "Happy New Year 2027 from LP Home",
      "pillar": "Festive",
      "theme": "New Year",
      "format": "Event poster",
      "products": [],
      "boost": false,
      "boostObjective": "None (organic)",
      "platforms": [
        "Facebook",
        "Instagram",
        "Telegram"
      ],
      "toneNote": "Warm New Year greeting. No product and no promotion.",
      "creativeBrief": "Warm New Year greeting poster in LP Home orange. Friendly everyday wish for 2027, with no product and no promotion. Pisey designs the poster; Vakhim posts it. Export sizes: 4:5 (Facebook/Instagram); 1:1 (Telegram). Recommended post time: 9:00 AM GMT+7.",
      "shoot": null,
      "presenter": false,
      "devit": false,
      "cover": "pisey",
      "status": "Planned"
    },
    {
      "date": "Mon, 4 Jan 2027",
      "title": "New sofa, new year: up to 50% off selected sofa sets",
      "pillar": "Promotion",
      "theme": "New Year Sale",
      "format": "Poster album (multi-product grid)",
      "products": [
        {
          "name": "SUDE Milano Sofa Set",
          "imageUrl": "https://drive.google.com/file/d/1NgHhyKuAReuEFT0DtH1JjpTwH_qWhDaH/view"
        },
        {
          "name": "Milano Corner Full Set",
          "imageUrl": "https://drive.google.com/file/d/1Yx_6EDGOS-y8NnqeoFeLrHZuWlOVznuB/view"
        },
        {
          "name": "Malaysia Full Leather Sofa Set",
          "catalogName": "N9580 Sofa Set",
          "imageUrl": "https://drive.google.com/file/d/1hZR9dygMPvSNNKhzntksSbJvxqyNsFFd/view"
        },
        {
          "name": "3 Seater Premium Sofa",
          "catalogName": "NCP620 3 Seater Premium Sofa",
          "imageUrl": "https://drive.google.com/file/d/1QgQ3h6c_moKtkANEbXprA0TwqGdiNTiM/view"
        },
        {
          "name": "2 Seater Premium Sofa",
          "catalogName": "NCP620 2 Seater Premium Sofa",
          "imageUrl": "https://drive.google.com/file/d/1X16EWrNfkTS7a9mGCOm7qVLrs6pIvBvw/view"
        },
        {
          "name": "Mustang Triple Sofa with Motor Bed Mechanism",
          "imageUrl": "https://drive.google.com/file/d/1ZTdQPjDZzoBKWkWNRIL0VU82g0Y0BkQV/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "Telegram"
      ],
      "toneNote": "Warm and playful. Everyday home moments, light humour.",
      "creativeBrief": "New Year Sale launch album, a multi-product grid of the selected Turkey and Malaysia sofa sets: the SUDE Milano sofa set, the Milano corner set, the Malaysia full leather sofa set, the Malaysia premium 2 and 3 seater, and the Mustang triple sofa with motor bed. Headline: up to 50% off selected sofa sets. Sale runs 1-15 Jan 2027. Say Turkey or Malaysia correctly for each set. Do not print a per-item discount on the Milano corner set until Sopheak confirms it. Mengheang shoots the stills; Pisey designs the album; Vakhim posts and boosts. Export sizes: 4:5 (Facebook/Instagram); 1:1 (Telegram). Recommended post time: 6:00 PM GMT+7.",
      "shoot": "mengheang",
      "presenter": false,
      "devit": false,
      "cover": "pisey",
      "status": "Planned"
    },
    {
      "date": "Tue, 5 Jan 2027",
      "title": "Sit test: which sofa would you nap on?",
      "pillar": "Hero Review",
      "theme": "New Year Sale",
      "format": "Reel (25-30s, sit test)",
      "products": [
        {
          "name": "Milano Triple Sofa with Relax Mechanism",
          "imageUrl": "https://drive.google.com/file/d/1ZAFRXKvyOZl__c4FuiRFM0ldvOZ33DvW/view"
        },
        {
          "name": "Mustang Triple Sofa with Motor Bed Mechanism",
          "imageUrl": "https://drive.google.com/file/d/1ZTdQPjDZzoBKWkWNRIL0VU82g0Y0BkQV/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera if available.",
      "creativeBrief": "Phone-style sit test of two New Year Sale sofas: the SUDE Milano triple with relax mechanism and the Mustang triple sofa with motor bed. Sreynich, or the Sales presenter if available, sits, tries the relax and motor-bed mechanisms, and reacts playfully. End by asking which sofa they would nap on, then mention the New Year Sale, up to 50% off selected sofa sets, 1-15 Jan 2027. Oscar is not in this post. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Native video frame (Sreynich). Recommended post time: 6:00 PM GMT+7.",
      "shoot": "sreynich",
      "presenter": true,
      "devit": false,
      "cover": "native",
      "status": "Planned"
    },
    {
      "date": "Thu, 7 Jan 2027",
      "title": "Victory over Genocide Day: A Day of Remembrance",
      "pillar": "Brand / Commemoration",
      "theme": "Remembrance",
      "format": "Poster (no product)",
      "products": [],
      "boost": false,
      "boostObjective": "None (organic)",
      "platforms": [
        "Facebook",
        "Instagram",
        "Telegram"
      ],
      "toneNote": "Respectful and dignified. No product, no promotion, no boost.",
      "creativeBrief": "Quiet commemorative poster in calm, muted tones with a short message of remembrance and peace. LP Home signature kept small and discreet. No product, no promo, no boost. Export sizes: 4:5 (Facebook/Instagram); 1:1 (Telegram). Recommended post time: 10:00 AM GMT+7.",
      "shoot": null,
      "presenter": false,
      "devit": false,
      "cover": "none",
      "status": "Planned"
    },
    {
      "date": "Fri, 8 Jan 2027",
      "title": "Sofas made for guests who stay longer than planned",
      "pillar": "Hero Review",
      "theme": "New Year Sale",
      "format": "Reel (20-25s, playful)",
      "products": [
        {
          "name": "Mustang Triple Sofa with Motor Bed Mechanism",
          "imageUrl": "https://drive.google.com/file/d/1ZTdQPjDZzoBKWkWNRIL0VU82g0Y0BkQV/view"
        },
        {
          "name": "SUDE Milano Sofa Set",
          "imageUrl": "https://drive.google.com/file/d/1NgHhyKuAReuEFT0DtH1JjpTwH_qWhDaH/view"
        },
        {
          "name": "Malaysia Full Leather Sofa Set",
          "catalogName": "N9580 Sofa Set",
          "imageUrl": "https://drive.google.com/file/d/1hZR9dygMPvSNNKhzntksSbJvxqyNsFFd/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera if available.",
      "creativeBrief": "Playful phone Reel about guests who stay longer than planned. Open on the Mustang triple sofa with motor bed opening into a bed for an overnight guest, then quick cuts to the SUDE Milano sofa set and the Malaysia full leather sofa set. Light humour, comfort first. Close on the New Year Sale, up to 50% off selected sofa sets, until 15 Jan 2027. Sales presenter optional. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Native video frame (Sreynich). Recommended post time: 6:00 PM GMT+7.",
      "shoot": "sreynich",
      "presenter": true,
      "devit": false,
      "cover": "native",
      "status": "Planned"
    },
    {
      "date": "Sat, 9 Jan 2027",
      "title": "Turkey or Malaysia? Pick your style",
      "pillar": "Playful Comparison",
      "theme": "New Year Sale",
      "format": "Reel (20-25s, playful comparison)",
      "products": [
        {
          "name": "SUDE Milano Sofa Set",
          "imageUrl": "https://drive.google.com/file/d/1NgHhyKuAReuEFT0DtH1JjpTwH_qWhDaH/view"
        },
        {
          "name": "Mustang Triple Sofa with Motor Bed Mechanism",
          "imageUrl": "https://drive.google.com/file/d/1ZTdQPjDZzoBKWkWNRIL0VU82g0Y0BkQV/view"
        },
        {
          "name": "Malaysia Full Leather Sofa Set",
          "catalogName": "N9580 Sofa Set",
          "imageUrl": "https://drive.google.com/file/d/1hZR9dygMPvSNNKhzntksSbJvxqyNsFFd/view"
        },
        {
          "name": "3 Seater Premium Sofa",
          "catalogName": "NCP620 3 Seater Premium Sofa",
          "imageUrl": "https://drive.google.com/file/d/1QgQ3h6c_moKtkANEbXprA0TwqGdiNTiM/view"
        },
        {
          "name": "2 Seater Premium Sofa",
          "catalogName": "NCP620 2 Seater Premium Sofa",
          "imageUrl": "https://drive.google.com/file/d/1X16EWrNfkTS7a9mGCOm7qVLrs6pIvBvw/view"
        }
      ],
      "boost": false,
      "boostObjective": "None (organic)",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera if available.",
      "creativeBrief": "Phone-style comparison of Turkey and Malaysia sofa styles by look and feel, not by model name. Show the SUDE Milano sofa set and the Mustang triple on the Turkey side, and the Malaysia full leather sofa set plus the Malaysia premium 2 and 3 seater on the Malaysia side. End with \"Which suits your living room?\" and a light New Year Sale mention: up to 50% off selected sofa sets, 1-15 Jan 2027. Organic, not boosted. Sales presenter optional. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Native video frame (Sreynich). Recommended post time: 6:00 PM GMT+7.",
      "shoot": "sreynich",
      "presenter": true,
      "devit": false,
      "cover": "native",
      "status": "Planned"
    },
    {
      "date": "Tue, 12 Jan 2027",
      "title": "Lights on: three crystal chandeliers",
      "pillar": "Lighting Collection",
      "theme": "Lighting",
      "format": "Reel (20s, multi-product)",
      "products": [
        {
          "name": "Crystal Chandelier",
          "catalogName": "FL22302 Chandelier",
          "imageUrl": "https://drive.google.com/file/d/1d2ydFp_UzVynY3cqVp0HOXXEj4D85Utp/view"
        },
        {
          "name": "Crystal Chandelier",
          "catalogName": "ZH99228 Chandelier",
          "imageUrl": "https://drive.google.com/file/d/1kmanCx5-6MAjMiFEz2kPVs7U_R0qb5Ar/view"
        },
        {
          "name": "Crystal Chandelier",
          "catalogName": "FL77688 Chandelier",
          "imageUrl": "https://drive.google.com/file/d/1590Ce8vJAeDDpgWblRGXEH38a18VYK8e/view"
        }
      ],
      "boost": false,
      "boostObjective": "None (organic)",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Warm and bright, with a little sparkle.",
      "creativeBrief": "Phone Reel: the lights switch on one by one across three LP Home crystal chandeliers, with sparkle close-ups and a wide shot of a family living room. Non-promo lighting post, so do not mention a discount. Sreynich shoots the phone video; Pisey designs the Reel cover; Vakhim posts. Use the catalog photos or new shots from this session. Catalog model codes stay in the internal shoot reference only. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Custom Reel cover (Pisey). Recommended post time: 6:00 PM GMT+7.",
      "shoot": "sreynich",
      "presenter": false,
      "devit": false,
      "cover": "pisey",
      "status": "Planned"
    },
    {
      "date": "Thu, 14 Jan 2027",
      "title": "Last call: New Year Sale ends tomorrow",
      "pillar": "Promotion",
      "theme": "New Year Sale",
      "format": "Poster album (multi-product grid)",
      "products": [
        {
          "name": "SUDE Milano Sofa Set",
          "imageUrl": "https://drive.google.com/file/d/1NgHhyKuAReuEFT0DtH1JjpTwH_qWhDaH/view"
        },
        {
          "name": "Milano Corner Full Set",
          "imageUrl": "https://drive.google.com/file/d/1Yx_6EDGOS-y8NnqeoFeLrHZuWlOVznuB/view"
        },
        {
          "name": "Malaysia Full Leather Sofa Set",
          "catalogName": "N9580 Sofa Set",
          "imageUrl": "https://drive.google.com/file/d/1hZR9dygMPvSNNKhzntksSbJvxqyNsFFd/view"
        },
        {
          "name": "3 Seater Premium Sofa",
          "catalogName": "NCP620 3 Seater Premium Sofa",
          "imageUrl": "https://drive.google.com/file/d/1QgQ3h6c_moKtkANEbXprA0TwqGdiNTiM/view"
        },
        {
          "name": "2 Seater Premium Sofa",
          "catalogName": "NCP620 2 Seater Premium Sofa",
          "imageUrl": "https://drive.google.com/file/d/1X16EWrNfkTS7a9mGCOm7qVLrs6pIvBvw/view"
        },
        {
          "name": "Mustang Triple Sofa with Motor Bed Mechanism",
          "imageUrl": "https://drive.google.com/file/d/1ZTdQPjDZzoBKWkWNRIL0VU82g0Y0BkQV/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "Telegram"
      ],
      "toneNote": "Warm and playful. Everyday home moments, light humour.",
      "creativeBrief": "Last-call poster album, a multi-product grid of the remaining New Year Sale sofa sets: the SUDE Milano sofa set, the Milano corner set, the Malaysia full leather sofa set, the Malaysia premium 2 and 3 seater, and the Mustang triple sofa with motor bed. Headline: last call, New Year Sale ends tomorrow, 15 Jan. Up to 50% off selected sofa sets. Remove any set that is no longer available before design. Invite viewers to message on Messenger. Mengheang shoots the stills; Pisey designs the album; Vakhim posts and boosts. Export sizes: 4:5 (Facebook/Instagram); 1:1 (Telegram). Recommended post time: 6:00 PM GMT+7.",
      "shoot": "mengheang",
      "presenter": false,
      "devit": false,
      "cover": "pisey",
      "status": "Planned"
    },
    {
      "date": "Sat, 16 Jan 2027",
      "title": "Chinese New Year is coming. Is your table ready?",
      "pillar": "Promotion",
      "theme": "Chinese New Year",
      "format": "Reel (20-25s, multi-product)",
      "products": [
        {
          "name": "Gloria Dining Table",
          "imageUrl": "https://drive.google.com/file/d/1FSokuQyqRd2jlmI9seHtB8lyrcJorRVk/view"
        },
        {
          "name": "Gloria Chair",
          "imageUrl": "https://drive.google.com/file/d/10Gdp1UgD-3kft6Tct7UBs-oCrDq73wGw/view"
        },
        {
          "name": "Luna Dining Table",
          "imageUrl": "https://drive.google.com/file/d/1I9UQyf5EiwVTHeo5BFF9SvJHLfidwKBA/view"
        },
        {
          "name": "Luna Chairs",
          "imageUrl": "https://drive.google.com/file/d/1w8m02iP8mOJPLDs5djPFjCW0eLwhjQbJ/view"
        },
        {
          "name": "Twin Dining Table",
          "imageUrl": "https://drive.google.com/file/d/1RpnMcXmy1UzZa4uFn1FuD-_8PNf9sT-j/view"
        },
        {
          "name": "Twin Chairs",
          "imageUrl": "https://drive.google.com/file/d/1bzHBOa8nJVz3qYedOKf6ACJrJM19MK-Z/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Warm and playful. Everyday home moments, light humour.",
      "creativeBrief": "Chinese New Year launch Reel. Three dining sets dressed for a family dinner, with light red and gold touches: Gloria dining table with Gloria chairs, Luna dining table with Luna chairs, and Twin dining table with Twin chairs. Hook is the family table, not the model names. Gloria and Luna dining tables are 30% per the catalog. Twin is included in the Chinese New Year promotion, with its discount still to be confirmed. Do not state a campaign-wide percentage, and do not say the dining chairs are discounted. Sreynich shoots the phone video; Vakhim posts and boosts. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Native video frame (Sreynich). Recommended post time: 6:00 PM GMT+7.",
      "shoot": "sreynich",
      "presenter": false,
      "devit": false,
      "cover": "native",
      "status": "Planned"
    },
    {
      "date": "Tue, 19 Jan 2027",
      "title": "Set the reunion table in 3 styles",
      "pillar": "Festive / Hosting",
      "theme": "Chinese New Year",
      "format": "Reel (20-25s, styling)",
      "products": [
        {
          "name": "Gloria Dining Table",
          "imageUrl": "https://drive.google.com/file/d/1FSokuQyqRd2jlmI9seHtB8lyrcJorRVk/view"
        },
        {
          "name": "Gloria Chair",
          "imageUrl": "https://drive.google.com/file/d/10Gdp1UgD-3kft6Tct7UBs-oCrDq73wGw/view"
        },
        {
          "name": "Luna Dining Table",
          "imageUrl": "https://drive.google.com/file/d/1I9UQyf5EiwVTHeo5BFF9SvJHLfidwKBA/view"
        },
        {
          "name": "Luna Chairs",
          "imageUrl": "https://drive.google.com/file/d/1w8m02iP8mOJPLDs5djPFjCW0eLwhjQbJ/view"
        },
        {
          "name": "Twin Dining Table",
          "imageUrl": "https://drive.google.com/file/d/1RpnMcXmy1UzZa4uFn1FuD-_8PNf9sT-j/view"
        },
        {
          "name": "Twin Chairs",
          "imageUrl": "https://drive.google.com/file/d/1bzHBOa8nJVz3qYedOKf6ACJrJM19MK-Z/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera if available.",
      "creativeBrief": "Quick styling Reel of the same three dining sets for reunion dinner: Gloria, Luna and Twin, each with its matching chairs. Playful family moments, three table styles, light red and gold accents. Gloria and Luna dining tables are 30% per the catalog. Twin is included in the Chinese New Year promotion, with its discount still to be confirmed. Do not state a campaign-wide percentage, and do not say the dining chairs are discounted. Sreynich shoots the phone video; Sales presenter optional; Vakhim posts and boosts. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Native video frame (Sreynich). Recommended post time: 6:00 PM GMT+7.",
      "shoot": "sreynich",
      "presenter": true,
      "devit": false,
      "cover": "native",
      "status": "Planned"
    },
    {
      "date": "Thu, 21 Jan 2027",
      "title": "Big family dinner? Tables that seat everyone",
      "pillar": "Festive / Hosting",
      "theme": "Chinese New Year",
      "format": "Poster album (4 slides)",
      "products": [
        {
          "name": "Gloria Dining Table",
          "imageUrl": "https://drive.google.com/file/d/1FSokuQyqRd2jlmI9seHtB8lyrcJorRVk/view"
        },
        {
          "name": "Gloria Chair",
          "imageUrl": "https://drive.google.com/file/d/10Gdp1UgD-3kft6Tct7UBs-oCrDq73wGw/view"
        },
        {
          "name": "Luna Dining Table",
          "imageUrl": "https://drive.google.com/file/d/1I9UQyf5EiwVTHeo5BFF9SvJHLfidwKBA/view"
        },
        {
          "name": "Luna Chairs",
          "imageUrl": "https://drive.google.com/file/d/1w8m02iP8mOJPLDs5djPFjCW0eLwhjQbJ/view"
        },
        {
          "name": "Twin Dining Table",
          "imageUrl": "https://drive.google.com/file/d/1RpnMcXmy1UzZa4uFn1FuD-_8PNf9sT-j/view"
        },
        {
          "name": "Twin Chairs",
          "imageUrl": "https://drive.google.com/file/d/1bzHBOa8nJVz3qYedOKf6ACJrJM19MK-Z/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "Telegram"
      ],
      "toneNote": "Warm and playful. Everyday home moments, light humour.",
      "creativeBrief": "Four-slide poster album for a big family dinner. One slide each for the Gloria, Luna and Twin dining sets with their chairs, then a closing slide: Chinese New Year, dining tables for family gatherings. Gloria and Luna dining tables are 30% per the catalog. Twin is included in the Chinese New Year promotion, with its discount still to be confirmed. Do not state a campaign-wide percentage, and do not say the dining chairs are discounted. Mengheang shoots the stills; Pisey designs the album; Vakhim posts and boosts. Export sizes: 4:5 (Facebook/Instagram); 1:1 (Telegram). Recommended post time: 6:00 PM GMT+7.",
      "shoot": "mengheang",
      "presenter": false,
      "devit": false,
      "cover": "pisey",
      "status": "Planned"
    },
    {
      "date": "Thu, 28 Jan 2027",
      "title": "Cozy corners for lazy afternoons",
      "pillar": "Lifestyle",
      "theme": "Everyday comfort",
      "format": "Carousel (4 slides)",
      "products": [
        {
          "name": "Oscar Standard Corner",
          "imageUrl": "https://drive.google.com/file/d/1HGoHSedgjuKMq4Bhr_hCa-j8i7tM00BZ/view"
        },
        {
          "name": "Delhi Sofa with Motor Bed",
          "imageUrl": "https://drive.google.com/file/d/1MzEUh-am6iSTRPAtZ5CuRXxDOCQvUsEY/view"
        },
        {
          "name": "Maximo Electricity TV Armchair",
          "imageUrl": "https://drive.google.com/file/d/14Ajs-SEbqkQhP_70fh4ElnbVMDhW0g0w/view"
        }
      ],
      "boost": false,
      "boostObjective": "None (organic)",
      "platforms": [
        "Facebook",
        "Instagram",
        "Telegram"
      ],
      "toneNote": "Warm and playful. Everyday home moments, light humour.",
      "creativeBrief": "Non-promo lounge carousel. Slide ideas: Oscar corner sofa for the family pile-on, Delhi motor-bed sofa for stretched-out relaxing, Maximo TV armchair for the person who claims the best seat, and a closing slide asking which corner is theirs. Bright, homely styling. No sale message, because the New Year sofa sale ended on 15 Jan. Mengheang shoots the stills; Pisey designs the carousel; Vakhim posts. Export sizes: 4:5 (Facebook/Instagram); 1:1 (Telegram). Recommended post time: 6:00 PM GMT+7.",
      "shoot": "mengheang",
      "presenter": false,
      "devit": false,
      "cover": "pisey",
      "status": "Planned"
    },
    {
      "date": "Sat, 30 Jan 2027",
      "title": "One week to go: a home ready for guests",
      "pillar": "Festive / Hosting",
      "theme": "Countdown to CNY Hosting",
      "format": "Reel (25-30s, home tour)",
      "products": [
        {
          "name": "Gloria Dining Table",
          "imageUrl": "https://drive.google.com/file/d/1FSokuQyqRd2jlmI9seHtB8lyrcJorRVk/view"
        },
        {
          "name": "Gloria Chair",
          "imageUrl": "https://drive.google.com/file/d/10Gdp1UgD-3kft6Tct7UBs-oCrDq73wGw/view"
        },
        {
          "name": "Luna Dining Table",
          "imageUrl": "https://drive.google.com/file/d/1I9UQyf5EiwVTHeo5BFF9SvJHLfidwKBA/view"
        },
        {
          "name": "Luna Chairs",
          "imageUrl": "https://drive.google.com/file/d/1w8m02iP8mOJPLDs5djPFjCW0eLwhjQbJ/view"
        },
        {
          "name": "Lora Sofa with Motor Bed",
          "imageUrl": "https://drive.google.com/file/d/1cLPnbYO9FQbxfpoxK3VKl8brONFMMVQ1/view"
        },
        {
          "name": "Crystal Chandelier",
          "catalogName": "TD-0840/6+3+3+1 Chandelier",
          "imageUrl": "https://drive.google.com/file/d/1KrRXH6OmC8QMbR_mzS66by3APsFTxRBQ/view"
        },
        {
          "name": "Upholstery Bed with Side Tables and Stool",
          "imageUrl": "https://drive.google.com/file/d/1hOCx49ynIiR8VzYMJ1hKqX0vBvAzShXd/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera if available.",
      "creativeBrief": "Phone home tour one week before Chinese New Year (Sat, 6 Feb 2027). Dining is the Chinese New Year focus: Gloria dining table with Gloria chairs, and Luna dining table with Luna chairs, set for guests. Then the Lora sofa with motor bed for visitors, one crystal chandelier overhead, and the upholstery bed with side tables and stool for the afternoon rest. Living room, lighting and bedroom are styling only, with no discount mentioned for them. Gloria and Luna dining tables are 30% per the catalog. Do not state a campaign-wide percentage, and do not say the dining chairs are discounted. Twin is part of the Chinese New Year promotion but is not in this post. Sales presenter optional. Catalog model codes stay in the internal shoot reference only. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Native video frame (Sreynich). Recommended post time: 6:00 PM GMT+7.",
      "shoot": "sreynich",
      "presenter": true,
      "devit": false,
      "cover": "native",
      "status": "Planned"
    },
  ]
};
