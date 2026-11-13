// Central site config used for SEO (canonical URLs, sitemap, OG, JSON-LD).
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.thevacorp.com"
).replace(/\/$/, "");

export const SITE_NAME = "VA Corp";

export const SITE_TAGLINE =
  "Equality & Sustainability in Housing, Education & Healthcare";

export const SITE_DESCRIPTION =
  "VA Corp is a non-profit educational organization advancing equality and sustainability across housing, education, and healthcare — building living-systems initiatives that regenerate communities and grow future leaders.";

export const CONTACT_EMAIL = "teamvcorp@thevacorp.com";

// Sister programs in the VA Corp network. Surfaced as subOrganizations +
// sameAs in structured data, and as dofollow cross-links in the footer for SEO.
// This is the parent hub, so VA Corp itself is intentionally NOT listed here.
// Keep in sync with SEO-BACKLINKS.md here AND with the program sites' own lists
// (edynsgate: lib/sister-programs.ts + SISTER-APPS.md). Bare-domain URLs except
// Edynsgate and Grantify (www.).
// 2026-11-12: Yotae replaced The Good Deed; Black Belt Parenting removed
// (app.fyht4.com returns 404) — matching edynsgate commit 953e9e5.
export const PROGRAMS = [
  { name: "Edynsgate", url: "https://www.edynsgate.com", focus: "Housing" },
  { name: "Homeschool+", url: "https://homeschool-plus.com", focus: "Education" },
  { name: "RallyUp", url: "https://rallyup.us", focus: "Healthcare & debt relief" },
  { name: "Yotae", url: "https://yotae.life", focus: "Family Coaching" },
  { name: "Spirit of Santa", url: "https://spiritofsanta.com", focus: "Positive Behavior" },
  { name: "Grantify", url: "https://www.getgrantify.com", focus: "Grants & Funding" },
];
