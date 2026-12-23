# NOMAD UI DESIGN BIBLE

## Volume 6 — Content Experience & Authentication (v1.0)

**Project:** Nomad Outdoor Gear Platform

**Document Type:** Core Pages — Content & Authentication

**Pages Included**

- Page 10 — Journal
- Page 11 — Journal Detail (Story)
- Page 12 — Login
- Page 13 — Register
- Page 14 — Splash / Welcome

**Reference mockups:** [Journal](../../../assets/mockups/journal.png), [Journal detail](../../../assets/mockups/journal%20detail.png), [Login and register](../../../assets/mockups/login%20register.png), [Splash screen](../../../assets/mockups/splash%20screen.png)

---

# Purpose

Commerce pages sell gear. Content pages sell the **reason** to own gear.

The Journal turns Nomad from a store into a community: guides teach beginners, stories inspire, gear reviews build trust, and every article quietly links back to the products used on the trail.

Authentication should feel like the start of an adventure, never like paperwork.

Principles for this volume:

- Photography leads, text supports.
- Reading comfort comes first (line length, spacing, contrast).
- Every story ends with a next step (related stories, featured gear, newsletter).
- Login and register take less than 30 seconds.

---

# PAGE 10 — JOURNAL

## Purpose

The Journal is the editorial home of Nomad: stories, guides, gear reviews, destinations, and tips.

It should feel like an outdoor magazine — calm, premium, and photo-driven.

## Layout

Desktop

```
---------------------------------------------------------------
Sidebar | Header (search · wishlist · notifications · cart)
        -------------------------------------------------------
        | Title + subtitle              | Newsletter card
        | Featured Story carousel       | Categories
        | Latest Stories (filters)      | Top Authors
        | Popular Topics                | Trending Now
        | Editor's Picks                |
---------------------------------------------------------------
        | Trust bar · Footer
---------------------------------------------------------------
```

Main column ≈ 75%, right rail ≈ 300px.

## Header

Title: **Journal**

Subtitle: *Stories, guides, and inspiration for every adventure.*

## Featured Story Carousel

- Full-width image card, 300–320px tall, radius 16px.
- Dark gradient from the left so white text stays readable.
- Badge: `FEATURED STORY` (or `EDITOR'S PICK`).
- Title in the condensed display font (uppercase).
- Excerpt (max 3 lines), author avatar, name, date, read time.
- Pagination dots bottom-right; auto-advances every 6 seconds; dots are buttons.

## Latest Stories

- Section title left, filter chips right: **All · Guides · Stories · Gear · Destinations**.
- Sort dropdown: Latest / Oldest / Longest reads.
- 4-column grid of Journal Cards, paginated.

Journal Card

- Image 4:3 with category badge (top-left).
- Title (2 lines), excerpt (2 lines).
- Author avatar + name, date · read time, bookmark icon.
- Whole card is clickable; hover lifts the card and zooms the image slightly.

## Popular Topics

Pill chips with an illustrated icon and article count:

Hiking · Camping · Backpacking · Photography · Survival · Destinations · Gear Reviews · Tips & Tricks

## Editor's Picks

Four landscape image tiles with the title over a dark gradient.

## Right Rail

1. **Newsletter** — "Find inspiration for your next adventure." Email field + Subscribe. Note: *No spam. Unsubscribe anytime.*
2. **Categories** — icon, name, article count, chevron. Clicking filters Latest Stories.
3. **Top Authors** — avatar, name, story count.
4. **Trending Now** — numbered list (01, 02, 03) of the most-read stories.

## Empty State

"No stories in this category yet." — shown inside the grid area, never a blank page.

---

# PAGE 11 — JOURNAL DETAIL (STORY)

## Purpose

A comfortable long-form reading experience that ends with clear next steps.

## Layout

```
---------------------------------------------------------------
Sidebar | Breadcrumb: Journal > Stories > Hiking > Title
        -------------------------------------------------------
        | Cover image (badge · save · read time) | About the Author
        | Title                                  | Related Stories
        | Excerpt                                | Gear Featured in This Story
        | Author · date · topic · location | Share | Newsletter
        | Article body                           |
        | CTA banner                             |
---------------------------------------------------------------
```

Article column max-width ≈ 720px (65–75 characters per line).

## Article Body Blocks

| Block     | Rendering                                                   |
| --------- | ----------------------------------------------------------- |
| Heading   | 20px semibold, extra space above                            |
| Paragraph | 15–16px, line-height 1.75                                   |
| Quote     | Surface-colored card with a quote icon                       |
| Image     | Wide image, radius 12px                                     |
| Gallery   | Row of 5 thumbnails                                         |

## Share

Copy link · X · Facebook — round outline buttons. Copying shows a toast "Link copied".

## Right Rail

- **About the Author** — large avatar, name, short bio.
- **Related Stories** — 3 items: thumbnail, category tag, title, read time; "View all stories".
- **Gear Featured in This Story** — product rows (image, name, sub-category, price) linking to Product Detail; "View all gear".
- **Get More Adventure Inspiration** — newsletter card.

## CTA Banner

"Planning Your Own Adventure?" — mountain mark, short text, button **Explore Guides**, photo fading in from the right.

---

# PAGE 12 — LOGIN

## Purpose

Return the explorer to what they were doing as fast as possible.

## Layout

Large rounded card centered on the deep-forest background:

```
-------------------------------------------------------------
| Photo panel (≈38%)           | Form panel (≈62%)          |
| Logo + tagline               | Welcome back!              |
|                              | Email · Password           |
| Quote                        | Forgot password?           |
| — Nomad Community            | [ Login ]                  |
|                              | or continue with           |
|                              | Google · Apple · Facebook  |
|                              | Don't have an account?     |
-------------------------------------------------------------
| Trust bar                                                  |
-------------------------------------------------------------
| Footer: logo · copyright · social                          |
-------------------------------------------------------------
```

On mobile the photo panel is hidden and the logo moves above the form.

## Form Rules

- Email field with mail icon; password field with lock icon and show/hide toggle.
- Inline validation under each field; server errors appear in one alert above the button.
- Primary button is full width, deep forest, with the mountain mark.
- After login, redirect to the page that required login (`?next=`), otherwise Home.
- Social buttons are outlined; if a provider is not available yet, show an honest "coming soon" toast.

## Copy

- Title: **Welcome back!**
- Subtitle: *Login to your Nomad account and continue your adventure.*
- Quote: *"The journey of a thousand miles begins with the right gear."*

---

# PAGE 13 — REGISTER

## Fields

1. Full name (user icon)
2. Email address (mail icon)
3. Password (lock icon, show/hide) + **password strength meter** (4 segments: Weak · Medium · Strong · Very strong)
4. Confirm password
5. Checkbox: *I agree to the Terms of Service and Privacy Policy* (required)

Button: **Create Account** (mountain mark). Below: social buttons and "Already have an account? Login".

## Validation

| Field            | Rule                                  |
| ---------------- | ------------------------------------- |
| Full name        | At least 2 characters                 |
| Email            | Valid format, not already registered  |
| Password         | At least 8 characters                 |
| Confirm password | Must match password                   |
| Terms            | Must be checked                       |

## Copy

- Title: **Create your account**
- Subtitle: *Join Nomad and gear up for your next adventure.*
- Photo panel text: *Gear up. Step out. Discover more.* — Nomad Community
- After success: welcome toast mentioning the first-order code.

---

# PAGE 14 — SPLASH / WELCOME

## Layout

- Full-bleed hero photo (explorer, tent, mountain lake at golden hour).
- Left panel (≈290px, deep forest, slightly translucent): centered logo, three pillars (**Explore**, **Prepare**, **Adventure**) with round icons, quote card at the bottom.
- Top-right: theme dropdown (Light / Dark).
- Hero text: **GEAR FOR THE JOURNEY** (condensed display, very large), supporting line, buttons **Explore Gear** (filled) and **Discover Stories** (outlined, glass).
- Bottom: "Scroll to explore" mouse indicator, divider, copyright, social icons.

---

# Shared Components

| Component         | Used in                         |
| ----------------- | ------------------------------- |
| Journal Card      | Journal, Related Stories        |
| Featured Carousel | Journal                         |
| Author Line       | Journal Card, Featured, Detail  |
| Newsletter Form   | Journal rail, Detail rail, Footer |
| Share Buttons     | Journal Detail                  |
| Auth Shell        | Login, Register                 |
| Trust Bar         | Every page                      |

---

# Motion

- Featured carousel: cross-fade 700ms.
- Cards: lift 2px + image zoom 4–5% on hover (300–500ms ease-out).
- Form errors fade in; never shake.
- Respect `prefers-reduced-motion`.

---

# Accessibility

- Carousel dots are labeled buttons; the active dot uses `aria-current`.
- Every input has a visible label; errors use `role="alert"`.
- Password toggle has an accessible name ("Show password" / "Hide password").
- Text over photos always sits on a gradient with at least 4.5:1 contrast.

---

# Responsive

| Breakpoint | Journal                        | Auth                     |
| ---------- | ------------------------------ | ------------------------ |
| ≥ 1280px   | Main + right rail              | Photo + form             |
| 768–1279px | Rail moves below main content  | Photo + form             |
| < 768px    | 2-column cards, stacked rail   | Form only, logo on top   |
