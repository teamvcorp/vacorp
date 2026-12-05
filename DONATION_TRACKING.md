# Donation tracking — UTM attribution & analytics

**Who this is for:** whoever builds campaign links, reads results, or changes `/donate`.
Added on branch `feat/donation-tracking` (2026-12-05) for the year-end campaign,
**Dec 9–31, 2026, campaign code `ye26`.**

---

## How it works (one paragraph)

A campaign link like `/donate?utm_source=email&utm_medium=email&utm_campaign=ye26&utm_content=e1`
lands on `/donate`. Vercel Web Analytics counts the visit. When the donor clicks
**Donate**, the form reads the four `utm_*` tags from the URL and posts them to
`/api/donate`. The server keeps only valid tags and copies them onto **three Stripe
objects**: the Checkout Session, plus the PaymentIntent (one-time) or the
Subscription (monthly). Every gift, and every monthly renewal, then carries its source.

| Piece | File |
|---|---|
| Validator (server gate) + URL reader | `lib/donationAttribution.ts` |
| Reads tags at click time, sends as `utm` | `app/donate/DonateForm.tsx` |
| Validates, writes Stripe metadata, generic errors | `app/api/donate/route.ts` |
| Vercel Web Analytics `<Analytics />` | `app/layout.tsx` |

## Building campaign links

Only **letters, digits, `.` `_` `-`**, max **100** characters per value. Anything else
(spaces, `&`, `%20`, emoji, `<`) is **silently dropped** and the gift is still taken, but
it loses that tag. Use lowercase and stick to these values:

| Channel | utm_source | utm_medium | utm_content (examples) |
|---|---|---|---|
| Email | `email` | `email` | `e1`, `e2`, `e3-lastcall` |
| Social post | `facebook` / `instagram` / `linkedin` | `social` | `post-dec12` |
| Paid ad | `facebook` / `google` | `paid` | `ad-video-a` |
| Text message | `sms` | `sms` | `t1` |
| Booth / QR code | `booth` | `qr` | `booth-market-dec14` |

Always `utm_campaign=ye26`. Example:
`https://www.thevacorp.com/donate?utm_source=sms&utm_medium=sms&utm_campaign=ye26&utm_content=t1`

## Reading results

**Stripe:** the gift carries `metadata.utm_source`, `utm_medium`, `utm_campaign`, `utm_content`
(and `kind=donation`):
- One-time gift → the **PaymentIntent** (Dashboard → Payments → open payment → Metadata).
- Monthly → the **Subscription** (Dashboard → Subscriptions), so each renewal invoice traces back.
- Both → the **Checkout Session** (also has `recurring` and `donor_name`).
- Search API (read-only), e.g. all ye26 one-time gifts:
  `stripe.paymentIntents.search({ query: "metadata['utm_campaign']:'ye26'" })`,
  and the same query on `stripe.subscriptions.search`.

**Vercel Web Analytics:** page views of `/donate` with their query tags. It doesn't
collect in local dev, only on Vercel deployments, and only after it's enabled (below).
Whether the dashboard shows a UTM breakdown depends on the plan; check the Analytics
page after enabling. **Stripe metadata is the record of who gave because of what.**
Analytics shows visits, including people who didn't give.

## One-time setup (not done by code)

1. **Enable Web Analytics:** Vercel → project **vacorp** → **Analytics** → **Enable**. It
   takes effect on the next deployment, which adds Vercel's `/_vercel/insights/*` routes.
2. **Hobby plan limit:** 50,000 events/month, shared across all projects on the team.
   Collection **pauses** when it runs out (after a 3-day grace period); there's no
   overage billing on Hobby.

## Security notes

- **Never trust the client:** the browser sends raw tags; `sanitizeUtm` on the server is
  the only gate (allow-list of 4 keys, own properties only, strict regex, length cap).
- **No raw Stripe errors to the browser:** the route logs `type/code/requestId/message`
  server-side (Vercel → Logs, search `[donate]`) and returns
  "Could not start checkout. Please try again."
- **MAX_DOLLARS = $100,000** stays as a fraud guard; over it, donors are pointed to
  `CONTACT_EMAIL` (lib/site.ts) for large, stock and donor-advised-fund (DAF) gifts.
- **No cookies or ad pixels:** no Meta Pixel or Google Ads tags. Vercel Analytics uses
  no third-party cookies (it uses a request hash, discarded after 24 hours).

### Rate limiting: `/api/donate` has none (as of 2026-12-05)

The endpoint is public and each call creates a Stripe Checkout Session. Options, cheapest first:
1. **Vercel WAF rate-limit rule (recommended, available on Hobby):** Vercel → vacorp →
   Firewall → Configure → **+ New Rule**. If **Request Path Equals `/api/donate`**, then
   **Rate Limit**, Fixed Window **60s**, **10** requests, key **IP**, action **429**.
   Save → Review → **Publish**. Hobby gets 1 rate-limit rule per project (out of 3 custom
   rules) and 1,000,000 allowed requests included. Counters are per region.
2. Don't use in-memory counters in the route: serverless instances don't share memory,
   so they don't really limit anything.
3. Hosted limiters (e.g. Upstash) work, but they're another paid/third-party service.
   Not added.

## Verifying in Stripe test mode

Needs a **test** key (`sk_test_...`) in `.env.local`. Never use a live key for this.
1. `npm run dev`, open `/donate?utm_source=test&utm_campaign=ye26`, donate with card
   `4242 4242 4242 4242`, any future date, any CVC.
2. Read the metadata (read-only), from the session id in the success URL:
   ```bash
   node -e "const S=require('stripe');const k=process.env.STRIPE_SECRET_KEY;if(!k?.startsWith('sk_test_'))throw new Error('test key only');new S(k).checkout.sessions.retrieve(process.argv[1],{expand:['payment_intent','subscription']}).then(s=>console.log({session:s.metadata,payment_intent:s.payment_intent?.metadata,subscription:s.subscription?.metadata}))" cs_test_...
   ```
   (Load the key first, e.g. PowerShell: `$env:STRIPE_SECRET_KEY = (sls '^STRIPE_SECRET_KEY=(.*)' .env.local).Matches.Groups[1].Value`.)
   Note: in payment mode Stripe creates the PaymentIntent only when the donor pays, so
   `payment_intent` is empty until the test payment completes.

## Doc sources (fetched 2026-12-05)

- Vercel Analytics quickstart: https://vercel.com/docs/analytics/quickstart. App Router
  import is `@vercel/analytics/next` (`/react` is for plain React); render `<Analytics />`
  in the root layout's `<body>`. The installed v2.0.1 `exports` include `./next`.
- Limits/pricing: https://vercel.com/docs/analytics/limits-and-pricing. Privacy:
  https://vercel.com/docs/analytics/privacy-policy.
- Next.js `useSearchParams`: https://nextjs.org/docs/app/api-reference/functions/use-search-params.
  On a static route, a production build fails without a `<Suspense>` boundary ("Missing
  Suspense boundary with useSearchParams"), and the fallback is what gets prerendered.
  That's why the form reads `window.location.search` in the click handler instead.
- Vercel WAF rate limiting: https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting
- Next 16.1.1 doesn't ship docs in `node_modules/next/dist/docs/`; use the URLs above.
