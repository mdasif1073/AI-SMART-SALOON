"use client";

import {
  Bell,
  CalendarDays,
  Camera,
  Check,
  ChevronRight,
  Droplets,
  Eye,
  Gem,
  Heart,
  History,
  Scissors,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UserRound,
  Wand2
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type Insight = {
  icon: React.ElementType;
  title: string;
  rows: { label: string; value: string }[];
  glow: string;
};

const insights: Insight[] = [
  {
    icon: Eye,
    title: "Face Analysis",
    glow: "from-neon-rose/30 to-neon-gold/10",
    rows: [
      { label: "Face Shape", value: "Oval" },
      { label: "Jawline", value: "Soft Defined" },
      { label: "Symmetry", value: "94%" }
    ]
  },
  {
    icon: Droplets,
    title: "Skin Analysis",
    glow: "from-neon-cyan/25 to-neon-violet/10",
    rows: [
      { label: "Acne", value: "Mild" },
      { label: "Hydration", value: "Good" },
      { label: "Pigmentation", value: "Low" }
    ]
  },
  {
    icon: Scissors,
    title: "Hair Analysis",
    glow: "from-neon-violet/30 to-neon-rose/10",
    rows: [
      { label: "Hair Type", value: "Wavy / Thick" },
      { label: "Frizz Level", value: "Medium" },
      { label: "Volume", value: "High" }
    ]
  }
];

const hairstyles = [
  { name: "Layer Cut", tone: "from-[#342536] via-[#ad6d83] to-[#ffd0bd]", match: "96%" },
  { name: "Soft Wolf Cut", tone: "from-[#1f3144] via-[#7f6ff0] to-[#ffc3da]", match: "91%" },
  { name: "Gloss Bob", tone: "from-[#2b2020] via-[#d8a46c] to-[#fff2dc]", match: "89%" }
];

const services = ["Hair Spa", "Keratin Treatment", "Luxury Facial"];

const products = [
  {
    name: "Rose Quartz Repair Serum",
    reason: "Best for dry and frizzy hair",
    score: "92%",
    tone: "from-[#3d1c32] via-[#f6a6b8] to-[#f9d9cc]"
  },
  {
    name: "Hydra Silk Night Mask",
    reason: "Improves glow and hydration",
    score: "88%",
    tone: "from-[#133640] via-[#61f3ff] to-[#dffcff]"
  },
  {
    name: "Violet Gloss Conditioner",
    reason: "Controls brassiness and dullness",
    score: "90%",
    tone: "from-[#271b47] via-[#9e7bff] to-[#f0d9ff]"
  }
];

const visits = [
  { date: "Apr 24, 2026", service: "Hair Spa + Trim", points: 1280 },
  { date: "Mar 12, 2026", service: "Keratin Treatment", points: 1090 },
  { date: "Jan 28, 2026", service: "Hydra Facial", points: 860 },
  { date: "Dec 18, 2025", service: "Global Color Gloss", points: 740 }
];

function useClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return useMemo(() => {
    if (!now) {
      return { date: "Loading date", time: "--:--" };
    }

    return {
      date: new Intl.DateTimeFormat("en", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
      }).format(now),
      time: new Intl.DateTimeFormat("en", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }).format(now)
    };
  }, [now]);
}

function IconButton({
  label,
  children
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      aria-label={label}
      title={label}
      className="grid h-11 w-11 place-items-center rounded-full border border-white/12 bg-white/[0.06] text-white/80 shadow-cyan transition hover:border-neon-cyan/60 hover:text-white"
    >
      {children}
    </button>
  );
}

function ParticleField() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 18 }).map((_, index) => (
        <span
          key={index}
          className="float-particle absolute h-1.5 w-1.5 rounded-full bg-white/70 shadow-[0_0_16px_rgba(255,255,255,.8)]"
          style={{
            left: `${6 + ((index * 17) % 88)}%`,
            top: `${8 + ((index * 23) % 80)}%`,
            "--duration": `${6 + (index % 6)}s`
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

function CameraPanel() {
  return (
    <section className="glass mirror-sheen relative min-h-[620px] rounded-[28px] p-4 shadow-glow lg:min-h-0">
      <div className="relative flex h-full min-h-[580px] flex-col overflow-hidden rounded-[22px] border border-neon-rose/35 bg-[#07070a] shadow-[inset_0_0_60px_rgba(246,166,184,.08)]">
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,.045)_1px,transparent_1px),linear-gradient(rgba(255,255,255,.035)_1px,transparent_1px)] bg-[size:44px_44px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(246,166,184,.18),transparent_28%),radial-gradient(circle_at_50%_70%,rgba(97,243,255,.12),transparent_36%)]" />

        <div className="relative z-10 flex items-center justify-between p-5">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-neon-cyan/80">Live AI Analysis</p>
            <h2 className="mt-1 font-display text-3xl text-white">Mirror Scan</h2>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-neon-cyan/30 bg-neon-cyan/10 px-3 py-2 text-xs text-neon-cyan">
            <span className="h-2 w-2 animate-pulse rounded-full bg-neon-cyan shadow-[0_0_12px_#61f3ff]" />
            Active
          </div>
        </div>

        <div className="relative z-10 mx-auto mt-8 aspect-[3/4] w-[min(72%,360px)] rounded-[48%] border border-white/20 bg-gradient-to-b from-white/10 via-white/[0.025] to-neon-violet/10 shadow-[0_0_60px_rgba(158,123,255,.16)]">
          <div className="absolute inset-6 rounded-[48%] border border-neon-rose/30" />
          <div className="absolute left-1/2 top-[18%] h-28 w-28 -translate-x-1/2 rounded-full border border-white/25 bg-white/[0.035] shadow-[0_0_50px_rgba(246,166,184,.15)]" />
          <div className="absolute left-1/2 top-[42%] h-44 w-52 -translate-x-1/2 rounded-[45%] border border-white/15 bg-white/[0.025]" />
          <div className="absolute inset-x-10 top-1/2 h-px bg-neon-cyan/80 shadow-[0_0_20px_#61f3ff]" />
          <div className="scan-line absolute left-0 right-0 top-0 h-20 bg-gradient-to-b from-transparent via-neon-cyan/30 to-transparent blur-[1px]" />
          <div className="absolute -left-5 top-24 h-36 w-px bg-gradient-to-b from-transparent via-neon-rose to-transparent" />
          <div className="absolute -right-5 bottom-24 h-36 w-px bg-gradient-to-b from-transparent via-neon-violet to-transparent" />
        </div>

        <div className="relative z-10 mt-auto grid gap-3 p-5 sm:grid-cols-3">
          {["Face Mesh 124 pts", "Tone Map Ready", "Hair Edge Lock"].map((item) => (
            <div key={item} className="rounded-2xl border border-white/10 bg-white/[0.055] p-3 text-sm text-white/75">
              <Check className="mb-2 h-4 w-4 text-neon-cyan" />
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function InsightCard({ insight }: { insight: Insight }) {
  const Icon = insight.icon;

  return (
    <article className="glass rounded-3xl p-5">
      <div className="flex items-start gap-4">
        <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${insight.glow} text-white shadow-violet`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-white">{insight.title}</h3>
          <div className="mt-4 space-y-3">
            {insight.rows.map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-4 border-b border-white/8 pb-2 text-sm">
                <span className="text-white/55">{row.label}</span>
                <span className="font-medium text-white">{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

function Thumbnail({ tone, label }: { tone: string; label: string }) {
  return (
    <div className={`relative h-28 overflow-hidden rounded-2xl bg-gradient-to-br ${tone}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,.5),transparent_18%),radial-gradient(circle_at_50%_68%,rgba(0,0,0,.28),transparent_34%)]" />
      <div className="absolute bottom-3 left-3 rounded-full bg-black/35 px-2.5 py-1 text-[11px] text-white/85 backdrop-blur">
        {label}
      </div>
    </div>
  );
}

export default function Home() {
  const clock = useClock();

  return (
    <main className="relative min-h-screen overflow-hidden bg-salon-radial px-4 py-5 text-white sm:px-6 lg:px-8">
      <ParticleField />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon-rose/70 to-transparent" />
      <div className="relative z-10 mx-auto flex max-w-[1580px] flex-col gap-5">
        <header className="glass flex flex-col gap-4 rounded-[28px] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="grid h-13 w-13 place-items-center rounded-2xl border border-neon-rose/35 bg-neon-rose/10 shadow-glow">
              <Sparkles className="h-6 w-6 text-neon-rose" />
            </div>
            <div>
              <h1 className="font-display text-3xl leading-none text-white sm:text-4xl">AI SmartMirror</h1>
              <p className="mt-1 text-sm text-white/55">Salon name placeholder</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-full border border-white/12 bg-white/[0.055] px-4 py-2.5 text-sm text-white/75">
              <CalendarDays className="h-4 w-4 text-neon-cyan" />
              <span>{clock.date}</span>
              <span className="h-1 w-1 rounded-full bg-white/30" />
              <span className="font-medium text-white">{clock.time}</span>
            </div>
            <IconButton label="Search">
              <Search className="h-5 w-5" />
            </IconButton>
            <IconButton label="Notifications">
              <Bell className="h-5 w-5" />
            </IconButton>
            <IconButton label="Profile">
              <UserRound className="h-5 w-5" />
            </IconButton>
          </div>
        </header>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(420px,.95fr)]">
          <CameraPanel />

          <aside className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-1">
              {insights.map((insight) => (
                <InsightCard key={insight.title} insight={insight} />
              ))}
            </div>

            <section className="glass rounded-[28px] p-5">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-neon-rose/80">Recommendations</p>
                  <h2 className="mt-1 text-xl font-semibold">Personal Beauty Plan</h2>
                </div>
                <Wand2 className="h-5 w-5 text-neon-rose" />
              </div>

              <div className="grid gap-4 lg:grid-cols-3">
                {hairstyles.map((style) => (
                  <article key={style.name} className="rounded-3xl border border-white/10 bg-white/[0.045] p-3">
                    <Thumbnail tone={style.tone} label={style.match} />
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-medium text-white">{style.name}</h3>
                        <p className="text-xs text-white/50">AI style fit</p>
                      </div>
                      <button className="rounded-full border border-neon-rose/40 bg-neon-rose/12 px-3 py-2 text-xs font-medium text-neon-rose transition hover:bg-neon-rose/20">
                        Try on
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-[0.8fr_1fr]">
                <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-4">
                  <h3 className="mb-3 flex items-center gap-2 font-medium">
                    <Gem className="h-4 w-4 text-neon-gold" />
                    Salon Services
                  </h3>
                  <div className="space-y-2">
                    {services.map((service) => (
                      <div key={service} className="flex items-center justify-between rounded-2xl bg-black/20 px-3 py-2 text-sm text-white/75">
                        {service}
                        <ChevronRight className="h-4 w-4 text-neon-cyan" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-4">
                  <h3 className="mb-3 flex items-center gap-2 font-medium">
                    <Heart className="h-4 w-4 text-neon-rose" />
                    Skincare & Haircare
                  </h3>
                  <ul className="space-y-2 text-sm text-white/68">
                    <li>Use a sulfate-free gloss shampoo twice weekly.</li>
                    <li>Add hyaluronic serum before night moisturizer.</li>
                    <li>Book scalp hydration before color service.</li>
                  </ul>
                </div>
              </div>
            </section>
          </aside>
        </div>

        <section className="grid gap-5 xl:grid-cols-[1fr_.9fr]">
          <div className="glass rounded-[28px] p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-neon-cyan/80">Product Recommendations</p>
                <h2 className="mt-1 text-xl font-semibold">Premium AI Matches</h2>
              </div>
              <Star className="h-5 w-5 text-neon-gold" />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {products.map((product) => (
                <article key={product.name} className="rounded-3xl border border-neon-rose/20 bg-white/[0.045] p-4 shadow-glow">
                  <Thumbnail tone={product.tone} label={product.score} />
                  <h3 className="mt-4 font-medium text-white">{product.name}</h3>
                  <p className="mt-1 min-h-10 text-sm text-white/55">{product.reason}</p>
                  <div className="mt-4 flex items-center justify-between rounded-full border border-white/10 bg-black/20 px-3 py-2">
                    <span className="text-xs text-white/50">AI Match Score</span>
                    <span className="font-semibold text-neon-cyan">{product.score}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="glass rounded-[28px] p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-neon-rose/80">Beauty Passport</p>
                <h2 className="mt-1 text-xl font-semibold">Customer History</h2>
              </div>
              <History className="h-5 w-5 text-neon-rose" />
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-neon-cyan/35 bg-neon-cyan/10 px-3 py-1.5 text-xs font-medium text-neon-cyan">
                Returning Customer
              </span>
              <span className="text-sm text-white/65">Customer: Amara ID-2048</span>
              <span className="rounded-full border border-neon-gold/35 bg-neon-gold/10 px-3 py-1.5 text-xs font-medium text-neon-gold">
                1,280 Loyalty Points
              </span>
            </div>

            <div className="beauty-scroll flex gap-4 overflow-x-auto pb-3">
              {visits.map((visit) => (
                <article key={visit.date} className="min-w-[230px] rounded-3xl border border-white/10 bg-white/[0.045] p-4">
                  <div className="mb-6 grid h-10 w-10 place-items-center rounded-2xl bg-neon-violet/15 text-neon-violet">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <p className="text-sm text-white/50">{visit.date}</p>
                  <h3 className="mt-1 font-medium text-white">{visit.service}</h3>
                  <p className="mt-4 text-sm text-neon-cyan">{visit.points} pts after visit</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
