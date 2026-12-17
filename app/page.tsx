import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/app/components/SiteHeader";
import SiteFooter from "@/app/components/SiteFooter";

const initiatives = [
  {
    tag: "Housing",
    title: "Dignified, Sustainable Homes",
    body: "Designing and supporting living spaces that are affordable, resilient, and built to regenerate the communities around them — not just shelter people, but help them thrive.",
    accent: "from-emerald-500/20 to-emerald-500/0",
    dot: "bg-emerald-400",
    href: "https://edynsgate.com",
    program: "Edynsgate",
  },
  {
    tag: "Education",
    title: "Learning as a Living System",
    body: "Real-world, future-ready education that adapts to each learner. We treat knowledge like an ecosystem — collaborative, hands-on, and rooted in equity for every student.",
    accent: "from-blue-500/20 to-blue-500/0",
    dot: "bg-blue-400",
    href: "https://homeschool-plus.com",
    program: "Homeschool+",
  },
  {
    // Was "Healthcare" until 2026-12-05 — VA Corp makes no healthcare claims.
    // Copy paraphrases rallyup.us (round-ups toward debt); don't overclaim.
    tag: "Debt Relief",
    title: "Small Change, Lighter Debt",
    body: "Everyday spending, put to work. RallyUp rounds up card purchases and puts the spare change toward paying down debt — small, steady steps that give families room to breathe.",
    accent: "from-violet-500/20 to-violet-500/0",
    dot: "bg-violet-400",
    href: "https://rallyup.us",
    program: "RallyUp",
  },
];

const youthPrograms = [
  {
    // Replaced The Good Deed (2026-11-12). Teal accent keeps every card's
    // color distinct. Copy paraphrases yotae.life — don't overclaim.
    tag: "Family Coaching",
    title: "Calm Meets Confidence",
    body: "Yotae balances the calm of yoga with the confidence of taekwondo, then turns both into coaching the whole family can use every day — so kids grow focused and self-assured alongside the people raising them.",
    accent: "from-teal-500/20 to-teal-500/0",
    dot: "bg-teal-400",
    href: "https://yotae.life",
    program: "Yotae",
  },
  {
    tag: "Positive Behavior",
    title: "Kindness, Rewarded",
    body: "Kids earn points for good deeds and positive behavior, redeemable for real holiday gifts from Santa — encouraging generosity over consumption while easing the financial burden on parents.",
    accent: "from-rose-500/20 to-rose-500/0",
    dot: "bg-rose-400",
    href: "https://spiritofsanta.com",
    program: "Spirit of Santa",
  },
  {
    // Added 2026-12-16. Edynsgate is a housing program (also in "What We Do"),
    // so this card is about its Effort Exchange — earning stability through
    // work — NOT a youth program it doesn't run. Copy paraphrases edynsgate's
    // own home page; don't overclaim. Amber = this section's eyebrow color,
    // unused by any other card since The Good Deed was removed.
    tag: "Earned Opportunity",
    title: "Work That Builds a Future",
    body: "Through Edynsgate's Effort Exchange, 35 hours of work a week fully covers rent and utilities — and renters elsewhere can get help with rent and saving for a car. Responsibility, rewarded with stability.",
    accent: "from-amber-500/20 to-amber-500/0",
    dot: "bg-amber-400",
    href: "https://www.edynsgate.com",
    program: "Edynsgate",
  },
  {
    // Added 2026-12-16. RallyUp is the Debt Relief pillar (also in "What We
    // Do"); here the angle is the habit it builds. Paraphrases rallyup.us
    // (round-ups toward debt) — no youth/health claims. Violet matches its
    // "What We Do" card.
    tag: "Financial Habits",
    title: "Every Purchase, a Step Forward",
    body: "RallyUp rounds up everyday card purchases and puts the spare change toward paying down debt — turning small, steady choices into habits that build real financial freedom.",
    accent: "from-violet-500/20 to-violet-500/0",
    dot: "bg-violet-400",
    href: "https://rallyup.us",
    program: "RallyUp",
  },
];

const principles = [
  {
    title: "Equality by design",
    body: "Every initiative starts from the question: who is being left out — and how do we build them in from the ground up?",
  },
  {
    title: "Sustainable by nature",
    body: "We model our work on living systems: regenerative, interdependent, and built to last beyond any single program.",
  },
  {
    title: "Community-powered",
    body: "Lasting change is grown, not imposed. We partner with the people we serve and measure success by their flourishing.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <SiteHeader />

      {/* Hero */}
      <section
        id="top"
        className="relative overflow-hidden bg-linear-to-br from-slate-900 via-slate-800 to-slate-900"
      >
        <div className="pointer-events-none absolute inset-0 opacity-40">
          <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
          <div className="absolute right-0 top-1/3 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
        </div>

        <div className="relative mx-auto flex max-w-6xl flex-col items-center px-6 py-24 text-center md:py-32">
          <Image
            src="/images/vaLogoRevamp.png"
            alt="VA Corp Logo"
            width={130}
            height={130}
            priority
            className="mb-8 drop-shadow-2xl"
          />
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-slate-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Non-profit · Educational · Mission-driven
          </span>
          <h1 className="max-w-4xl text-balance text-5xl font-bold leading-tight tracking-tight text-white md:text-7xl">
            Living systems for a{" "}
            <span className="bg-linear-to-r from-emerald-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">
              more equal, sustainable
            </span>{" "}
            world.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-300 md:text-xl">
            VA Corp is a non-profit educational organization advancing equality
            and sustainability across housing, education, and debt relief — by
            building initiatives that grow and adapt like the living systems
            they serve.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/donate"
              className="rounded-full bg-emerald-600 px-7 py-3 text-base font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500"
            >
              Donate
            </Link>
            <a
              href="#initiatives"
              className="rounded-full border border-white/15 bg-white/5 px-7 py-3 text-base font-semibold text-white transition hover:bg-white/10"
            >
              Explore our work
            </a>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section id="mission" className="mx-auto max-w-4xl px-6 py-24 text-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-400">
          Our Mission
        </p>
        <h2 className="text-balance text-3xl font-bold leading-snug text-white md:text-4xl">
          We believe the systems that shape our lives — where we live, how we
          learn, the debt we carry — should work for{" "}
          <span className="text-emerald-400">everyone</span>.
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
          So we build them differently. Treating housing, education, and
          debt relief as interconnected living systems, VA Corp designs
          initiatives that are equitable by design and sustainable by nature —
          so communities don&apos;t just survive, they regenerate.
        </p>
      </section>

      {/* Initiatives */}
      <section id="initiatives" className="bg-slate-900/40 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-14 text-center">
            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-400">
              What We Do
            </p>
            <h2 className="text-3xl font-bold text-white md:text-4xl">
              Three initiatives, built as one system
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-400">
              Housing, education, and debt aren&apos;t separate problems —
              each one is designed to reinforce the other two, with equality and
              sustainability woven through all of them.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {initiatives.map((it) => (
              <a
                key={it.tag}
                href={it.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-linear-to-b ${it.accent} p-8 transition hover:-translate-y-1 hover:border-white/20`}
              >
                <div className="mb-5 flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${it.dot}`} />
                  <span className="text-xs font-semibold uppercase tracking-widest text-slate-300">
                    {it.tag}
                  </span>
                </div>
                <h3 className="mb-3 text-xl font-bold text-white">
                  {it.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-400">
                  {it.body}
                </p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                  Visit {it.program}
                  <span className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Youth leadership programs */}
      <section id="leaders" className="mx-auto max-w-6xl px-6 py-24">
        <div className="mb-14 text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-amber-400">
            Future Leaders
          </p>
          {/* Broadened 2026-12-16: the section now covers kids (Spirit of
              Santa), families (Yotae) and adults (Edynsgate, RallyUp), so it
              no longer claims to be youth-only. The #leaders anchor is kept. */}
          <h2 className="text-3xl font-bold text-white md:text-4xl">
            Building leaders at every stage of life
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-slate-400">
            Lasting change needs people to carry it forward. Through hands-on
            programs for kids, families, and adults, we reward character,
            responsibility, and steady progress — so leadership grows at home,
            at work, and in the community.
          </p>
        </div>
        {/* Four programs → a 2×2 grid on tablet/desktop (four across would
            squeeze the card text); stacks to one column on mobile. */}
        <div className="grid gap-6 md:grid-cols-2">
          {youthPrograms.map((it) => (
            <a
              key={it.tag}
              href={it.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-linear-to-b ${it.accent} p-8 transition hover:-translate-y-1 hover:border-white/20`}
            >
              <div className="mb-5 flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${it.dot}`} />
                <span className="text-xs font-semibold uppercase tracking-widest text-slate-300">
                  {it.tag}
                </span>
              </div>
              <h3 className="mb-3 text-xl font-bold text-white">{it.title}</h3>
              <p className="text-sm leading-relaxed text-slate-400">
                {it.body}
              </p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                Visit {it.program}
                <span className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Approach */}
      <section id="approach" className="mx-auto max-w-6xl px-6 py-24">
        <div className="mb-14 text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-400">
            Our Approach
          </p>
          <h2 className="text-3xl font-bold text-white md:text-4xl">
            Why &ldquo;living systems&rdquo;?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-slate-400">
            Healthy ecosystems aren&apos;t built and abandoned — they adapt,
            share resources, and renew themselves. We bring that same logic to
            social change, powering platforms like{" "}
            <a
              href="https://edynsgate.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-blue-300 underline-offset-4 transition hover:text-blue-200 hover:underline"
            >
              Edynsgate
            </a>{" "}
            — our life-systems platform connecting housing, opportunity, and
            community.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {principles.map((p, i) => (
            <div
              key={p.title}
              className="rounded-2xl border border-white/10 bg-white/2 p-8"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-blue-600/20 text-sm font-bold text-blue-300">
                {i + 1}
              </div>
              <h3 className="mb-2 text-lg font-bold text-white">{p.title}</h3>
              <p className="text-sm leading-relaxed text-slate-400">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Get Involved CTA */}
      <section id="involved" className="px-6 pb-24">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-blue-600/20 via-emerald-600/10 to-violet-600/20 px-8 py-16 text-center">
          <div className="pointer-events-none absolute inset-0 opacity-40">
            <div className="absolute left-1/4 top-0 h-48 w-48 rounded-full bg-blue-500/20 blur-3xl" />
            <div className="absolute bottom-0 right-1/4 h-48 w-48 rounded-full bg-emerald-500/20 blur-3xl" />
          </div>
          <div className="relative">
            <h2 className="text-balance text-3xl font-bold text-white md:text-4xl">
              Help us build systems that give back.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-slate-300">
              Whether you want to partner, volunteer, or support our work — there
              is a place for you in this movement.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/donate"
                className="rounded-full bg-emerald-600 px-7 py-3 text-base font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500"
              >
                Donate
              </Link>
              <Link
                href="/contact"
                className="rounded-full border border-white/20 bg-white/5 px-7 py-3 text-base font-semibold text-white transition hover:bg-white/10"
              >
                Partner or volunteer
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
