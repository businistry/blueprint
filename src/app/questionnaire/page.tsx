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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface FormState {
  church_name: string;
  denomination: string;
  city: string;
  state_region: string;
  member_count: string;
  staff_count: string;
  weekly_budget: string;
  mission_statement: string;
  physical_assets: string;
  human_assets: string;
  community_needs: string;
  constraints: string;
}

const empty: FormState = {
  church_name: "",
  denomination: "",
  city: "",
  state_region: "",
  member_count: "",
  staff_count: "",
  weekly_budget: "",
  mission_statement: "",
  physical_assets: "",
  human_assets: "",
  community_needs: "",
  constraints: "",
};

const STEPS = [
  { id: 1, title: "About your church", subtitle: "The basics" },
  { id: 2, title: "Size & resources", subtitle: "Who you serve" },
  { id: 3, title: "Mission & assets", subtitle: "Your strengths" },
  { id: 4, title: "Community & limits", subtitle: "Reality check" },
];

export default function QuestionnairePage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [form, setForm] = useState<FormState>(empty);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.push("/login?redirect=/questionnaire");
      return;
    }
    void loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPending, session]);

  async function loadProfile() {
    console.log("[questionnaire] loading existing profile");
    const res = await api.get<any>("/api/church-profile");
    if (res.ok && res.data) {
      setForm({
        church_name: res.data.church_name || "",
        denomination: res.data.denomination || "",
        city: res.data.city || "",
        state_region: res.data.state_region || "",
        member_count: res.data.member_count?.toString() || "",
        staff_count: res.data.staff_count?.toString() || "",
        weekly_budget: res.data.weekly_budget?.toString() || "",
        mission_statement: res.data.mission_statement || "",
        physical_assets: res.data.physical_assets || "",
        human_assets: res.data.human_assets || "",
        community_needs: res.data.community_needs || "",
        constraints: res.data.constraints || "",
      });
    }
    setLoading(false);
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function next() {
    if (step === 1 && !form.church_name.trim()) {
      toast.error("Please enter your church name");
      return;
    }
    if (step < STEPS.length) setStep(step + 1);
  }

  function back() {
    if (step > 1) setStep(step - 1);
  }

  async function handleSubmit(generateAfter: boolean) {
    if (!form.church_name.trim()) {
      toast.error("Church name is required");
      setStep(1);
      return;
    }
    setSaving(true);
    console.log("[questionnaire] saving profile, generateAfter:", generateAfter);
    const payload = {
      ...form,
      member_count: form.member_count ? Number(form.member_count) : undefined,
      staff_count: form.staff_count ? Number(form.staff_count) : undefined,
      weekly_budget: form.weekly_budget ? Number(form.weekly_budget) : undefined,
    };
    const res = await api.post<any>("/api/church-profile", payload);
    if (!res.ok) {
      setSaving(false);
      toast.error(res.error?.toString() || "Could not save profile");
      return;
    }
    if (!generateAfter) {
      setSaving(false);
      toast.success("Profile saved");
      router.push("/dashboard");
      return;
    }
    const gen = await api.post<any>("/api/plans/generate", {});
    setSaving(false);
    if (!gen.ok || !gen.data) {
      toast.error(gen.error?.toString() || "Could not generate plan");
      router.push("/dashboard");
      return;
    }
    toast.success("Your plan is ready!");
    router.push(`/plan/${gen.data._id}`);
  }

  const progress = (step / STEPS.length) * 100;

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <SiteHeader />
        <main className="flex-1 container mx-auto max-w-3xl px-4 py-12">
          <div className="h-8 w-48 bg-slate-200 rounded animate-pulse mb-4" />
          <div className="h-64 bg-slate-200 rounded animate-pulse" />
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1 container mx-auto max-w-3xl px-4 sm:px-6 py-10">
        <Link href="/dashboard" className="text-sm text-slate-500 hover:text-brand-primary inline-flex items-center mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to dashboard
        </Link>

        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.18em] text-brand-accent font-semibold mb-1">
            Church Questionnaire
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-brand-primary">
            {STEPS[step - 1].title}
          </h1>
          <p className="text-slate-600 mt-1">{STEPS[step - 1].subtitle}</p>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Step {step} of {STEPS.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2 bg-slate-200" />
        </div>

        <Card className="p-6 md:p-8 border-slate-200/80 shadow-sm bg-white">
          {step === 1 && (
            <div className="space-y-5">
              <Field label="Church name *">
                <Input
                  placeholder="Grace Community Church"
                  value={form.church_name}
                  onChange={(e) => update("church_name", e.target.value)}
                />
              </Field>
              <Field label="Denomination">
                <Input
                  placeholder="Non-denominational, Baptist, Methodist…"
                  value={form.denomination}
                  onChange={(e) => update("denomination", e.target.value)}
                />
              </Field>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="City">
                  <Input
                    placeholder="Nashville"
                    value={form.city}
                    onChange={(e) => update("city", e.target.value)}
                  />
                </Field>
                <Field label="State / region">
                  <Input
                    placeholder="TN"
                    value={form.state_region}
                    onChange={(e) => update("state_region", e.target.value)}
                  />
                </Field>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field label="Members (approx.)">
                  <Input
                    type="number"
                    placeholder="250"
                    value={form.member_count}
                    onChange={(e) => update("member_count", e.target.value)}
                  />
                </Field>
                <Field label="Staff / volunteers">
                  <Input
                    type="number"
                    placeholder="8"
                    value={form.staff_count}
                    onChange={(e) => update("staff_count", e.target.value)}
                  />
                </Field>
                <Field label="Weekly budget ($)">
                  <Input
                    type="number"
                    placeholder="8000"
                    value={form.weekly_budget}
                    onChange={(e) => update("weekly_budget", e.target.value)}
                  />
                </Field>
              </div>
              <p className="text-xs text-slate-500">
                Rough numbers are fine — this helps tailor realistic revenue
                projections.
              </p>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <Field label="Mission statement" hint="What is your church's heart?">
                <Textarea
                  rows={3}
                  placeholder="To love God, love people, and serve our city through the gospel of Jesus Christ."
                  value={form.mission_statement}
                  onChange={(e) => update("mission_statement", e.target.value)}
                />
              </Field>
              <Field label="Physical assets" hint="Spaces, equipment, facilities you already own or rent.">
                <Textarea
                  rows={4}
                  placeholder="Main sanctuary (seats 350), commercial kitchen, gymnasium, fenced playground, 12-acre lot with parking, sound and lighting equipment, classroom wing…"
                  value={form.physical_assets}
                  onChange={(e) => update("physical_assets", e.target.value)}
                />
              </Field>
              <Field label="Human assets" hint="Skills, professions, and passions inside your congregation.">
                <Textarea
                  rows={4}
                  placeholder="Worship team with recording experience, two licensed counselors, retired contractor, several teachers, small business owners…"
                  value={form.human_assets}
                  onChange={(e) => update("human_assets", e.target.value)}
                />
              </Field>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <Field label="Community needs" hint="What problems does your neighborhood face?">
                <Textarea
                  rows={4}
                  placeholder="Affordable childcare gap, underemployment, food insecurity in two ZIP codes, lack of recovery support groups…"
                  value={form.community_needs}
                  onChange={(e) => update("community_needs", e.target.value)}
                />
              </Field>
              <Field label="Constraints" hint="Zoning rules, denominational limits, capacity, anything off-limits.">
                <Textarea
                  rows={4}
                  placeholder="No alcohol sales, limited weekday volunteer pool, zoning restricts retail use, board prefers debt-free initiatives…"
                  value={form.constraints}
                  onChange={(e) => update("constraints", e.target.value)}
                />
              </Field>
              <div className="rounded-lg bg-brand-accent/10 border border-brand-accent/20 p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-brand-accent shrink-0 mt-0.5" />
                <p className="text-sm text-slate-700">
                  When you click <b>Generate plan</b>, our AI will analyze your
                  assets and create a tailored revenue plan — usually in 15–30
                  seconds.
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
            <Button
              variant="ghost"
              onClick={back}
              disabled={step === 1 || saving}
              className="text-slate-600"
            >
              <ArrowLeft className="w-4 h-4 mr-1" /> Back
            </Button>

            {step < STEPS.length ? (
              <Button
                onClick={next}
                disabled={saving}
                className="bg-brand-primary hover:bg-brand-secondary"
              >
                Next <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleSubmit(false)}
                  disabled={saving}
                >
                  Save & exit
                </Button>
                <Button
                  onClick={() => handleSubmit(true)}
                  disabled={saving}
                  className="bg-brand-secondary text-brand-primary hover:bg-[#f5c93f] font-semibold"
                >
                  {saving ? "Working…" : (
                    <>
                      Generate plan <Sparkles className="w-4 h-4 ml-1.5" />
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </Card>
      </main>

      <SiteFooter />
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label className="text-sm font-medium text-brand-primary mb-1.5 block">
        {label}
      </Label>
      {children}
      {hint && <p className="text-xs text-slate-500 mt-1.5">{hint}</p>}
    </div>
  );
}
