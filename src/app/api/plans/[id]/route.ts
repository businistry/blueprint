import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { totalumSdk } from "@/lib/totalum";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    console.log("[plan GET] user:", session.user.id, "plan:", id);

    const res = await totalumSdk.crud.getRecordById("business_plan", id);
    const plan: any = res.data;
    if (!plan) {
      return NextResponse.json({ ok: false, error: "Plan not found" }, { status: 404 });
    }
    const planUserId = typeof plan.user === "string" ? plan.user : plan.user?._id;
    if (planUserId !== session.user.id) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
    }

    let church: any = null;
    const churchId = typeof plan.church === "string" ? plan.church : plan.church?._id;
    if (churchId) {
      const c = await totalumSdk.crud.getRecordById("church_profile", churchId);
      church = c.data;
    }

    return NextResponse.json({ ok: true, data: { ...plan, _church: church } });
  } catch (e: any) {
    console.error("[plan GET] error:", e);
    return NextResponse.json({ ok: false, error: e?.message || "Server error" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    console.log("[plan DELETE] user:", session.user.id, "plan:", id);

    const existing = await totalumSdk.crud.getRecordById("business_plan", id);
    const plan: any = existing.data;
    if (!plan) {
      return NextResponse.json({ ok: false, error: "Plan not found" }, { status: 404 });
    }
    const planUserId = typeof plan.user === "string" ? plan.user : plan.user?._id;
    if (planUserId !== session.user.id) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
    }

    await totalumSdk.crud.deleteRecordById("business_plan", id);
    return NextResponse.json({ ok: true, data: { deleted: true } });
  } catch (e: any) {
    console.error("[plan DELETE] error:", e);
    return NextResponse.json({ ok: false, error: e?.message || "Server error" }, { status: 500 });
  }
}
