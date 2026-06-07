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
  Users,
  FileText,
  ShoppingBag,
  Building2,
  DollarSign,
  Shield,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";

interface AdminStats {
  counts: { users: number; plans: number; purchases: number; churches: number };
  revenue_completed_usd: number;
  recent_users: any[];
  recent_plans: any[];
  recent_purchases: any[];
}

export default function AdminPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.push("/login?redirect=/admin");
      return;
    }
    const role = (session.user as any).role;
    if (role !== "admin") {
      toast.error("Admin access required");
      router.push("/dashboard");
      return;
    }
    void loadStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPending, session]);

  async function loadStats() {
    setLoading(true);
    console.log("[admin] loading stats");
    const res = await api.get<AdminStats>("/api/admin/stats");
    if (!res.ok) {
      toast.error(res.error?.toString() || "Could not load admin data");
      setLoading(false);
      return;
    }
    setStats(res.data || null);
    setLoading(false);
  }

  async function updatePurchaseStatus(id: string, status: string) {
    setUpdating(id);
    console.log("[admin] updating purchase", id, "to", status);
    const res = await api.put<any>(`/api/admin/purchases/${id}`, { status });
    setUpdating(null);
    if (!res.ok) {
      toast.error(res.error?.toString() || "Could not update");
      return;
    }
    toast.success(`Marked ${status}`);
    void loadStats();
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1 container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/dashboard"
          className="text-sm text-slate-500 hover:text-brand-primary inline-flex items-center mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to dashboard
        </Link>

        <div className="mb-8 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-brand-primary text-white flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-brand-accent font-semibold">
              Admin
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-semibold text-brand-primary">
              Operations dashboard
            </h1>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
        ) : stats ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
              <StatTile
                icon={<Users className="w-5 h-5" />}
                label="Users"
                value={stats.counts.users}
              />
              <StatTile
                icon={<Building2 className="w-5 h-5" />}
                label="Churches"
                value={stats.counts.churches}
              />
              <StatTile
                icon={<FileText className="w-5 h-5" />}
                label="Plans"
                value={stats.counts.plans}
              />
              <StatTile
                icon={<ShoppingBag className="w-5 h-5" />}
                label="Purchases"
                value={stats.counts.purchases}
              />
              <StatTile
                icon={<DollarSign className="w-5 h-5" />}
                label="Revenue"
                value={`$${stats.revenue_completed_usd.toLocaleString()}`}
                highlight
              />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-10">
              <Card className="p-6 border-slate-200/80 shadow-sm bg-white">
                <h2 className="font-display text-lg font-semibold text-brand-primary mb-4">
                  Recent users
                </h2>
                {stats.recent_users.length === 0 ? (
                  <p className="text-sm text-slate-500">No users yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {stats.recent_users.slice(0, 8).map((u) => (
                      <div key={u._id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-brand-primary truncate">
                            {u.name || u.email || "Anonymous"}
                          </div>
                          <div className="text-xs text-slate-500 truncate">{u.email}</div>
                        </div>
                        {u.role === "admin" && (
                          <Badge className="bg-brand-primary text-white border-0">admin</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card className="p-6 border-slate-200/80 shadow-sm bg-white">
                <h2 className="font-display text-lg font-semibold text-brand-primary mb-4">
                  Recent revenue plans
                </h2>
                {stats.recent_plans.length === 0 ? (
                  <p className="text-sm text-slate-500">No plans yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {stats.recent_plans.slice(0, 8).map((p) => (
                      <div key={p._id} className="py-2.5">
                        <div className="text-sm font-medium text-brand-primary line-clamp-1">
                          {p.title || "Untitled plan"}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                          <Badge
                            variant="secondary"
                            className="bg-brand-accent/15 text-brand-secondary border-0 text-[10px]"
                          >
                            {p.status || "generated"}
                          </Badge>
                          {p.createdAt && (
                            <span>{new Date(p.createdAt).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            <Card className="p-6 border-slate-200/80 shadow-sm bg-white">
              <h2 className="font-display text-lg font-semibold text-brand-primary mb-4">
                Recent purchases
              </h2>
              {stats.recent_purchases.length === 0 ? (
                <p className="text-sm text-slate-500">No purchases yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="text-left py-2.5 pr-3">Product</th>
                        <th className="text-left py-2.5 pr-3">Type</th>
                        <th className="text-right py-2.5 pr-3">Amount</th>
                        <th className="text-left py-2.5 pr-3">Status</th>
                        <th className="text-left py-2.5 pr-3">Date</th>
                        <th className="text-right py-2.5 pl-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {stats.recent_purchases.map((p) => (
                        <tr key={p._id}>
                          <td className="py-3 pr-3 font-medium text-brand-primary">
                            {p.product_name}
                          </td>
                          <td className="py-3 pr-3 text-slate-600 capitalize">
                            {(p.product_type || "").replace("_", " ")}
                          </td>
                          <td className="py-3 pr-3 text-right font-medium text-brand-primary">
                            ${Number(p.amount_usd || 0).toLocaleString()}
                          </td>
                          <td className="py-3 pr-3">
                            <Badge
                              className={`border-0 ${
                                p.status === "completed"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : p.status === "cancelled"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {p.status || "pending"}
                            </Badge>
                          </td>
                          <td className="py-3 pr-3 text-slate-500 text-xs">
                            {p.createdAt
                              ? new Date(p.createdAt).toLocaleDateString()
                              : ""}
                          </td>
                          <td className="py-3 pl-3 text-right">
                            <div className="inline-flex gap-1">
                              {p.status !== "completed" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={updating === p._id}
                                  onClick={() =>
                                    updatePurchaseStatus(p._id, "completed")
                                  }
                                  className="h-7 text-xs border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                                >
                                  Mark paid
                                </Button>
                              )}
                              {p.status !== "cancelled" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={updating === p._id}
                                  onClick={() =>
                                    updatePurchaseStatus(p._id, "cancelled")
                                  }
                                  className="h-7 text-xs border-red-300 text-red-700 hover:bg-red-50"
                                >
                                  Cancel
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </>
        ) : null}
      </main>

      <SiteFooter />
    </div>
  );
}

function StatTile({
  icon,
  label,
  value,
  highlight,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  highlight?: boolean;
}) {
  return (
    <Card
      className={`p-5 border-slate-200/80 shadow-sm ${
        highlight ? "bg-brand-gradient text-white" : "bg-white"
      }`}
    >
      <div
        className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${
          highlight ? "bg-white/15 text-white" : "bg-brand-accent/15 text-brand-accent"
        }`}
      >
        {icon}
      </div>
      <div
        className={`text-xs uppercase tracking-wider mb-1 ${
          highlight ? "text-white/75" : "text-slate-500"
        }`}
      >
        {label}
      </div>
      <div
        className={`font-display text-2xl font-semibold ${
          highlight ? "text-white" : "text-brand-primary"
        }`}
      >
        {value}
      </div>
    </Card>
  );
}
