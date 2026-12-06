# Operations notes

**Who this is for:** whoever keeps vacorp running: scheduled jobs, the database, and
what to check when something breaks.

---

## Atlas keep-alive cron

**Why it exists:** our MongoDB Atlas cluster (`atlas-cinnabar-bell`, connected through
the Vercel Marketplace) is on the **Free** tier. Atlas pauses Free clusters "after 30 days
of inactivity where there are zero connections to the cluster." A paused cluster drops
out of DNS, and every Mongo-backed feature fails (ledger, payroll, receipts,
instant-payout eligibility cache) with
`querySrv ENOTFOUND _mongodb._tcp.atlas-cinnabar-bell…`. This happened on 2026-12-06.

**What runs:**

| | |
|---|---|
| Schedule | `vercel.json`: `0 9 1,15 * *`, i.e. 09:00 UTC on the 1st and 15th (Hobby fires somewhere in that hour) |
| Route | `GET /api/cron/keepalive` (`app/api/cron/keepalive/route.ts`) |
| Auth | `Authorization: Bearer $CRON_SECRET`. Vercel adds it automatically. Every other request gets 401, and all requests are refused if `CRON_SECRET` is unset |
| Effect | `ping`, then upsert ONE doc in `system_heartbeat` (`_id: "atlas-keepalive"`, `lastRunAt`, `runs`) |
| Secret | `CRON_SECRET` in Vercel: Sensitive, **Production only** (added 2026-12-06) |

**Checking it:** Vercel → vacorp → **Settings → Cron Jobs** shows the job and a **Run**
button to trigger it now. Logs: Vercel → Logs, search `[keepalive]`. In the database,
`system_heartbeat.lastRunAt` should never be more than ~16 days old.

**Limits to know** (Vercel Hobby):
- Runs on **production deployments only**, at most once per day, with timing anywhere
  in the scheduled hour, always in UTC.
- **Failed runs are not retried.** With the 1st/15th schedule, one missed run leaves a
  gap of up to ~31 days, which is at Atlas's 30-day limit. For more margin, change the
  schedule to weekly (`0 9 * * 1`).
- Vercel labels Cron Jobs a legacy feature that will migrate to "Schedules". Recheck
  this setup if Vercel announces the migration.

**Lasting fix:** a Flex or paid cluster doesn't need this. Free-tier pausing is the
underlying risk, and Accounting and Payroll data live there.

**If it pauses anyway:** Vercel → Storage → atlas-cinnabar-bell → open in Atlas →
**Resume**. The connection string is unchanged, so no redeploy is needed. Then re-enter
anything that failed while it was down (for example, ledger debts for transfers sent
during the outage).

## Sources (fetched 2026-12-06)

- Vercel Cron Jobs: https://vercel.com/docs/cron-jobs. Invoked by HTTP GET on the production URL; schedules are UTC.
- Managing crons and `CRON_SECRET`: https://vercel.com/docs/cron-jobs/manage-cron-jobs. Sent as `Authorization: Bearer …`; use at least 16 random characters; jobs must handle missed and duplicate runs.
- Hobby limits: https://vercel.com/docs/cron-jobs/usage-and-pricing. 100 jobs, once per day minimum, ±59 min precision.
- Atlas Free limits: https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/. Auto-pause after 30 days with zero connections; "may deactivate idle Free clusters as per the Terms of Service."
