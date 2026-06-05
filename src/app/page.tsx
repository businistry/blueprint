import Link from "next/link";
import { SiteHeader } from "@/components/common/SiteHeader";
import { SiteFooter } from "@/components/common/SiteFooter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Building2,
  Lightbulb,
  FileDown,
  DollarSign,
  Sparkles,
  ArrowRight,
  Check,
  ShieldCheck,
  Users,
  Compass,
  ClipboardList,
  TrendingUp,
} from "lucide-react";
import { files } from "@/assets/files";

const features = [
  {
    icon: ClipboardList,
    title: "Guided asset audit",
    body: "A 7-minute questionnaire captures your facilities, people, schedule and community context — no spreadsheets required.",
  },
  {
    icon: Sparkles,
    title: "AI-tailored business plans",
    body: "Get the top revenue ideas matched to your assets, with startup costs, monthly projections and a step-by-step launch plan.",
  },
  {
    icon: FileDown,
    title: "Board-ready PDF export",
    body: "Download a clean, print-friendly plan you can hand to deacons, elders or grant committees in one click.",
  },
  {
    icon: ShieldCheck,
    title: "Mission-first guardrails",
    body: "Every recommendation respects sabbath rhythms and your stated ministry boundaries.",
  },
];

const steps = [
  {
    n: "01",
    icon: Building2,
    title: "Tell us about your church",
    body: "Share a few details about your campus, volunteers, weekly schedule and the community you serve.",
  },
  {
    n: "02",
    icon: Lightbulb,
    title: "Get tailored ideas in minutes",
    body: "We generate 3–5 ranked revenue ideas with realistic startup costs and monthly income estimates.",
  },
  {
    n: "03",
    icon: TrendingUp,
    title: "Launch with confidence",
    body: "Follow the 30/60/90-day launch plan, or upgrade for the full kit, monthly coaching or done-for-you support.",
  },
];

const pricing = [
  {
    name: "Revenue Plan",
    price: "$97",
    cadence: "one-time",
    summary: "The full report tailored to your church.",
    cta: "Buy plan",
    href: "/register",
    features: [
      "Personalized questionnaire",
      "Top 3–5 ranked ideas",
      "Startup costs & projections",
      "30/60/90 launch checklist",
      "PDF export",
    ],
    highlight: false,
  },
  {
    name: "Full Launch Kit",
    price: "$297",
    cadence: "one-time",
    summary: "Plan + templates to actually start.",
    cta: "Get the kit",
    href: "/register",
    features: [
      "Everything in Revenue Plan",
      "Pricing & policy templates",
      "Volunteer role descriptions",
      "Board pitch deck draft",
      "Insurance & compliance checklist",
    ],
    highlight: true,
  },
  {
    name: "Coaching",
    price: "$49–99",
    cadence: "per month",
    summary: "Stay accountable as you launch.",
    cta: "Start coaching",
    href: "/register",
    features: [
      "Monthly group office hours",
      "Quarterly plan refresh",
      "Private resource library",
      "Email support",
    ],
    highlight: false,
  },
  {
    name: "Done-for-you",
    price: "$1.5k–7.5k+",
    cadence: "engagement",
    summary: "We run the launch with you.",
    cta: "Request consult",
    href: "/register",
    features: [
      "Implementation lead assigned",
      "Vendor & permitting setup",
      "Weekly working sessions",
      "Optional 5% revenue share",
    ],
    highlight: false,
  },
];

const faqs = [
  {
    q: "Will this distract from our ministry?",
    a: "No. The questionnaire asks you to define your mission boundaries up front, and every recommendation respects sabbath rhythms, sanctuary use and the spiritual core of your work.",
  },
  {
    q: "Do we need to be a large church?",
    a: "Not at all. Most of our best results come from churches with 60–400 active members. The plan scales the ideas to what your team can actually staff.",
  },
  {
    q: "Is this only for one denomination?",
    a: "No. Businistry Group works with mainline, evangelical, catholic and non-denominational congregations across the United States and Canada.",
  },
  {
    q: "What if we already tried a coffee shop or daycare?",
    a: "Tell us in the questionnaire. The AI will avoid duplicate ideas and instead optimize what you've already started, or pivot to better-fit options.",
  },
];

export default function HomePage() {
  return (
    <div className="bg-background">
      <SiteHeader variant="dark" />

      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-gradient text-white">
        <div className="absolute inset-0 opacity-30 pointer-events-none"
             style={{
               backgroundImage:
                 "radial-gradient(800px 400px at 80% -10%, rgba(241,185,46,0.28), transparent), radial-gradient(600px 300px at 10% 110%, rgba(208,181,60,0.18), transparent)",
             }}
        />
        <div className="relative container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-28 lg:pt-28 lg:pb-36">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs uppercase tracking-[0.18em] mb-6 text-white/90">
                <Sparkles className="w-3.5 h-3.5 text-brand-accent" />
                Nonprofit revenue engine
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.05] tracking-tight">
                Turn what your church
                <span className="block text-gradient-brand">already owns</span>
                into community revenue.
              </h1>
              <p className="mt-6 text-lg text-white/80 max-w-xl leading-relaxed">
                The Church Revenue Plan Generator analyzes your existing
                assets — buildings, volunteers, neighborhood — and produces a
                tailored business plan that funds your mission without
                competing with it.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row gap-3">
                <Link href="/register">
                  <Button
                    size="lg"
                    className="bg-brand-secondary text-brand-primary hover:bg-[#f5c93f] font-semibold h-12 px-7 text-base"
                  >
                    Start your free plan
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
                <Link href="#how-it-works">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 px-7 text-base bg-transparent text-white border-white/30 hover:bg-white/10 hover:text-white"
                  >
                    See how it works
                  </Button>
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-white/70">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-brand-accent" />
                  No credit card to start
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-brand-accent" />
                  Mission-aligned by design
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-brand-accent" />
                  PDF you can hand to the board
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative">
                <div className="absolute -inset-6 bg-brand-accent/20 blur-3xl rounded-full" />
                <div className="relative bg-white text-[#1a2332] rounded-2xl shadow-2xl ring-1 ring-black/5 p-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
                    <img src={files.app_icon.url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                    <div>
                      <div className="text-xs uppercase tracking-widest text-slate-500">Revenue Plan</div>
                      <div className="font-display font-semibold">Grace Community Church</div>
                    </div>
                  </div>
                  <div className="space-y-3 mt-4">
                    {[
                      { name: "Coworking lounge (M–F)", monthly: "$4,200", color: "bg-[#f1b92e]" },
                      { name: "After-school enrichment", monthly: "$6,800", color: "bg-emerald-500" },
                      { name: "Commercial kitchen rental", monthly: "$2,400", color: "bg-amber-500" },
                      { name: "Community event venue", monthly: "$3,100", color: "bg-violet-500" },
                    ].map((row) => (
                      <div key={row.name} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                        <div className="flex items-center gap-3">
                          <span className={`w-2 h-2 rounded-full ${row.color}`} />
                          <span className="text-sm font-medium">{row.name}</span>
                        </div>
                        <span className="text-sm font-semibold tabular-nums">{row.monthly}/mo</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-sm text-slate-500">Projected monthly</span>
                    <span className="font-display text-2xl font-semibold text-brand-primary">$16,500</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted by */}
      <section className="py-10 border-b border-slate-200 bg-white">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs uppercase tracking-[0.22em] text-slate-500 mb-6">
            Built for congregations of every size
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { n: "120+", l: "Plans generated" },
              { n: "$3.2M", l: "Projected revenue" },
              { n: "28", l: "States represented" },
              { n: "94%", l: "Mission-aligned" },
            ].map((s) => (
              <div key={s.l}>
                <div className="font-display text-2xl font-semibold text-brand-primary">{s.n}</div>
                <div className="text-xs uppercase tracking-wider text-slate-500 mt-1">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.22em] text-brand-accent font-semibold">What's inside</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-brand-primary mt-3">
              Everything a small ministry team needs to launch a real business.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
            {features.map((f) => (
              <Card key={f.title} className="p-6 border-slate-200 bg-white hover:shadow-md transition">
                <div className="w-11 h-11 rounded-lg bg-brand-accent/10 text-brand-accent flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-brand-primary">{f.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{f.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 bg-white border-y border-slate-200">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-[0.22em] text-brand-accent font-semibold">
              How it works
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-brand-primary mt-3">
              From questionnaire to launch in three honest steps.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-14">
            {steps.map((s) => (
              <div key={s.n} className="relative">
                <div className="rounded-2xl border border-slate-200 bg-background p-7 h-full">
                  <div className="flex items-center justify-between">
                    <div className="font-display text-3xl text-brand-accent font-semibold tabular-nums">
                      {s.n}
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-brand-primary text-white flex items-center justify-center">
                      <s.icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-brand-primary mt-5">{s.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mt-2">{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-[0.22em] text-brand-accent font-semibold">Pricing</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-brand-primary mt-3">
              Simple, honest, scoped to your stage.
            </h2>
            <p className="text-slate-600 mt-3">
              Generate your first plan free. Pay only when you're ready to act on it.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 mt-14">
            {pricing.map((p) => (
              <div
                key={p.name}
                className={`relative rounded-2xl border p-7 flex flex-col ${
                  p.highlight
                    ? "bg-brand-primary text-white border-brand-primary shadow-xl"
                    : "bg-white text-brand-primary border-slate-200"
                }`}
              >
                {p.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-brand-secondary text-brand-primary text-[10px] uppercase tracking-widest font-semibold">
                    Most popular
                  </div>
                )}
                <div className="text-xs uppercase tracking-widest opacity-70">{p.name}</div>
                <div className="mt-3">
                  <span className="font-display text-4xl font-semibold tabular-nums">{p.price}</span>
                  <span className={`ml-2 text-sm ${p.highlight ? "text-white/70" : "text-slate-500"}`}>
                    {p.cadence}
                  </span>
                </div>
                <p className={`text-sm mt-2 ${p.highlight ? "text-white/80" : "text-slate-600"}`}>
                  {p.summary}
                </p>
                <ul className="mt-6 space-y-2 text-sm flex-1">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          p.highlight ? "text-brand-accent" : "text-emerald-600"
                        }`}
                      />
                      <span className={`${p.highlight ? "text-white/90" : "text-slate-700"}`}>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href={p.href} className="mt-7">
                  <Button
                    className={`w-full ${
                      p.highlight
                        ? "bg-brand-secondary text-brand-primary hover:bg-[#f5c93f]"
                        : "bg-brand-primary text-white hover:bg-[#0f1822]"
                    }`}
                  >
                    {p.cta}
                  </Button>
                </Link>
              </div>
            ))}
          </div>

          <p className="text-center text-xs text-slate-500 mt-8">
            Some engagements include an optional 5% revenue share in place of upfront fees.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-brand-primary text-white">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
          <Compass className="w-10 h-10 mx-auto text-brand-accent" />
          <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-4">
            Your church is sitting on more than you think.
          </h2>
          <p className="text-white/75 mt-3 max-w-2xl mx-auto">
            Spend 7 minutes telling us about your assets. We'll send back a plan you'd
            otherwise pay a consultant $5,000 for.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-brand-secondary text-brand-primary hover:bg-[#f5c93f] font-semibold h-12 px-8">
                Create my plan
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="lg"
                variant="outline"
                className="h-12 px-8 bg-transparent text-white border-white/30 hover:bg-white/10 hover:text-white"
              >
                I already have an account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs uppercase tracking-[0.22em] text-brand-accent font-semibold">FAQ</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-brand-primary mt-3">
              Honest answers to the first questions every pastor asks.
            </h2>
          </div>
          <div className="space-y-4">
            {faqs.map((f) => (
              <details
                key={f.q}
                className="group bg-white border border-slate-200 rounded-xl p-5 open:shadow-md transition"
              >
                <summary className="cursor-pointer list-none flex items-start justify-between gap-4">
                  <span className="font-display text-lg font-semibold text-brand-primary">{f.q}</span>
                  <span className="text-brand-accent text-xl leading-none group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 text-slate-600 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
