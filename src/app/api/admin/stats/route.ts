import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { totalumSdk } from "@/lib/totalum";

async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { ok: false, status: 401, error: "Unauthorized" } as const;
  const role = (session.user as any).role;
  if (role !== "admin") return { ok: false, status: 403, error: "Forbidden" } as const;
  return { ok: true, session } as const;
}

export async function GET() {
  try {
    const gate = await requireAdmin();
    if (!gate.ok) return NextResponse.json({ ok: false, error: gate.error }, { status: gate.status });

    console.log("[admin/stats] loading aggregate stats");

    const [usersRes, plansRes, purchasesRes, churchesRes] = await Promise.all([
      totalumSdk.crud.query("user", { _sort: { createdAt: "desc" }, _limit: 50 }),
      totalumSdk.crud.query("business_plan", { _sort: { createdAt: "desc" }, _limit: 20 }),
      totalumSdk.crud.query("purchase", { _sort: { createdAt: "desc" }, _limit: 20 }),
      totalumSdk.crud.query("church_profile", { _sort: { createdAt: "desc" }, _limit: 1 }),
    ]);

    const users = (usersRes.data as any[]) || [];
    const plans = (plansRes.data as any[]) || [];
    const purchases = (purchasesRes.data as any[]) || [];
    const churches = (churchesRes.data as any[]) || [];

    const revenue = purchases
      .filter((p) => p.status === "completed")
      .reduce((sum, p) => sum + (Number(p.amount_usd) || 0), 0);

    return NextResponse.json({
      ok: true,
      data: {
        counts: {
          users: users.length,
          plans: plans.length,
          purchases: purchases.length,
          churches: churches.length,
        },
        revenue_completed_usd: revenue,
        recent_users: users.slice(0, 10),
        recent_plans: plans.slice(0, 10),
        recent_purchases: purchases.slice(0, 10),
      },
    });
  } catch (e: any) {
    console.error("[admin/stats] error:", e);
    return NextResponse.json({ ok: false, error: e?.message || "Server error" }, { status: 500 });
  }
}
