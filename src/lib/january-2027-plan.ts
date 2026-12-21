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
  status: "Draft for review";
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
      "Total views fell because paid reach dropped, but organic views and follower engagement grew; product-specific reviews and lighting boosts were far cheaper per conversation than generic style boosts.",
    keyNumbers: {
      views: "72,419 (-35.1%): 24,379 organic (+6.1%), 48,040 from ads (-45.8%)",
      viewers: "24,743 (-55.9%)",
      interactions: "476 (-9.7%); from followers 240 (+22.4%), from non-followers 236 (-28.7%)",
      conversationsStarted: "120 (-52.4%)",
      netFollows: "+55 (+27.9%)",
    },
    whatsWorking: [
      "Nov 26 Bed Review Reel: 2,700 views, 124 link clicks, 3 follows; its boost spent $7.14 for 6 conversations ($1.19 per result).",
      "Chandelier lighting ad: $21.44 for 26 conversations ($0.82 per result), the cheapest conversation in the account.",
      "Year-End 50% multi-image promo: active boost with 35 conversations at $1.64, $57.29 spent, 13,953 views.",
      "Reels lead organic engagement: Dec 9 Christmas Sale Reel 1,074 views and 34 interactions; Dec 11 Reel 815 views and 19 interactions.",
      "Organic views +6.1% and follower interactions +22.4% show the existing audience is engaged.",
    ],
    whatsNotWorking: [
      "Generic style boost ('Post (Khmer)', paused): $72.56 for 24 conversations, $3.02 per result, about 2-3.7x more expensive than product-specific boosts.",
      "Single static photos: Nov 23 photo 559 views and 1 interaction; Nov 21 photo 574 views and 3 interactions.",
      "Paid reach fell 45.8%, dragging total views down 35.1% and conversations down 52.4%.",
      "One paused ad ('So lightweight' Reel) spent $3.40 with no conversations.",
    ],
    januaryStrategy: [
      "Lead with Reels: presenter-led reviews, sit tests and playful comparisons ('Which corner wins?'), with the Sales team as presenters.",
      "Keep LP Home warm and everyday, and add playful hooks, relatable home moments and light humour.",
      "Drop standalone Stories, single static photos and generic style boosts.",
      "Build pre-CNY refresh and hosting content toward Chinese New Year on Sat, 6 Feb 2027; keep product-specific, clear showcases rather than generic style messages.",
      "Include lighting collections, since lighting delivered the lowest spend per conversation.",
    ],
    boostPlan:
      "Boost only multi-product Reels and multi-image collections featuring 2-5 real LP Home products (sofas, beds, dining sets, crystal chandeliers). Optimise for messaging conversations, targeting around $1.19-$1.64 per conversation; avoid generic style creatives ($3.02).",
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
      "title": "Happy New Year 2027: New Year, New Sofa Energy",
      "pillar": "Festive",
      "theme": "New Year, New Sofa Energy",
      "format": "Reel (15-20s, multi-product)",
      "products": [
        {
          "name": "Milano 3 Seater Sofa",
          "imageUrl": "https://drive.google.com/file/d/1qVvcIbCrsYtfcAxNDX0XY8LF0LtQbl8h/view"
        },
        {
          "name": "Lord 3 Seater Sofa",
          "imageUrl": "https://drive.google.com/file/d/18-HC0XBykSPRq6BMBJU9wN0_sXAJZZ62/view"
        },
        {
          "name": "Luna 3 Seater",
          "imageUrl": "https://drive.google.com/file/d/1tuo5uKLJuohv040LJyA5B1EHBRh0dNOz/view"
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
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera.",
      "creativeBrief": "Sales team presenter jumps onto the Milano sofa, then quick happy cuts to the Lord and Luna sofas dressed with New Year cushions. Upbeat music, friendly New Year wish to followers. Phone shoot. Script/caption note: clearly distinguish this Milano 3-seater from the Relax Milano featured on 5 Jan. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Native video frame (Sreynich). Recommended post time: 9:00-11:00 AM GMT+7 (IG peak) or 5:00-7:00 PM GMT+7 (FB engagement peak).",
      "shoot": "sreynich",
      "presenter": true,
      "devit": false,
      "cover": "native",
      "status": "Draft for review"
    },
    {
      "date": "Sat, 2 Jan 2027",
      "title": "Which Sofa Wins? Milano vs Lord vs Luna",
      "pillar": "Playful Comparison",
      "theme": "New Year, New Sofa Energy",
      "format": "Reel (20-25s, presenter comparison)",
      "products": [
        {
          "name": "Milano 3 Seater Sofa",
          "imageUrl": "https://drive.google.com/file/d/1qVvcIbCrsYtfcAxNDX0XY8LF0LtQbl8h/view"
        },
        {
          "name": "Lord 3 Seater Sofa",
          "imageUrl": "https://drive.google.com/file/d/18-HC0XBykSPRq6BMBJU9wN0_sXAJZZ62/view"
        },
        {
          "name": "Luna 3 Seater",
          "imageUrl": "https://drive.google.com/file/d/1tuo5uKLJuohv040LJyA5B1EHBRh0dNOz/view"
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
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera.",
      "creativeBrief": "Presenter walks between three sofas, giving each a fun one-line personality (classic, cosy, modern). Split-screen finale with \"Which sofa wins?\" and a prompt to comment and message. Phone shoot, same sofas as Fri, 1 Jan. Script/caption note: clearly distinguish this Milano 3-seater from the Relax Milano featured on 5 Jan. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Native video frame (Sreynich). Recommended post time: 9:00-11:00 AM GMT+7 (IG peak) or 5:00-7:00 PM GMT+7 (FB engagement peak).",
      "shoot": "sreynich",
      "presenter": true,
      "devit": false,
      "cover": "native",
      "status": "Draft for review"
    },
    {
      "date": "Tue, 5 Jan 2027",
      "title": "Sit Test: Milano, Mustang and Oscar",
      "pillar": "Hero Review",
      "theme": "Which Sofa Wins?",
      "format": "Reel (25-30s, multi-product review)",
      "products": [
        {
          "name": "Milano Triple Sofa with Relax Mechanism",
          "imageUrl": "https://drive.google.com/file/d/1ZAFRXKvyOZl__c4FuiRFM0ldvOZ33DvW/view"
        },
        {
          "name": "Mustang Triple Sofa with Motor Bed Mechanism",
          "imageUrl": "https://drive.google.com/file/d/1ZTdQPjDZzoBKWkWNRIL0VU82g0Y0BkQV/view"
        },
        {
          "name": "Oscar Sofa with Double TV Recliner",
          "imageUrl": "https://drive.google.com/file/d/1fmQzckdeWxfSfWavwCzymBCbBH66hXtt/view"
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
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera.",
      "creativeBrief": "Review format that worked for the Nov 26 Bed Review, now across three sofas. Presenter sits, tests the relax and motor-bed mechanisms, shows fabric and stitching, with playful reactions. End with \"Which one would you take home?\" Phone shoot. Script/caption note: clearly distinguish this Relax Milano triple sofa from the Milano 3-seater featured on 1 and 2 Jan. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Native video frame (Sreynich). Recommended post time: 9:00-11:00 AM GMT+7 (IG peak) or 5:00-7:00 PM GMT+7 (FB engagement peak).",
      "shoot": "sreynich",
      "presenter": true,
      "devit": true,
      "cover": "native",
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
      "creativeBrief": "Quiet commemorative poster in calm, muted tones with a short message of remembrance and peace. LP Home signature kept small and discreet. No product, no promo, no boost. Export sizes: 4:5 (Facebook/Instagram); 1:1 (Telegram). Recommended post time: 1:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": null,
      "presenter": false,
      "devit": false,
      "cover": "none",
      "status": "Draft for review"
    },
    {
      "date": "Fri, 8 Jan 2027",
      "title": "Bed Review, Upgraded: Mustang Relax Corner Motor Bed and Maximo TV Armchair",
      "pillar": "Hero Review",
      "theme": "Real Reviews, Real Comfort",
      "format": "Reel (25-30s, review)",
      "products": [
        {
          "name": "Mustang Relax Corner Motor Bed",
          "imageUrl": "https://drive.google.com/file/d/17AKG21JiHkhb_355f_ZNVl_l2_ohtalV/view"
        },
        {
          "name": "Maximo Electricity TV Armchair",
          "imageUrl": "https://drive.google.com/file/d/14Ajs-SEbqkQhP_70fh4ElnbVMDhW0g0w/view"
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
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera.",
      "creativeBrief": "Follow-up to the Nov 26 Bed Review winner. Presenter shows the Mustang Relax corner motor bed reclining, then flops into the Maximo TV armchair for a funny movie-night moment. Comfort-first, light humour. Phone shoot. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Native video frame (Sreynich). Recommended post time: 9:00-11:00 AM GMT+7 (IG peak) or 5:00-7:00 PM GMT+7 (FB engagement peak).",
      "shoot": "sreynich",
      "presenter": true,
      "devit": false,
      "cover": "native",
      "status": "Draft for review"
    },
    {
      "date": "Tue, 12 Jan 2027",
      "title": "Sparkle Check: Three Crystal Chandeliers",
      "pillar": "Lighting Collection",
      "theme": "Real Reviews, Real Comfort",
      "format": "Multi-product Reel (20s)",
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
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "TikTok",
        "Telegram"
      ],
      "toneNote": "Warm and bright, with a little sparkle.",
      "creativeBrief": "Presenter flicks the switch and three crystal chandeliers light up one after another. Close-ups of crystal sparkle, then a wide shot of a family living room. Mengheang's only LP Home video in January. Use the catalog photos or new shots from this session. Catalog model codes stay in the internal shoot reference only. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Custom Reel cover (Pisey). Recommended post time: 9:00-11:00 AM GMT+7 (IG peak) or 5:00-7:00 PM GMT+7 (FB engagement peak).",
      "shoot": "mengheang",
      "presenter": true,
      "devit": false,
      "cover": "pisey",
      "status": "Draft for review"
    },
    {
      "date": "Thu, 14 Jan 2027",
      "title": "Three Ways to Lounge: Lazy Afternoon Picks",
      "pillar": "Lifestyle",
      "theme": "Real Reviews, Real Comfort",
      "format": "Multi-image carousel (3 slides)",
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
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera.",
      "creativeBrief": "Three slides, one each for lounging and comfort: Oscar corner sofa for the family pile-on, Delhi motor-bed sofa for stretched-out relaxing, and Maximo TV armchair for the person who claims the best seat. Bright, homely styling. Export sizes: 4:5 (Facebook/Instagram); 1:1 (Telegram). Recommended post time: 1:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": "mengheang",
      "presenter": false,
      "devit": false,
      "cover": "none",
      "status": "Draft for review"
    },
    {
      "date": "Sat, 16 Jan 2027",
      "title": "Family Dinner Table Tour: Mono and Efes",
      "pillar": "Room-Set Showcase",
      "theme": "Real Reviews, Real Comfort",
      "format": "Multi-product Reel (20s)",
      "products": [
        {
          "name": "Mono Dining Table",
          "imageUrl": "https://drive.google.com/file/d/1GfjxGxL_KNitLy5FoCnzoq16l1AW9KZw/view"
        },
        {
          "name": "Mono Chair",
          "imageUrl": "https://drive.google.com/file/d/1XTeYUmeFA41tdqeQFmH7hICMNMThmfTu/view"
        },
        {
          "name": "Efes Dining Table",
          "imageUrl": "https://drive.google.com/file/d/1zkd-BEPjdUtupF9gI34wyUqL7djoh0Qd/view"
        },
        {
          "name": "Efes Chair",
          "imageUrl": "https://drive.google.com/file/d/1uyGd6zAM_6EHqXXPCNOmAffleSQXGYP2/view"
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
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera.",
      "creativeBrief": "Presenter sets two dining rooms for a family meal: Mono dining table with Mono chairs and Efes dining table with Efes chairs. Cheerful, homely styling. Quick phone walkthrough. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Native video frame (Sreynich). Recommended post time: 9:00-11:00 AM GMT+7 (IG peak) or 5:00-7:00 PM GMT+7 (FB engagement peak).",
      "shoot": "sreynich",
      "presenter": true,
      "devit": true,
      "cover": "native",
      "status": "Draft for review"
    },
    {
      "date": "Tue, 19 Jan 2027",
      "title": "Pre-CNY Living Room Refresh: Three Sofas, One Happy Home",
      "pillar": "Festive / Refresh",
      "theme": "Pre-CNY Home Refresh",
      "format": "Multi-product Reel (25s)",
      "products": [
        {
          "name": "Lora Sofa with Motor Bed",
          "imageUrl": "https://drive.google.com/file/d/1cLPnbYO9FQbxfpoxK3VKl8brONFMMVQ1/view"
        },
        {
          "name": "Trend Sofa with Double TV Recliner",
          "imageUrl": "https://drive.google.com/file/d/1Dwy3FDoOpJSMbsYfrWl-R6xX1Nmk_vBl/view"
        },
        {
          "name": "Luna 3 Seater",
          "imageUrl": "https://drive.google.com/file/d/1tuo5uKLJuohv040LJyA5B1EHBRh0dNOz/view"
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
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera.",
      "creativeBrief": "Before-and-after style refresh: presenter swaps cushions and restyles three living room corners with the Lora motor-bed sofa, Trend recliner sofa and Luna sofa, adding light red and gold accents for the new year. Phone shoot. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Native video frame (Sreynich). Recommended post time: 9:00-11:00 AM GMT+7 (IG peak) or 5:00-7:00 PM GMT+7 (FB engagement peak).",
      "shoot": "sreynich",
      "presenter": true,
      "devit": false,
      "cover": "native",
      "status": "Draft for review"
    },
    {
      "date": "Thu, 21 Jan 2027",
      "title": "Modern Makeover: Sofas and Chandelier",
      "pillar": "Festive / Refresh",
      "theme": "Pre-CNY Home Refresh",
      "format": "Multi-image collection (carousel, 4 slides)",
      "products": [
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
          "name": "Crystal Chandelier",
          "catalogName": "TD-2131 Chandelier",
          "imageUrl": "https://drive.google.com/file/d/11PdJp8CHtd8aY0PHR8BHhxkJyqu6xGFF/view"
        }
      ],
      "boost": true,
      "boostObjective": "Messaging conversations",
      "platforms": [
        "Facebook",
        "Instagram",
        "Telegram"
      ],
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera.",
      "creativeBrief": "Clear multi-product showcase in the style of the Year-End multi-image promo. Slide 1: modern 3-seater and 2-seater sofas with the crystal chandelier in a styled room, pre-CNY refresh headline. Slides 2-4: each piece styled, last slide: message us to choose yours. Shoot/design flag: confirm showroom staging or clean compositing for Slide 1 so the sofas and chandelier look natural together. Catalog model codes stay in the internal shoot reference only. Export sizes: 4:5 (Facebook/Instagram); 1:1 (Telegram). Recommended post time: 1:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": "mengheang",
      "presenter": false,
      "devit": false,
      "cover": "none",
      "status": "Draft for review"
    },
    {
      "date": "Sat, 23 Jan 2027",
      "title": "Ultimate Comfort Face-Off: Oscar vs Delhi vs Mustang Relax",
      "pillar": "Playful Comparison",
      "theme": "Pre-CNY Home Refresh",
      "format": "Reel (20-25s, presenter comparison)",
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
          "name": "Mustang Relax Corner Motor Bed",
          "imageUrl": "https://drive.google.com/file/d/17AKG21JiHkhb_355f_ZNVl_l2_ohtalV/view"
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
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera.",
      "creativeBrief": "Comfort and lounging face-off across the Oscar corner sofa, Delhi motor-bed sofa, and Mustang Relax motor-bed corner. Presenter keeps score with playful gestures; viewers vote in comments. Phone shoot. Boost pacing: run this 23 Jan boost through the last week before 30 Jan. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Native video frame (Sreynich). Recommended post time: 9:00-11:00 AM GMT+7 (IG peak) or 5:00-7:00 PM GMT+7 (FB engagement peak).",
      "shoot": "sreynich",
      "presenter": true,
      "devit": false,
      "cover": "native",
      "status": "Draft for review"
    },
    {
      "date": "Thu, 28 Jan 2027",
      "title": "Pre-CNY Bundle Ideas: Dining, Console and Sparkle",
      "pillar": "Festive / Bundle",
      "theme": "Countdown to CNY Hosting",
      "format": "Multi-image collection (carousel, 4 slides)",
      "products": [
        {
          "name": "Mono Dining Table",
          "imageUrl": "https://drive.google.com/file/d/1GfjxGxL_KNitLy5FoCnzoq16l1AW9KZw/view"
        },
        {
          "name": "Mono Chair",
          "imageUrl": "https://drive.google.com/file/d/1XTeYUmeFA41tdqeQFmH7hICMNMThmfTu/view"
        },
        {
          "name": "Mono Console",
          "imageUrl": "https://drive.google.com/file/d/1zgKTSBVH--__wxlvw7hCnD8AdtPBuRyx/view"
        },
        {
          "name": "Mono Console Mirror",
          "imageUrl": "https://drive.google.com/file/d/1IAPYjo3Yo9g_yI6JGKf2lJaaWMyNS76d/view"
        },
        {
          "name": "Crystal Chandelier",
          "catalogName": "TD-0856/8+4 Chandelier",
          "imageUrl": "https://drive.google.com/file/d/1BnbHU5g2i4TTisF9Eu_qqwIxVTkxPghn/view"
        }
      ],
      "boost": false,
      "boostObjective": "None (organic)",
      "platforms": [
        "Facebook",
        "Instagram",
        "Telegram"
      ],
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera.",
      "creativeBrief": "Four slides: Mono dining table and chairs ready for reunion dinner, Mono console and mirror at the entrance, crystal chandelier overhead, and a closing bundle slide. Framing note: use \"ឈុតជ្រើសរើស\" (curated bundle) copy — no prices and no low-stock wording. Catalog model codes stay in the internal shoot reference only. Export sizes: 4:5 (Facebook/Instagram); 1:1 (Telegram). Recommended post time: 1:00-7:00 PM GMT+7 (Afternoon-Evening peak).",
      "shoot": "mengheang",
      "presenter": false,
      "devit": true,
      "cover": "none",
      "status": "Draft for review"
    },
    {
      "date": "Sat, 30 Jan 2027",
      "title": "Countdown to Chinese New Year: Hosting-Ready Home Tour",
      "pillar": "Festive / Hosting",
      "theme": "Countdown to CNY Hosting",
      "format": "Multi-product Reel (25-30s, home tour)",
      "products": [
        {
          "name": "Lora Sofa with Motor Bed",
          "imageUrl": "https://drive.google.com/file/d/1cLPnbYO9FQbxfpoxK3VKl8brONFMMVQ1/view"
        },
        {
          "name": "Mono Dining Table",
          "imageUrl": "https://drive.google.com/file/d/1GfjxGxL_KNitLy5FoCnzoq16l1AW9KZw/view"
        },
        {
          "name": "Mono Chair",
          "imageUrl": "https://drive.google.com/file/d/1XTeYUmeFA41tdqeQFmH7hICMNMThmfTu/view"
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
      "toneNote": "Warm and playful. Everyday home moments, light humour, Sales team on camera.",
      "creativeBrief": "Full home tour ahead of Chinese New Year (Sat, 6 Feb 2027): Lora motor-bed sofa for guests, Mono dining table for reunion dinner, statement chandelier overhead, upholstery bed for the afternoon rest. Sales team welcomes viewers in. Phone walkthrough. Catalog model codes stay in the internal shoot reference only. Export sizes: 9:16 (Reels & Reel cover). Reel cover: Native video frame (Sreynich). Recommended post time: 9:00-11:00 AM GMT+7 (IG peak) or 5:00-7:00 PM GMT+7 (FB engagement peak).",
      "shoot": "sreynich",
      "presenter": true,
      "devit": true,
      "cover": "native",
      "status": "Draft for review"
    }
  ]
};
