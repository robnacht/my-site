import Link from "next/link";
import { profile } from "@/profile";
import { Guestbook } from "@/components/Guestbook";

/**
 * Your home page. It's already personalized: everything here reads from
 * src/profile.ts. The "portfolio of decision services" section below is the
 * scaffold the course expects: each lane's challenge fills in one slot.
 */

const SERVICES = [
  {
    lane: 2,
    title: "Reasoning & Uncertainty",
    href: "/reasoning",
    blurb: "Audits syllogisms, updates on base rates, reads Bernoulli businesses.",
  },
  {
    lane: 3,
    title: "Decision Simulator",
    href: "/simulator",
    blurb: "Simulates investment games and recommends the growth-optimal stake.",
  },
  {
    lane: 4,
    title: "Causality Audit",
    href: "/causality",
    blurb: "Tells forks from pipes from colliders, and when to stratify.",
  },
  {
    lane: 5,
    title: "Capstone: Live Decision Service",
    href: "/capstone",
    blurb: "A full advocacy report on a real decision domain, backed by data.",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-lg border border-line px-6 py-6">
        <div aria-hidden className="pointer-events-none absolute inset-y-[-30%] right-0 z-0 w-64">
          <span className="absolute top-[-8%] right-4 h-[130%] w-10 origin-center rotate-[32deg] bg-[#8faf86]/55" />
          <span className="absolute top-[6%] right-16 h-[105%] w-7 origin-center -rotate-[22deg] bg-[#7d9e74]/50" />
          <span className="absolute right-0 bottom-[-12%] h-[78%] w-12 origin-bottom rotate-[52deg] bg-[#a8c4a0]/60" />
        </div>
        <div className="relative z-10">
          <h1 className="text-5xl font-bold">
            <Link href="/about">{profile.displayName}</Link>
          </h1>
          <p className="mt-3 text-sm font-semibold uppercase tracking-[0.2em] text-accent">
            {profile.tagline}
          </p>
          <p className="mt-5 text-lg text-ink">{profile.bio}</p>
        </div>
      </div>

      {/* ── Portfolio of decision services ───────────────────────────── */}
      <section className="mt-14">
        <h2 className="text-center text-2xl font-bold capitalize underline">
          Portfolio of Decision Services
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {SERVICES.map((s) => (
            <li key={s.lane} className="rounded-xl border border-line bg-surface p-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                Lane {s.lane}
              </p>
              <h3 className="mt-1 font-bold">
                <Link href={s.href} className="transition hover:text-accent">
                  {s.title}
                </Link>
              </h3>
              <p className="mt-1.5 text-sm text-muted">{s.blurb}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Guestbook: the live database round-trip ──────────────────── */}
      <section className="mt-14">
        <h2 className="text-2xl font-bold">Guestbook</h2>
        <p className="mt-2 max-w-prose text-muted">
          Signed entries live in my own database: proof this site does a real round-trip.
        </p>
        <Guestbook />
      </section>
    </main>
  );
}
