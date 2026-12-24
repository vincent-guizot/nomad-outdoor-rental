/**
 * Katalog ikon ilustrasi Nomad (public/icons/*.png) — 53 ikon, semuanya terpakai.
 * `scripts/check-icons.mjs` memastikan tidak ada ikon yang terlewat.
 */
export const ICON_GROUPS = {
  /** Jenis gear — ikon kategori & sub-kategori produk (juga gambar placeholder produk). */
  gear: [
    "tents_and_shelters",
    "backpacks_and_bags",
    "sleeping_gear",
    "camp_kitchen",
    "outdoor_clothing",
    "footwear",
    "camp_accessories",
    "tools_and_repair",
    "lighting",
    "camp_furniture",
    "hydration",
    "navigation",
    "safety_and_first_aid",
    "power_and_electronics",
    "fishing_gear",
    "winter_and_snow",
    "climbing_and_adventure",
    "water_sports",
    "photo_and_optics",
    "travel_and_storage",
  ],
  /** Aktivitas — "Perfect For" di Product Detail, "Explore by Activity", filter Shop/Rent, topik Journal. */
  activities: [
    "hiking",
    "trekking",
    "camping",
    "wild_camping",
    "mountaineering",
    "expedition",
    "rock_climbing",
    "bouldering",
    "kayaking",
    "canoeing",
    "fishing",
    "cycling",
    "overlanding",
    "skiing_and_snowboarding",
    "winter_adventure",
  ],
  /** Fitur outdoor — "Outdoor Features" di Product Detail & filter Shop. */
  features: [
    "waterproof",
    "windproof",
    "breathable",
    "lightweight",
    "insulated",
    "uv_protection",
    "quick_dry",
    "durable",
    "portable",
    "eco_friendly",
  ],
  /** Layanan & kepercayaan — Trust bar, checkout, kartu pembelian. */
  services: [
    "free_shipping",
    "easy_returns",
    "support_24_7",
    "secure_payment",
    "delivery",
    "pickup",
    "warranty",
    "verified",
  ],
} as const;

/** Ikon jenis gear per kategori utama. */
export const CATEGORY_ICON: Record<string, string> = {
  tents: "tents_and_shelters",
  backpacks: "backpacks_and_bags",
  sleeping: "sleeping_gear",
  cooking: "camp_kitchen",
  clothing: "outdoor_clothing",
  footwear: "footwear",
  accessories: "camp_accessories",
  tools: "tools_and_repair",
};
