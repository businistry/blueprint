"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { SiteHeader } from "@/components/common/SiteHeader";
import { SiteFooter } from "@/components/common/SiteFooter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowRight,
  Building2,
  FileText,
  Sparkles,
  Plus,
  CheckCircle2,
  ClipboardList,
  ShoppingBag,
  Shield,
} from "lucide-react";
import { toast } from "sonner";

interface ChurchProfile {
  _id: string;
  church_name?: string;
  city?: string;
  state_region?: string;
  member_count?: number;
}

interface BusinessPlan {
  _id: string;
  title?: string;
  summary?: string;
  status?: string;
  createdAt?: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending: sessionLoading } = useSession();

  const [profile, setProfile] = useState<ChurchProfile | null>(null);
  const [plans, setPlans] = useState<BusinessPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (sessionLoading) return;
    if (!session?.user) {
      router.push("/login?redirect=/dashboard");
      return;
    }
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionLoading, session]);

  async function loadData() {
    setLoading(true);
    console.log("[dashboard] loading data");
    const [profileRes, plansRes] = await Promise.all([
      api.get<ChurchProfile | null>("/api/church-profile"),
      api.get<BusinessPlan[]>("/api/plans"),
    ]);
    if (profileRes.ok) setProfile(profileRes.data || null);
    if (plansRes.ok) setPlans(plansRes.data || []);
    setLoading(false);
  }

  async function handleGenerate() {
    if (!profile) {
      toast.error("Please complete the questionnaire first.");
      router.push("/questionnaire");
      return;
    }
    setGenerating(true);
    console.log("[dashboard] generating new plan");
    const res = await api.post<BusinessPlan>("/api/plans/generate", {});
    setGenerating(false);
    if (!res.ok || !res.data) {
      toast.error(res.error?.toString() || "Could not generate plan");
      return;
    }
    toast.success("Your revenue plan is ready!");
    router.push(`/plan/${res.data._id}`);
  }

  const userRole = (session?.user as any)?.role;
  const isAdmin = userRole === "admin";

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1 container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-brand-accent font-semibold mb-1">
              Welcome back
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-semibold text-brand-primary">
              Hello, {session?.user?.name?.split(" ")[0] || "Friend"}
            </h1>
            <p className="text-slate-600 mt-1">
              Your mission-aligned revenue command center.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {isAdmin && (
              <Link href="/admin">
                <Button variant="outline">
                  <Shield className="w-4 h-4 mr-2" /> Admin
                </Button>
              </Link>
            )}
            <Link href="/pricing">
              <Button variant="outline">
                <ShoppingBag className="w-4 h-4 mr-2" /> Pricing
              </Button>
            </Link>
            <Link href="/profile">
              <Button variant="outline">Profile</Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          <Card className="p-6 border-slate-200/80 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-brand-accent/15 text-brand-accent flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="text-sm font-medium text-slate-500">Church profile</div>
            </div>
            {loading ? (
              <Skeleton className="h-7 w-40" />
            ) : profile ? (
              <>
                <div className="font-display text-xl font-semibold text-brand-primary">
                  {profile.church_name || "Untitled church"}
                </div>
                <div className="text-sm text-slate-500 mt-1">
                  {[profile.city, profile.state_region].filter(Boolean).join(", ")}
                  {profile.member_count ? ` · ${profile.member_count} members` : ""}
                </div>
                <Link href="/questionnaire">
                  <Button variant="ghost" className="mt-3 px-0 text-brand-accent">
                    Edit profile <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <div className="font-display text-xl font-semibold text-brand-primary">
                  Not set up yet
                </div>
                <Link href="/questionnaire">
                  <Button className="mt-3 bg-brand-primary hover:bg-brand-secondary">
                    Start questionnaire
                  </Button>
                </Link>
              </>
            )}
          </Card>

          <Card className="p-6 border-slate-200/80 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-brand-primary/10 text-brand-primary flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div className="text-sm font-medium text-slate-500">Revenue plans</div>
            </div>
            {loading ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <>
                <div className="font-display text-3xl font-semibold text-brand-primary">
                  {plans.length}
                </div>
                <div className="text-sm text-slate-500 mt-1">
                  {plans.length === 0
                    ? "No plans generated yet"
                    : `${plans.length} plan${plans.length === 1 ? "" : "s"} in your account`}
                </div>
              </>
            )}
          </Card>

          <Card className="p-6 border-slate-200/80 shadow-sm bg-brand-gradient text-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-white/15 text-white flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="text-sm font-medium text-white/80">Next step</div>
            </div>
            <div className="font-display text-lg font-semibold text-white">
              {profile
                ? "Generate a fresh AI plan"
                : "Complete the questionnaire"}
            </div>
            <p className="text-sm text-white/75 mt-1 mb-4">
              {profile
                ? "We'll analyze your assets and propose mission-aligned revenue ideas."
                : "Tell us about your congregation so we can tailor the plan."}
            </p>
            {profile ? (
              <Button
                onClick={handleGenerate}
                disabled={generating}
                className="bg-brand-secondary text-brand-primary hover:bg-[#f5c93f] font-semibold"
              >
                {generating ? "Generating…" : "Generate plan"} <Sparkles className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Link href="/questionnaire">
                <Button className="bg-brand-secondary text-brand-primary hover:bg-[#f5c93f] font-semibold">
                  Get started <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            )}
          </Card>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-semibold text-brand-primary">
            Your revenue plans
          </h2>
          {profile && (
            <Button
              onClick={handleGenerate}
              disabled={generating}
              size="sm"
              className="bg-brand-primary hover:bg-brand-secondary"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              {generating ? "Generating…" : "New plan"}
            </Button>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        ) : plans.length === 0 ? (
          <Card className="p-10 border-dashed border-2 border-slate-200 bg-white text-center">
            <div className="w-12 h-12 rounded-full bg-brand-accent/15 text-brand-accent flex items-center justify-center mx-auto mb-3">
              <ClipboardList className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-semibold text-brand-primary mb-1">
              No plans yet
            </h3>
            <p className="text-slate-500 max-w-md mx-auto mb-4">
              {profile
                ? "Generate your first AI-powered revenue plan now."
                : "Finish the church questionnaire and we'll build your first plan."}
            </p>
            {profile ? (
              <Button
                onClick={handleGenerate}
                disabled={generating}
                className="bg-brand-primary hover:bg-brand-secondary"
              >
                {generating ? "Generating…" : "Generate plan"}
              </Button>
            ) : (
              <Link href="/questionnaire">
                <Button className="bg-brand-primary hover:bg-brand-secondary">
                  Start questionnaire
                </Button>
              </Link>
            )}
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plans.map((plan) => (
              <Link key={plan._id} href={`/plan/${plan._id}`}>
                <Card className="p-5 border-slate-200/80 shadow-sm hover:shadow-md transition cursor-pointer h-full">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-display text-lg font-semibold text-brand-primary line-clamp-1">
                      {plan.title || "Untitled plan"}
                    </h3>
                    <Badge
                      variant="secondary"
                      className="bg-brand-accent/15 text-brand-secondary border-0"
                    >
                      {plan.status || "generated"}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-600 line-clamp-2">
                    {plan.summary || "Tailored revenue ideas based on your assets."}
                  </p>
                  <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
                    <span>
                      {plan.createdAt
                        ? new Date(plan.createdAt).toLocaleDateString()
                        : ""}
                    </span>
                    <span className="text-brand-accent font-medium flex items-center">
                      Open <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}

        <Card className="mt-10 p-6 border-slate-200/80 shadow-sm bg-white flex flex-col md:flex-row md:items-center gap-4 justify-between">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-brand-primary/10 text-brand-primary flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display text-lg font-semibold text-brand-primary">
                Ready to go further?
              </div>
              <p className="text-sm text-slate-600">
                Add the Launch Kit, monthly coaching, or done-for-you consulting
                to accelerate execution.
              </p>
            </div>
          </div>
          <Link href="/pricing">
            <Button className="bg-brand-secondary text-brand-primary hover:bg-[#f5c93f] font-semibold">
              See pricing <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </Card>
      </main>

      <SiteFooter />
    </div>
  );
}
