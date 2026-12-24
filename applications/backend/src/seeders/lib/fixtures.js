/**
 * Bahan data dummy: nama, alamat, alasan retur, template ulasan.
 * Semua orang & alamat FIKTIF. Email memakai domain example.com (dicadangkan RFC 2606)
 * dan nomor telepon AS memakai blok 555-01xx (dicadangkan untuk fiksi).
 */

const DEMO_USERS = [
  {
    name: "Vincent G.",
    email: "vincent@owner.com",
    role: "ADMIN",
    title: "Founder & Owner",
    avatar: "/images/avatars/vincent.jpg",
    city: 0,
  },
  {
    name: "Admin Nomad",
    email: "admin@mail.com",
    role: "ADMIN",
    title: "Store Administrator",
    avatar: "/images/avatars/daniel-pratama.jpg",
    city: 0,
  },
  {
    name: "QA Test Admin",
    email: "tests@mail.com",
    role: "ADMIN",
    title: "QA Administrator",
    avatar: "/images/avatars/emily-wijaya.jpg",
    city: 0,
  },
  {
    name: "Dino P.",
    email: "dino@mail.com",
    role: "MEMBER",
    title: "Trail Guide",
    avatar: "/images/avatars/adrian-cheung.jpg",
    city: 3,
  },
  {
    name: "Dina P.",
    email: "dina@mail.com",
    role: "MEMBER",
    title: "Explorer",
    avatar: "/images/avatars/aiko-tanaka.jpg",
    city: 6,
  },
];

const FIRST_NAMES = [
  "Liam",
  "Emma",
  "Noah",
  "Ava",
  "Mateo",
  "Sofia",
  "Ethan",
  "Mia",
  "Lucas",
  "Isla",
  "Hiro",
  "Yuki",
  "Aarav",
  "Priya",
  "Chen",
  "Mei",
  "Omar",
  "Layla",
  "Lukas",
  "Hannah",
  "Finn",
  "Freya",
  "Diego",
  "Valentina",
  "Kai",
  "Leilani",
  "Owen",
  "Chloe",
  "Samuel",
  "Grace",
  "Daniel",
  "Zoe",
  "Elijah",
  "Nora",
  "Arjun",
  "Ana",
  "Felix",
  "Ingrid",
  "Tom",
  "Ruby",
  "Marcus",
  "Jade",
  "Andre",
  "Camila",
  "Ryan",
  "Sara",
  "Theo",
  "Maya",
];
const LAST_NAMES = [
  "Walker",
  "Nguyen",
  "Garcia",
  "Kim",
  "Müller",
  "Rossi",
  "Johansson",
  "Tanaka",
  "Patel",
  "Silva",
  "Brown",
  "O'Neill",
  "Hughes",
  "Fischer",
  "Lopez",
  "Martin",
  "Kowalski",
  "Dubois",
  "Sato",
  "Clarke",
  "Reyes",
  "Novak",
  "Andersen",
  "Moreau",
  "Bennett",
  "Hansen",
  "Costa",
  "Wright",
  "Chen",
  "Ali",
];

/** Kota pelanggan (global, USD). Kota pertama = kota toko Nomad. */
const CITIES = [
  {
    city: "Denver, CO",
    country: "United States",
    postal: () => "80202",
    phone: (r) => `+1 303 555 01${r.int(10, 99)}`,
  },
  {
    city: "Boulder, CO",
    country: "United States",
    postal: () => "80302",
    phone: (r) => `+1 720 555 01${r.int(10, 99)}`,
  },
  {
    city: "Salt Lake City, UT",
    country: "United States",
    postal: () => "84101",
    phone: (r) => `+1 801 555 01${r.int(10, 99)}`,
  },
  {
    city: "Seattle, WA",
    country: "United States",
    postal: () => "98101",
    phone: (r) => `+1 206 555 01${r.int(10, 99)}`,
  },
  {
    city: "Portland, OR",
    country: "United States",
    postal: () => "97205",
    phone: (r) => `+1 503 555 01${r.int(10, 99)}`,
  },
  {
    city: "Bend, OR",
    country: "United States",
    postal: () => "97701",
    phone: (r) => `+1 541 555 01${r.int(10, 99)}`,
  },
  {
    city: "San Francisco, CA",
    country: "United States",
    postal: () => "94110",
    phone: (r) => `+1 415 555 01${r.int(10, 99)}`,
  },
  {
    city: "Flagstaff, AZ",
    country: "United States",
    postal: () => "86001",
    phone: (r) => `+1 928 555 01${r.int(10, 99)}`,
  },
  {
    city: "Asheville, NC",
    country: "United States",
    postal: () => "28801",
    phone: (r) => `+1 828 555 01${r.int(10, 99)}`,
  },
  {
    city: "Burlington, VT",
    country: "United States",
    postal: () => "05401",
    phone: (r) => `+1 802 555 01${r.int(10, 99)}`,
  },
  {
    city: "Vancouver, BC",
    country: "Canada",
    postal: () => "V6B 1A1",
    phone: (r) => `+1 604 555 01${r.int(10, 99)}`,
  },
  {
    city: "Calgary, AB",
    country: "Canada",
    postal: () => "T2P 1J9",
    phone: (r) => `+1 403 555 01${r.int(10, 99)}`,
  },
  {
    city: "London",
    country: "United Kingdom",
    postal: () => "SW1A 1AA",
    phone: (r) => `+44 20 7946 0${r.int(100, 999)}`,
  },
  {
    city: "Edinburgh",
    country: "United Kingdom",
    postal: () => "EH1 1YZ",
    phone: (r) => `+44 131 496 0${r.int(100, 999)}`,
  },
  {
    city: "Munich",
    country: "Germany",
    postal: () => "80331",
    phone: (r) => `+49 89 ${r.int(1000000, 9999999)}`,
  },
  {
    city: "Sydney, NSW",
    country: "Australia",
    postal: () => "2000",
    phone: (r) => `+61 2 5550 ${r.int(1000, 9999)}`,
  },
  {
    city: "Auckland",
    country: "New Zealand",
    postal: () => "1010",
    phone: (r) => `+64 9 555 ${r.int(1000, 9999)}`,
  },
  {
    city: "Singapore",
    country: "Singapore",
    postal: () => "049145",
    phone: (r) => `+65 6555 ${r.int(1000, 9999)}`,
  },
  {
    city: "Tokyo",
    country: "Japan",
    postal: () => "150-0001",
    phone: (r) => `+81 3 5555 ${r.int(1000, 9999)}`,
  },
];
const STREETS = [
  "Trailhead Ave",
  "Summit Rd",
  "Pine Ridge Dr",
  "Canyon St",
  "Lakeview Blvd",
  "Aspen Way",
  "Basecamp Ln",
  "Riverbend Ct",
  "Cedar St",
  "Foothill Rd",
];

const RETURN_REASONS = [
  "Wrong size",
  "Changed my mind",
  "Found a lighter alternative",
  "Item arrived damaged",
  "Not as described",
  "Ordered the wrong color",
];

const CANCEL_NOTES = [
  "Trip postponed",
  "Weather forecast changed",
  "Ordered by mistake",
  "Found it in store",
];

/** Template ulasan pembeli terverifikasi, per kelompok rating. */
const REVIEW_TEMPLATES = {
  5: [
    [
      "Worth every penny",
      "Used it on {trip} and it performed flawlessly. Quality is obvious the moment you unpack it.",
    ],
    [
      "Exceeded expectations",
      "Took it on {trip}. Light, well made, and easy to use even with cold hands.",
    ],
    [
      "New favorite piece of kit",
      "After {trip} I can say this earned a permanent spot in my pack.",
    ],
    [
      "Bombproof",
      "Three weekends in and still looks new. Survived {trip} without a scratch.",
    ],
  ],
  4: [
    [
      "Great, with one small gripe",
      "Solid performer on {trip}. Only wish it packed down a little smaller.",
    ],
    [
      "Very good value",
      "Does what it promises. Used it on {trip}; a few details could be more refined.",
    ],
    [
      "Would buy again",
      "Comfortable and reliable on {trip}. Took a bit of practice to get the setup right.",
    ],
  ],
  3: [
    [
      "Decent but not perfect",
      "Fine for {trip}, but heavier than I expected for the price.",
    ],
    ["Mixed feelings", "Works, but I had to fiddle with it a lot on {trip}."],
  ],
  2: [
    [
      "Not for me",
      "Didn't suit {trip}. Fit and finish felt below the brand's usual standard.",
    ],
  ],
};
const TRIPS = [
  "a weekend in the Rockies",
  "a Zion overnight",
  "a Pacific Crest Trail section",
  "a rainy week in Scotland",
  "a Lake District loop",
  "a Yosemite backpacking trip",
  "a Banff canoe trip",
  "the Kepler Track",
  "an alpine hut-to-hut trek",
  "a desert trip in Moab",
  "a family car-camping weekend",
  "an Appalachian Trail section",
];

module.exports = {
  DEMO_USERS,
  FIRST_NAMES,
  LAST_NAMES,
  CITIES,
  STREETS,
  RETURN_REASONS,
  CANCEL_NOTES,
  REVIEW_TEMPLATES,
  TRIPS,
};
