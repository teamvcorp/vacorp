import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getDb } from "@/lib/mongodb";

/**
 * Atlas keep-alive, called by a Vercel Cron Job (see vercel.json).
 *
 * Why: our MongoDB Atlas cluster is on the Free tier, and Atlas pauses Free
 * clusters "after 30 days of inactivity where there are zero connections to
 * the cluster". A paused cluster drops out of DNS and every Mongo-backed
 * feature (ledger, payroll, eligibility cache) fails — this happened on
 * 2026-12-06. Connecting on a schedule resets that clock; the tiny write
 * below also leaves a visible "last run" timestamp for troubleshooting.
 *
 * Schedule: 09:00 UTC on the 1st and 15th (Hobby crons fire somewhere in that
 * hour). Vercel does NOT retry failed runs, so one missed run leaves a gap of
 * up to ~31 days — right at Atlas's 30-day limit. If that's a concern, switch
 * vercel.json to weekly ("0 9 * * 1"); Hobby allows up to once a day.
 *
 * Security: Vercel sends `Authorization: Bearer <CRON_SECRET>` when the
 * CRON_SECRET env var is set. This route refuses everything else, and refuses
 * ALL requests if the secret isn't configured (fail closed), so it can't be
 * used by outsiders to hammer the database. Not under /admin, so proxy.ts
 * doesn't gate it — this check is the gate.
 */

type HeartbeatDoc = {
  _id: string;
  lastRunAt: Date;
  runs: number;
  source: string;
};

const HEARTBEAT_ID = "atlas-keepalive";

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  // Fail closed: no (or a trivially short) secret means nobody gets in.
  if (!secret || secret.length < 16) return false;

  const received = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  // Constant-time compare so response timing can't reveal the secret.
  // timingSafeEqual throws on unequal lengths, so check length first.
  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
}

// Vercel Cron invokes the path with an HTTP GET.
export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = await getDb();

    // Round-trip to the cluster (this is the "connection" Atlas counts).
    await db.command({ ping: 1 });

    // One fixed document, upserted — the collection never grows.
    const now = new Date();
    await db.collection<HeartbeatDoc>("system_heartbeat").updateOne(
      { _id: HEARTBEAT_ID },
      { $set: { lastRunAt: now, source: "vercel-cron" }, $inc: { runs: 1 } },
      { upsert: true }
    );

    return NextResponse.json({ ok: true, at: now.toISOString() });
  } catch (err) {
    // Shows in Vercel → Logs (search "[keepalive]"); don't leak details in
    // the response. A failure here is the early warning that Atlas is down.
    console.error("[keepalive] Atlas keep-alive failed", {
      name: err instanceof Error ? err.name : undefined,
      message: err instanceof Error ? err.message : String(err),
    });
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
