import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { CONTACT_EMAIL } from "@/lib/site";
import { sanitizeUtm } from "@/lib/donationAttribution";

type DonateBody = {
  amount?: unknown; // major units (dollars)
  recurring?: unknown; // boolean -> monthly
  name?: unknown;
  email?: unknown;
  utm?: unknown; // campaign tags from the landing URL — untrusted, see sanitizeUtm
};

// Stripe rejects metadata values over 500 chars, which would fail the whole
// checkout — so a very long name is trimmed rather than breaking the gift.
const METADATA_VALUE_MAX = 500;

// Reasonable guardrails for a public donation endpoint.
const MIN_DOLLARS = 1;
const MAX_DOLLARS = 100000;

function getOrigin(request: Request): string {
  const explicit = process.env.NEXT_PUBLIC_BASE_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  const origin = request.headers.get("origin");
  if (origin) return origin;

  const host = request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? "http";
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

export async function POST(request: Request) {
  let body: DonateBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const recurring = body.recurring === true;
  const amountMajor =
    typeof body.amount === "number"
      ? body.amount
      : typeof body.amount === "string"
        ? Number(body.amount)
        : NaN;

  if (!Number.isFinite(amountMajor) || amountMajor < MIN_DOLLARS) {
    return NextResponse.json(
      { error: `Please enter an amount of at least $${MIN_DOLLARS}.` },
      { status: 400 }
    );
  }
  if (amountMajor > MAX_DOLLARS) {
    // MAX_DOLLARS stays as a fraud guard (a stolen card can't be run for an
    // enormous "gift"), but real major donors get a warm, specific next step
    // instead of a dead end. The address comes from lib/site.ts so it is only
    // defined in one place.
    return NextResponse.json(
      {
        error: `For gifts over $${MAX_DOLLARS.toLocaleString("en-US")}, or gifts of stock or from a donor-advised fund, email ${CONTACT_EMAIL} and we'll set it up.`,
      },
      { status: 400 }
    );
  }

  const amountMinor = Math.round(amountMajor * 100);
  if (Math.abs(amountMajor * 100 - amountMinor) > 1e-6) {
    return NextResponse.json(
      { error: "Amount can have at most 2 decimal places." },
      { status: 400 }
    );
  }

  const email =
    typeof body.email === "string" && body.email.trim()
      ? body.email.trim()
      : undefined;
  const name =
    typeof body.name === "string" && body.name.trim()
      ? body.name.trim()
      : undefined;

  // Campaign attribution. The browser sent whatever was in the page URL; only
  // known utm_* keys with short, plain-token values survive (see
  // lib/donationAttribution.ts). Everything else is dropped silently — a bad
  // tag never blocks a gift.
  const utm = sanitizeUtm(body.utm);

  // The same tags go on three Stripe objects so the source is never lost:
  //  - the Checkout Session (what the success page and Dashboard session view show),
  //  - the PaymentIntent for a one-time gift (shows on the payment itself), or
  //  - the Subscription for a monthly gift (so every renewal invoice can be
  //    traced back to the campaign that started it).
  const attribution = { kind: "donation", ...utm };

  const origin = getOrigin(request);

  // If the donor backs out of Checkout, send them back to /donate WITH their
  // tags so a second attempt is still attributed. Safe to put in a URL: every
  // value already passed the [A-Za-z0-9._-] check.
  const cancelParams = new URLSearchParams({ canceled: "1", ...utm });

  try {
    const session = await stripe.checkout.sessions.create({
      mode: recurring ? "subscription" : "payment",
      // "donate" tweaks the Checkout button copy; only valid in payment mode.
      ...(recurring ? {} : { submit_type: "donate" as const }),
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: amountMinor,
            product_data: {
              name: recurring
                ? "Monthly donation to VA Corp"
                : "Donation to VA Corp",
              description:
                "Supporting equality & sustainability in housing, education, and debt relief.",
            },
            ...(recurring
              ? { recurring: { interval: "month" as const } }
              : {}),
          },
        },
      ],
      ...(email ? { customer_email: email } : {}),
      metadata: {
        ...attribution,
        recurring: String(recurring),
        donor_name: (name ?? "").slice(0, METADATA_VALUE_MAX),
      },
      // payment_intent_data is only allowed in payment mode, and
      // subscription_data only in subscription mode — pick one.
      ...(recurring
        ? { subscription_data: { metadata: attribution } }
        : { payment_intent_data: { metadata: attribution } }),
      success_url: `${origin}/donate/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/donate?${cancelParams.toString()}`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    // Log the real reason server-side (Vercel → Logs) but never send Stripe's
    // raw message to the browser: it can reveal account configuration and
    // helps anyone probing the endpoint. The donor just needs a retry prompt.
    const e = err as { type?: string; code?: string; requestId?: string; message?: string };
    console.error("[donate] Checkout session create failed", {
      type: e?.type,
      code: e?.code,
      requestId: e?.requestId,
      message: e?.message ?? String(err),
    });
    return NextResponse.json(
      { error: "Could not start checkout. Please try again." },
      { status: 502 }
    );
  }
}
