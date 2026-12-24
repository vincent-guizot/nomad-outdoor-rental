export const USER_ROLES = {
  ADMIN: "ADMIN",
  MEMBER: "MEMBER",
} as const;

/** Batas gratis ongkir (USD) — selaras dengan backend pricing.config.js. */
export const FREE_SHIPPING_THRESHOLD = 50;

export const DEFAULT_PAGE_SIZE = 12;

export const APP_ROUTES = {
  HOME: "/",
  WELCOME: "/welcome",
  SHOP: "/shop",
  CATEGORIES: "/categories",
  RENT: "/rent",
  COLLECTIONS: "/collections",
  JOURNAL: "/journal",
  TRANSACTIONS: "/transactions",
  WISHLIST: "/wishlist",
  NOTIFICATIONS: "/notifications",
  ACCOUNT: "/account",
  ADMIN: "/admin",
  ABOUT: "/about",
  HELP: "/help",
  LOGIN: "/login",
  REGISTER: "/register",
} as const;

export * from "./admin";
export * from "./checkout";
