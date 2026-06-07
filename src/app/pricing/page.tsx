"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { SiteHeader } from "@/components/common/SiteHeader";
import { SiteFooter } from "@/components/common/SiteFooter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, Sparkles, Briefcase, Rocket, Crown, ArrowRight } from "lucide-react";
import { toast } from "sonner";

interface Product {
  key: string;
  name: string;
  price: string;
  cadence: string;
  description: string;
  features: string[];
  highlight?: boolean;
  cta: string;
  icon: React.ReactNode;
  group: "core" | "subscription" | "consulting";
}

const products: Product[] = [
  {
    key: "revenue_plan",
    name: "Businistry Blueprint",
    price: "$97",
    cadence: "one-time",
    description: "The AI-generated mission-aligned business plan, delivered as a polished PDF.",
    features: [
      "4–6 tailored revenue ideas",
      "Startup costs & monthly projections",
      "Launch steps and risk notes",
      "Beautiful PDF export",
      "Lifetime access to your plan",
    ],
    cta: "Get the plan",
    icon: <Sparkles className="w-5 h-5" />,
    group: "core",
    highlight: true,
  },
  {
    key: "launch_kit",
    name: "Full Launch Kit",
    price: "$297",
    cadence: "one-time",
    description: "Everything in Businistry Blueprint, plus templates, scripts, and a 30-day execution roadmap.",
    features: [
      "Everything in Businistry Blueprint",
      "Donor letter & sponsor templates",
      "Volunteer onboarding scripts",
      "30/60/90-day roadmap",
      "Branded marketing assets",
    ],
    cta: "Get the kit",
    icon: <Rocket className="w-5 h-5" />,
    group: "core",
  },
  {
    key: "subscription_basic",
    name: "Coaching — Basic",
    price: "$49",
    cadence: "per month",
    description: "Group coaching, monthly office hours, and template library access.",
    features: [
      "Monthly group coaching call",
      "Office hours with our team",
      "Plan-revision credit each quarter",
      "Cancel anytime",
    ],
    cta: "Subscribe",
    icon: <Briefcase className="w-5 h-5" />,
    group: "subscription",
  },
  {
    key: "subscription_pro",
    name: "Coaching — Pro",
    price: "$99",
    cadence: "per month",
    description: "1:1 coaching with quarterly plan refreshes and priority support.",
    features: [
      "Everything in Basic",
      "Monthly 1:1 coaching session",
      "Quarterly plan re-generation",
      "Priority email support",
    ],
    cta: "Subscribe",
    icon: <Crown className="w-5 h-5" />,
    group: "subscription",
    highlight: true,
  },
  {
    key: "consulting_starter",
    name: "Done-for-you Consulting — Starter",
    price: "$1,500",
    cadence: "engagement",
    description: "We work alongside your team to launch your first revenue stream end-to-end.",
    features: [
      "Stakeholder interviews",
      "Custom revenue plan",
      "Two-month implementation sprint",
      "Weekly check-ins",
    ],
    cta: "Talk to us",
    icon: <Briefcase className="w-5 h-5" />,
    group: "consulting",
  },
  {
    key: "consulting_full",
    name: "Done-for-you Consulting — Full",
    price: "$7,500+",
    cadence: "engagement",
    description: "Full-scope partnership covering plan, launch, marketing, and operational handover.",
    features: [
      "Everything in Starter",
      "Marketing campaign build-out",
      "Operations & SOPs handover",
      "Optional 5% revenue share",
      "Up to 6 months hands-on support",
    ],
    cta: "Book a call",
    icon: <Crown className="w-5 h-5" />,
    group: "consulting",
  },
];

export default function PricingPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [purchasing, setPurchasing] = useState<string | null>(null);

  async function handleBuy(productKey: string) {
    if (isPending) return;
    if (!session?.user) {
      router.push(`/login?redirect=/pricing`);
      return;
    }
    setPurchasing(productKey);
    console.log("[pricing] reserving purchase", productKey);
    const res = await api.post<any>("/api/purchases", {
      product_key: productKey,
    });
    setPurchasing(null);
    if (!res.ok || !res.data) {
      toast.error(res.error?.toString() || "Could not start checkout");
      return;
    }
    toast.success(
      "Reservation saved. Our team will reach out with a payment link shortly."
    );
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-brand-gradient text-white py-16 md:py-20">
          <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs uppercase tracking-[0.18em] text-brand-accent font-semibold mb-3">
              Pricing
            </p>
            <h1 className="font-display text-4xl md:text-5xl font-semibold leading-tight">
              Simple pricing for every season of ministry
            </h1>
            <p className="text-white/80 mt-4 max-w-2xl mx-auto">
              Start with the plan. Add the kit when you're ready to launch.
              Bring on coaching or consulting when you want a partner alongside.
            </p>
          </div>
        </section>

        <section className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <SectionHeader title="Core products" subtitle="Generate and launch" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
            {products
              .filter((p) => p.group === "core")
              .map((p) => (
                <PricingCard
                  key={p.key}
                  product={p}
                  purchasing={purchasing === p.key}
                  onBuy={() => handleBuy(p.key)}
                />
              ))}
          </div>

          <SectionHeader
            title="Ongoing coaching"
            subtitle="Stay accountable, keep growing"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
            {products
              .filter((p) => p.group === "subscription")
              .map((p) => (
                <PricingCard
                  key={p.key}
                  product={p}
                  purchasing={purchasing === p.key}
                  onBuy={() => handleBuy(p.key)}
                />
              ))}
          </div>

          <SectionHeader
            title="Done-for-you consulting"
            subtitle="We build it with you"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {products
              .filter((p) => p.group === "consulting")
              .map((p) => (
                <PricingCard
                  key={p.key}
                  product={p}
                  purchasing={purchasing === p.key}
                  onBuy={() => handleBuy(p.key)}
                />
              ))}
          </div>

          <Card className="mt-14 p-8 bg-white border-slate-200/80 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h3 className="font-display text-xl font-semibold text-brand-primary mb-2">
                  Optional 5% revenue share
                </h3>
                <p className="text-slate-600 max-w-2xl">
                  For consulting engagements, we offer a reduced upfront price
                  in exchange for a 5% share of revenue generated from the
                  launched streams (capped, time-limited).
                </p>
              </div>
              <Link href="mailto:hello@businistry.group">
                <Button className="bg-brand-primary hover:bg-brand-secondary">
                  Email us <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </Card>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-6">
      <p className="text-xs uppercase tracking-[0.18em] text-brand-accent font-semibold mb-1">
        {subtitle}
      </p>
      <h2 className="font-display text-2xl md:text-3xl font-semibold text-brand-primary">
        {title}
      </h2>
    </div>
  );
}

function PricingCard({
  product,
  purchasing,
  onBuy,
}: {
  product: Product;
  purchasing: boolean;
  onBuy: () => void;
}) {
  return (
    <Card
      className={`p-7 border-slate-200/80 shadow-sm bg-white flex flex-col h-full ${
        product.highlight ? "ring-2 ring-brand-accent" : ""
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="w-11 h-11 rounded-lg bg-brand-accent/15 text-brand-accent flex items-center justify-center">
          {product.icon}
        </div>
        {product.highlight && (
          <span className="text-[10px] uppercase tracking-[0.18em] text-brand-accent font-semibold">
            Most popular
          </span>
        )}
      </div>
      <h3 className="font-display text-xl font-semibold text-brand-primary">
        {product.name}
      </h3>
      <p className="text-sm text-slate-600 mt-1.5">{product.description}</p>

      <div className="mt-5 flex items-end gap-2">
        <div className="font-display text-4xl font-semibold text-brand-primary">
          {product.price}
        </div>
        <div className="text-sm text-slate-500 pb-1.5">{product.cadence}</div>
      </div>

      <ul className="mt-5 space-y-2.5 flex-1">
        {product.features.map((f, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
            <Check className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <Button
        onClick={onBuy}
        disabled={purchasing}
        className={`mt-6 ${
          product.highlight
            ? "bg-brand-secondary text-brand-primary hover:bg-[#f5c93f]"
            : "bg-brand-primary hover:bg-brand-secondary"
        } font-semibold`}
      >
        {purchasing ? "Reserving…" : product.cta}{" "}
        <ArrowRight className="w-4 h-4 ml-1.5" />
      </Button>
    </Card>
  );
}
