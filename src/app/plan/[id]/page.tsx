"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { SiteHeader } from "@/components/common/SiteHeader";
import { SiteFooter } from "@/components/common/SiteFooter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Building2,
  Download,
  ShoppingBag,
  TrendingUp,
  DollarSign,
  Target,
  AlertCircle,
  Rocket,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

interface Idea {
  name?: string;
  description?: string;
  startup_cost_usd?: number;
  monthly_revenue_usd?: number;
  mission_alignment?: string;
  launch_steps?: string[];
  risks?: string[];
}

interface Plan {
  _id: string;
  title?: string;
  summary?: string;
  ideas?: string | Idea[];
  status?: string;
  createdAt?: string;
  _church?: {
    church_name?: string;
    city?: string;
    state_region?: string;
  };
}

export default function PlanDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { data: session, isPending } = useSession();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.push(`/login?redirect=/plan/${params.id}`);
      return;
    }
    void loadPlan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPending, session, params.id]);

  async function loadPlan() {
    setLoading(true);
    console.log("[plan-page] loading", params.id);
    const res = await api.get<Plan>(`/api/plans/${params.id}`);
    if (!res.ok || !res.data) {
      toast.error(res.error?.toString() || "Plan not found");
      router.push("/dashboard");
      return;
    }
    setPlan(res.data);
    setLoading(false);
  }

  async function handleDownload() {
    if (!plan) return;
    setDownloading(true);
    console.log("[plan-page] requesting PDF");
    const res = await api.get<{ url: string }>(`/api/plans/${plan._id}/pdf`);
    setDownloading(false);
    if (!res.ok || !res.data?.url) {
      toast.error(res.error?.toString() || "Could not generate PDF");
      return;
    }
    toast.success("Opening your PDF…");
    window.open(res.data.url, "_blank");
  }

  async function handleDelete() {
    if (!plan) return;
    if (!confirm("Delete this revenue plan? This can't be undone.")) return;
    setDeleting(true);
    console.log("[plan-page] deleting", plan._id);
    const res = await api.delete<any>(`/api/plans/${plan._id}`);
    setDeleting(false);
    if (!res.ok) {
      toast.error(res.error?.toString() || "Could not delete");
      return;
    }
    toast.success("Plan deleted");
    router.push("/dashboard");
  }

  const ideas: Idea[] = (() => {
    if (!plan?.ideas) return [];
    try {
      return typeof plan.ideas === "string" ? JSON.parse(plan.ideas) : plan.ideas;
    } catch {
      return [];
    }
  })();

  const totalMonthly = ideas.reduce(
    (sum, i) => sum + (Number(i.monthly_revenue_usd) || 0),
    0
  );
  const totalStartup = ideas.reduce(
    (sum, i) => sum + (Number(i.startup_cost_usd) || 0),
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1 container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/dashboard"
          className="text-sm text-slate-500 hover:text-brand-primary inline-flex items-center mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to dashboard
        </Link>

        {loading ? (
          <>
            <Skeleton className="h-10 w-2/3 mb-3" />
            <Skeleton className="h-5 w-1/2 mb-8" />
            <Skeleton className="h-40 mb-4" />
            <Skeleton className="h-40 mb-4" />
          </>
        ) : plan ? (
          <>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-brand-accent/15 text-brand-secondary border-0">
                    {plan.status || "generated"}
                  </Badge>
                  {plan.createdAt && (
                    <span className="text-xs text-slate-500">
                      {new Date(plan.createdAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <h1 className="font-display text-3xl md:text-4xl font-semibold text-brand-primary">
                  {plan.title || "Revenue Plan"}
                </h1>
                {plan._church && (
                  <p className="text-slate-600 mt-1 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-brand-accent" />
                    Prepared for{" "}
                    <b className="text-brand-secondary">
                      {plan._church.church_name}
                    </b>
                    {plan._church.city && ` · ${plan._church.city}`}
                    {plan._church.state_region && `, ${plan._church.state_region}`}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={handleDownload}
                  disabled={downloading}
                  className="bg-brand-primary hover:bg-brand-secondary"
                >
                  <Download className="w-4 h-4 mr-1.5" />
                  {downloading ? "Preparing…" : "Download PDF"}
                </Button>
                <Link href="/pricing">
                  <Button
                    variant="outline"
                    className="border-brand-accent text-brand-secondary hover:bg-brand-accent/10"
                  >
                    <ShoppingBag className="w-4 h-4 mr-1.5" /> Upgrade
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {plan.summary && (
              <Card className="p-5 md:p-6 border-slate-200/80 shadow-sm bg-white mb-6 border-l-4 border-l-brand-accent">
                <p className="text-slate-700 leading-relaxed">{plan.summary}</p>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <StatCard
                icon={<TrendingUp className="w-5 h-5" />}
                label="Projected monthly"
                value={`$${totalMonthly.toLocaleString()}`}
                tone="accent"
              />
              <StatCard
                icon={<DollarSign className="w-5 h-5" />}
                label="Total startup cost"
                value={`$${totalStartup.toLocaleString()}`}
                tone="primary"
              />
              <StatCard
                icon={<Target className="w-5 h-5" />}
                label="Revenue ideas"
                value={ideas.length.toString()}
                tone="secondary"
              />
            </div>

            <h2 className="font-display text-2xl font-semibold text-brand-primary mb-4">
              Recommended revenue streams
            </h2>

            <div className="space-y-4">
              {ideas.length === 0 ? (
                <Card className="p-6 border-dashed border-2 border-slate-200 text-center">
                  <p className="text-slate-500">
                    No ideas generated yet. Try regenerating from the dashboard.
                  </p>
                </Card>
              ) : (
                ideas.map((idea, idx) => (
                  <Card
                    key={idx}
                    className="p-6 border-slate-200/80 shadow-sm bg-white"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-brand-accent/15 text-brand-secondary border-0 uppercase text-[10px] tracking-wider">
                        Idea {idx + 1}
                      </Badge>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-brand-primary mb-2">
                      {idea.name || "Untitled idea"}
                    </h3>
                    <p className="text-slate-700 mb-4">{idea.description}</p>

                    <div className="flex flex-wrap gap-3 mb-5">
                      <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-2.5">
                        <div className="text-[11px] uppercase tracking-wider text-slate-500">
                          Startup cost
                        </div>
                        <div className="font-display text-lg font-semibold text-brand-primary">
                          ${(Number(idea.startup_cost_usd) || 0).toLocaleString()}
                        </div>
                      </div>
                      <div className="rounded-lg bg-brand-accent/10 border border-brand-accent/20 px-4 py-2.5">
                        <div className="text-[11px] uppercase tracking-wider text-brand-secondary">
                          Projected / month
                        </div>
                        <div className="font-display text-lg font-semibold text-brand-primary">
                          $
                          {(
                            Number(idea.monthly_revenue_usd) || 0
                          ).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {idea.mission_alignment && (
                      <Section
                        icon={<Target className="w-4 h-4" />}
                        title="Mission alignment"
                      >
                        <p>{idea.mission_alignment}</p>
                      </Section>
                    )}

                    {idea.launch_steps && idea.launch_steps.length > 0 && (
                      <Section
                        icon={<Rocket className="w-4 h-4" />}
                        title="Launch plan"
                      >
                        <ol className="list-decimal pl-5 space-y-1.5 text-slate-700">
                          {idea.launch_steps.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ol>
                      </Section>
                    )}

                    {idea.risks && idea.risks.length > 0 && (
                      <Section
                        icon={<AlertCircle className="w-4 h-4" />}
                        title="Risks to watch"
                      >
                        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
                          {idea.risks.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      </Section>
                    )}
                  </Card>
                ))
              )}
            </div>

            <Card className="mt-8 p-6 bg-brand-gradient text-white border-0">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="text-sm text-white/75 uppercase tracking-wider mb-1">
                    Combined projected monthly revenue
                  </div>
                  <div className="font-display text-4xl font-semibold">
                    ${totalMonthly.toLocaleString()}
                  </div>
                </div>
                <Link href="/pricing">
                  <Button className="bg-brand-secondary text-brand-primary hover:bg-[#f5c93f] font-semibold">
                    Get the Launch Kit <ShoppingBag className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </Card>
          </>
        ) : null}
      </main>

      <SiteFooter />
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: "primary" | "secondary" | "accent";
}) {
  const tones = {
    primary: "bg-brand-primary/10 text-brand-primary",
    secondary: "bg-brand-secondary/10 text-brand-secondary",
    accent: "bg-brand-accent/15 text-brand-accent",
  };
  return (
    <Card className="p-5 border-slate-200/80 shadow-sm bg-white">
      <div
        className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${tones[tone]}`}
      >
        {icon}
      </div>
      <div className="text-xs uppercase tracking-wider text-slate-500 mb-1">
        {label}
      </div>
      <div className="font-display text-2xl font-semibold text-brand-primary">
        {value}
      </div>
    </Card>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4 last:mb-0">
      <div className="flex items-center gap-2 text-brand-secondary font-medium mb-2">
        {icon}
        <span>{title}</span>
      </div>
      <div className="text-sm text-slate-700">{children}</div>
    </div>
  );
}
