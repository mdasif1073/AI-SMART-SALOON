"use client";

import {
  Bell,
  CalendarDays,
  Camera,
  Check,
  ChevronRight,
  Droplets,
  Eye,
  ExternalLink,
  Gem,
  Heart,
  History,
  ImageIcon,
  Loader2,
  Scissors,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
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

type SkinAnalysisResponse = {
  skinType: {
    type: string;
    confidence: number;
    oilinessLevel: number;
    textureRoughness: number;
  };
  pigmentation: {
    level: string;
    score: number;
    unevenToneScore: number;
    risk: number;
    affectedRegion: string;
  };
  darkCircles: {
    severity: string;
    confidence: number;
    averageDarkness: number;
    textureRoughness: number;
    leftEyeDarkness: number;
    rightEyeDarkness: number;
    possibleCauses: string[];
  };
  acne: {
    severity: string;
    spotCount: number;
    confidenceThreshold: number;
  };
  recommendedIngredients: {
    concern: string;
    internalType: string;
    ingredients: string;
    concentrations: string;
    effects: string;
  }[];
  products: {
    name: string;
    url: string;
    type: string;
    price: string;
    reason: string;
    matchScore: number;
    imageUrl: string | null;
  }[];
  hairstyles: {
    name: string;
    imageUrl: string;
  }[];
};

type DisplayProduct = SkinAnalysisResponse["products"][number] & {
  tone: string;
};

type DisplayHairstyle = {
  name: string;
  imageUrl: string | null;
  tone: string;
  match: string;
};

const hairstyleFallbacks = [
  { name: "Layer Cut", tone: "from-[#342536] via-[#ad6d83] to-[#ffd0bd]", match: "96%" },
  { name: "Soft Wolf Cut", tone: "from-[#1f3144] via-[#7f6ff0] to-[#ffc3da]", match: "91%" },
  { name: "Gloss Bob", tone: "from-[#2b2020] via-[#d8a46c] to-[#fff2dc]", match: "89%" }
];

const services = ["Hair Spa", "Keratin Treatment", "Luxury Facial"];

const fallbackProducts: DisplayProduct[] = [
  {
    name: "Rose Quartz Repair Serum",
    url: "",
    type: "Serum",
    price: "Premium",
    reason: "Best for dry and frizzy hair",
    matchScore: 92,
    imageUrl: null,
    tone: "from-[#3d1c32] via-[#f6a6b8] to-[#f9d9cc]"
  },
  {
    name: "Hydra Silk Night Mask",
    url: "",
    type: "Moisturiser",
    price: "Premium",
    reason: "Improves glow and hydration",
    matchScore: 88,
    imageUrl: null,
    tone: "from-[#133640] via-[#61f3ff] to-[#dffcff]"
  },
  {
    name: "Violet Gloss Conditioner",
    url: "",
    type: "Treatment",
    price: "Premium",
    reason: "Controls brassiness and dullness",
    matchScore: 90,
    imageUrl: null,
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
      className="grid h-8 w-8 place-items-center rounded-full border border-white/12 bg-white/[0.06] text-white/80 shadow-cyan transition hover:border-neon-cyan/60 hover:text-white"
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

function CameraPanel({
  imagePreview,
  isAnalyzing,
  error,
  onImageChange,
  onAnalyze
}: {
  imagePreview: string | null;
  isAnalyzing: boolean;
  error: string | null;
  onImageChange: (file: File | null) => void;
  onAnalyze: () => void;
}) {
  return (
    <section className="glass mirror-sheen relative h-full rounded-[28px] p-4 shadow-glow overflow-hidden flex flex-col">
      <div className="relative flex h-full flex-col overflow-hidden rounded-[22px] border border-neon-rose/35 bg-[#07070a] shadow-[inset_0_0_60px_rgba(246,166,184,.08)]">
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,.045)_1px,transparent_1px),linear-gradient(rgba(255,255,255,.035)_1px,transparent_1px)] bg-[size:44px_44px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(246,166,184,.18),transparent_28%),radial-gradient(circle_at_50%_70%,rgba(97,243,255,.12),transparent_36%)]" />

        <div className="relative z-10 flex items-center justify-between p-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-neon-cyan/80">Live AI Analysis</p>
            <h2 className="mt-1 font-display text-lg text-white">Mirror Scan</h2>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-neon-cyan/30 bg-neon-cyan/10 px-2 py-1 text-[10px] text-neon-cyan">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neon-cyan shadow-[0_0_12px_#61f3ff]" />
            Active
          </div>
        </div>

        <div className="relative z-10 mx-auto mt-2 aspect-[3/4] w-[min(65%,200px)] overflow-hidden rounded-[48%] border border-white/20 bg-gradient-to-b from-white/10 via-white/[0.025] to-neon-violet/10 shadow-[0_0_60px_rgba(158,123,255,.16)]">
          {imagePreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imagePreview} alt="Selected customer face" className="h-full w-full object-cover opacity-80" />
          ) : (
            <>
              <div className="absolute inset-6 rounded-[48%] border border-neon-rose/30" />
              <div className="absolute left-1/2 top-[18%] h-28 w-28 -translate-x-1/2 rounded-full border border-white/25 bg-white/[0.035] shadow-[0_0_50px_rgba(246,166,184,.15)]" />
              <div className="absolute left-1/2 top-[42%] h-44 w-52 -translate-x-1/2 rounded-[45%] border border-white/15 bg-white/[0.025]" />
            </>
          )}
          <div className="absolute inset-x-10 top-1/2 h-px bg-neon-cyan/80 shadow-[0_0_20px_#61f3ff]" />
          <div className="scan-line absolute left-0 right-0 top-0 h-20 bg-gradient-to-b from-transparent via-neon-cyan/30 to-transparent blur-[1px]" />
          <div className="absolute -left-5 top-24 h-36 w-px bg-gradient-to-b from-transparent via-neon-rose to-transparent" />
          <div className="absolute -right-5 bottom-24 h-36 w-px bg-gradient-to-b from-transparent via-neon-violet to-transparent" />
        </div>

        <div className="relative z-10 mt-auto space-y-2 p-3">
          <div className="grid gap-2 grid-cols-2">
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-neon-cyan/35 bg-neon-cyan/10 px-2 py-2 text-xs font-medium text-neon-cyan transition hover:bg-neon-cyan/15">
              <Upload className="h-3 w-3" />
              <span className="hidden sm:inline">Upload</span>
              <input
                className="sr-only"
                type="file"
                accept="image/*"
                onChange={(event) => onImageChange(event.target.files?.[0] ?? null)}
              />
            </label>
            <button
              onClick={onAnalyze}
              disabled={!imagePreview || isAnalyzing}
              className="flex items-center justify-center gap-1 rounded-xl border border-neon-rose/40 bg-neon-rose/15 px-2 py-2 text-xs font-semibold text-neon-rose transition hover:bg-neon-rose/25 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isAnalyzing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
              <span className="hidden sm:inline">Analyze</span>
            </button>
          </div>
          {error ? <p className="rounded-lg border border-red-400/25 bg-red-500/10 px-2 py-1 text-xs text-red-100">{error}</p> : null}
          <div className="grid gap-1 grid-cols-3">
            {["MediaPipe", "YOLO", "Match"].map((item) => (
            <div key={item} className="rounded-lg border border-white/10 bg-white/[0.055] p-1.5 text-xs text-white/75">
              <Check className="h-3 w-3 text-neon-cyan" />
            </div>
          ))}
          </div>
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

function HairstyleCard({ style }: { style: DisplayHairstyle }) {
  return (
    <article className="glass rounded-xl p-3 border border-white/10">
      {style.imageUrl ? (
        <div className="mb-2 h-28 overflow-hidden rounded-lg bg-black/20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={style.imageUrl} alt={style.name} className="h-full w-full object-cover" />
        </div>
      ) : (
        <div className={`mb-2 h-28 rounded-lg bg-gradient-to-br ${style.tone}`} />
      )}
      <h3 className="text-xs font-semibold text-white">{style.name}</h3>
      <div className="mt-1 flex items-center justify-between text-xs">
        <span className="text-white/50">AI fit</span>
        <span className="text-neon-cyan font-medium">{style.match}</span>
      </div>
    </article>
  );
}

function ProductCard({
  product
}: {
  product: DisplayProduct;
}) {
  const imageContent = product.imageUrl ? (
    <div className="relative h-full min-h-[132px] overflow-hidden rounded-2xl bg-white/[0.04]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={product.imageUrl} alt={product.name} className="h-full w-full object-contain p-3 transition duration-300 group-hover:scale-105" />
      <div className="absolute bottom-3 left-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white/90 backdrop-blur">
        {product.matchScore}%
      </div>
    </div>
  ) : (
    <div className={`relative h-full min-h-[132px] overflow-hidden rounded-2xl bg-gradient-to-br ${product.tone}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,.5),transparent_18%),radial-gradient(circle_at_50%_68%,rgba(0,0,0,.28),transparent_34%)]" />
      <div className="absolute bottom-3 left-3 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-semibold text-white/90 backdrop-blur">
        {product.matchScore}%
      </div>
    </div>
  );

  return (
    <article className="group grid min-h-[176px] gap-4 rounded-3xl border border-neon-rose/20 bg-white/[0.045] p-4 shadow-glow transition hover:border-neon-cyan/35 hover:bg-white/[0.065] sm:grid-cols-[138px_minmax(0,1fr)]">
      {product.url ? (
        <a
          href={product.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${product.name} product page`}
          className="block rounded-2xl outline-none ring-neon-cyan/50 focus-visible:ring-2"
        >
          {imageContent}
        </a>
      ) : (
        imageContent
      )}

      <div className="flex min-w-0 flex-col">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold leading-snug text-white">{product.name}</h3>
          {product.url ? (
            <a
              href={product.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${product.name} website`}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 bg-black/20 text-neon-cyan transition hover:border-neon-cyan/50 hover:bg-neon-cyan/10"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          ) : null}
        </div>

        <p className="mt-2 text-sm leading-6 text-white/60">{product.reason}</p>
        <p className="mt-3 flex items-center gap-2 text-xs text-white/45">
          <ImageIcon className="h-3.5 w-3.5 text-neon-cyan" />
          <span className="truncate">{product.type || "Skincare"} {product.price ? `- ${product.price}` : ""}</span>
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between rounded-full border border-white/10 bg-black/20 px-3 py-2">
            <span className="text-xs text-white/50">AI Match Score</span>
            <span className="text-sm font-semibold text-neon-cyan">{product.matchScore}%</span>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const clock = useClock();
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<SkinAnalysisResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedHairIndex, setSelectedHairIndex] = useState(0);

  const insights: Insight[] = useMemo(
    () => [
      {
        icon: Eye,
        title: "Face Analysis",
        glow: "from-neon-rose/30 to-neon-gold/10",
        rows: [
          { label: "Face Mesh", value: analysis ? "Detected" : "Waiting" },
          { label: "Skin Agent", value: analysis ? "Complete" : "Ready" },
          { label: "Mode", value: "Single Face" }
        ]
      },
      {
        icon: Droplets,
        title: "Skin Analysis",
        glow: "from-neon-cyan/25 to-neon-violet/10",
        rows: [
          { label: "Skin Type", value: analysis?.skinType.type ?? "Upload image" },
          { label: "Pigmentation", value: analysis?.pigmentation.level ?? "Pending" },
          { label: "Dark Circles", value: analysis?.darkCircles.severity ?? "Pending" },
          { label: "Acne", value: analysis?.acne.severity ?? "Pending" },
          {
            label: "Oiliness",
            value: analysis ? `${analysis.skinType.oilinessLevel.toFixed(1)}` : "--"
          },
          {
            label: "Texture",
            value: analysis ? `${analysis.skinType.textureRoughness.toFixed(1)}` : "--"
          },
          {
            label: "Pigment Score",
            value: analysis ? `${analysis.pigmentation.score.toFixed(1)}%` : "--"
          },
          {
            label: "Uneven Tone",
            value: analysis ? `${analysis.pigmentation.unevenToneScore.toFixed(1)}` : "--"
          },
          {
            label: "Under-eye",
            value: analysis ? `${analysis.darkCircles.averageDarkness.toFixed(1)}` : "--"
          },
          {
            label: "Spots",
            value: analysis ? `${analysis.acne.spotCount}` : "--"
          }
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
    ],
    [analysis]
  );

  const displayProducts = analysis?.products.length
    ? analysis.products.map((product, index) => ({
        ...product,
        tone: fallbackProducts[index % fallbackProducts.length].tone
      }))
    : fallbackProducts;

  const displayHairstyles: DisplayHairstyle[] = analysis?.hairstyles?.length
    ? analysis.hairstyles.map((style, index) => ({
        name: style.name,
        imageUrl: style.imageUrl,
        tone: hairstyleFallbacks[index % hairstyleFallbacks.length].tone,
        match: hairstyleFallbacks[index % hairstyleFallbacks.length].match
      }))
    : hairstyleFallbacks.map((style) => ({
        name: style.name,
        imageUrl: null,
        tone: style.tone,
        match: style.match
      }));

  function handleImageChange(file: File | null) {
    setSelectedImage(file);
    setAnalysis(null);
    setError(null);
    setSelectedHairIndex(0);
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(file ? URL.createObjectURL(file) : null);
  }

  async function analyzeSelectedImage() {
    if (!selectedImage) {
      setError("Upload a face image first.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    const formData = new FormData();
    formData.append("image", selectedImage);
    formData.append("age_group", "19-25");
    formData.append("sensitivity", "No");
    formData.append("fetch_product_images", "true");
    formData.append("generate_hairstyles", "true");

    try {
      const response = await fetch("/api/analyze/skin", {
        method: "POST",
        body: formData
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.detail ?? "Skin analysis failed");
      }
      setAnalysis(payload);
      setSelectedHairIndex(0);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Skin analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-salon-radial px-3 py-3 text-white flex flex-col">
      <ParticleField />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon-rose/70 to-transparent" />
      
      {/* Header */}
      <header className="glass flex items-center justify-between rounded-[20px] px-4 py-2 h-16 shrink-0">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg border border-neon-rose/35 bg-neon-rose/10 shadow-glow">
            <Sparkles className="h-5 w-5 text-neon-rose" />
          </div>
          <div>
            <h1 className="font-display text-lg leading-none text-white">AI SmartMirror</h1>
            <p className="text-xs text-white/55">Salon</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.055] px-3 py-1.5 text-xs text-white/75">
            <CalendarDays className="h-3 w-3 text-neon-cyan" />
            <span>{clock.date}</span>
            <span className="h-0.5 w-0.5 rounded-full bg-white/30" />
            <span className="font-medium text-white">{clock.time}</span>
          </div>
          <button title="Services" className="grid h-8 w-8 place-items-center rounded-full border border-white/12 bg-white/[0.06] text-white/80 shadow-cyan transition hover:border-neon-gold/60 hover:text-neon-gold">
            <Gem className="h-4 w-4" />
          </button>
          <button title="History" className="grid h-8 w-8 place-items-center rounded-full border border-white/12 bg-white/[0.06] text-white/80 shadow-cyan transition hover:border-neon-rose/60 hover:text-neon-rose">
            <History className="h-4 w-4" />
          </button>
          <IconButton label="Search">
            <Search className="h-4 w-4" />
          </IconButton>
          <IconButton label="Notifications">
            <Bell className="h-4 w-4" />
          </IconButton>
          <IconButton label="Profile">
            <UserRound className="h-4 w-4" />
          </IconButton>
        </div>
      </header>

      {/* Main Content Grid */}
      <div className="flex gap-3 flex-1 min-h-0 relative z-10">
        {/* Left Column: Camera Panel - Compact */}
        <div className="w-64 flex-shrink-0">
          <CameraPanel
            imagePreview={imagePreview}
            isAnalyzing={isAnalyzing}
            error={error}
            onImageChange={handleImageChange}
            onAnalyze={analyzeSelectedImage}
          />
        </div>

        {/* Right Column: Scrollable Content */}
        <div className="flex-1 min-w-0 overflow-y-auto">
          <div className="pr-3 space-y-3 pb-3">
            {/* Insights Row */}
            <div className="grid grid-cols-3 gap-3">
              {insights.map((insight) => (
                <InsightCard key={insight.title} insight={insight} />
              ))}
            </div>

            {/* Products and Recommendations Row */}
            <div className="space-y-3">
              {/* Full Product Cards with Images */}
              <div className="glass rounded-[20px] p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-neon-rose/80">Skincare</p>
                    <h2 className="mt-1 text-sm font-semibold">Recommended Products</h2>
                  </div>
                  <Star className="h-4 w-4 text-neon-gold" />
                </div>
                <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                  {displayProducts.map((product) => (
                    <ProductCard key={product.name} product={product} />
                  ))}
                </div>
              </div>

              {/* Quick Reference - Matching Products */}
              <div className="grid grid-cols-2 gap-3">
                {/* AI Matches Summary */}
                <div className="glass rounded-[20px] p-4 overflow-hidden flex flex-col">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs uppercase tracking-[0.25em] text-neon-rose/80">Overview</p>
                      <h2 className="mt-1 text-sm font-semibold">Match Summary</h2>
                    </div>
                    <Star className="h-4 w-4 text-neon-gold flex-shrink-0" />
                  </div>
                  <div className="grid gap-2 overflow-y-auto flex-1">
                    {displayProducts.slice(0, 4).map((product) => (
                      <article key={product.name} className="glass rounded-xl p-3 border border-neon-rose/20 group">
                        <div className="flex items-start gap-2">
                          <div className={`h-12 w-10 rounded-lg bg-gradient-to-br ${product.tone} shrink-0`} />
                          <div className="flex-1 min-w-0">
                            <h3 className="text-xs font-semibold text-white truncate">{product.name}</h3>
                            <p className="text-xs text-white/50 truncate">{product.type}</p>
                            <div className="mt-1 text-xs text-neon-cyan font-semibold">{product.matchScore}% Match</div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                {/* Hair Transformations */}
                <div className="glass rounded-[20px] p-4 overflow-hidden flex flex-col">
                  <div className="mb-3">
                    <p className="text-xs uppercase tracking-[0.25em] text-neon-rose/80">Plan</p>
                    <h2 className="mt-1 text-sm font-semibold">Hair Transformations</h2>
                  </div>
                  <div className="flex flex-col gap-3 overflow-y-auto flex-1">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                      {displayHairstyles[selectedHairIndex]?.imageUrl ? (
                        <div className="h-44 overflow-hidden rounded-xl">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={displayHairstyles[selectedHairIndex].imageUrl ?? ""}
                            alt={displayHairstyles[selectedHairIndex].name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div
                          className={`h-44 rounded-xl bg-gradient-to-br ${
                            displayHairstyles[selectedHairIndex]?.tone ?? "from-white/10 to-white/5"
                          }`}
                        />
                      )}
                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="text-white/75">
                          {displayHairstyles[selectedHairIndex]?.name ?? "Hairstyle"}
                        </span>
                        <span className="text-neon-cyan font-medium">
                          {displayHairstyles[selectedHairIndex]?.match ?? "--"}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {displayHairstyles.slice(0, 5).map((style, index) => (
                        <button
                          key={`${style.name}-${index}`}
                          onClick={() => setSelectedHairIndex(index)}
                          className={`rounded-xl border p-2 text-left transition ${
                            index === selectedHairIndex
                              ? "border-neon-cyan/60 bg-neon-cyan/10"
                              : "border-white/10 bg-white/[0.03] hover:border-white/30"
                          }`}
                        >
                          <HairstyleCard style={style} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
