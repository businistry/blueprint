import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { totalumSdk } from "@/lib/totalum";

export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    console.log("[plans GET] user:", session.user.id);

    const res = await totalumSdk.crud.query("business_plan", {
      _filter: { user: session.user.id },
      _sort: { createdAt: "desc" },
      _limit: 50,
    });

    const plans = (res.data as any[]) || [];
    return NextResponse.json({ ok: true, data: plans });
  } catch (e: any) {
    console.error("[plans GET] error:", e);
    return NextResponse.json({ ok: false, error: e?.message || "Server error" }, { status: 500 });
  }
}
