import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { totalumSdk } from "@/lib/totalum";

const PRODUCT_CATALOG: Record<
  string,
  { name: string; amount: number; type: "revenue_plan" | "launch_kit" | "subscription" | "consulting" }
> = {
  revenue_plan: { name: "Businistry Blueprint", amount: 97, type: "revenue_plan" },
  launch_kit: { name: "Full Launch Kit", amount: 297, type: "launch_kit" },
  subscription_basic: { name: "Coaching — Basic ($49/mo)", amount: 49, type: "subscription" },
  subscription_pro: { name: "Coaching — Pro ($99/mo)", amount: 99, type: "subscription" },
  consulting_starter: { name: "Done-for-you Consulting (Starter)", amount: 1500, type: "consulting" },
  consulting_full: { name: "Done-for-you Consulting (Full)", amount: 7500, type: "consulting" },
};

export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    const res = await totalumSdk.crud.query("purchase", {
      _filter: { user: session.user.id },
      _sort: { createdAt: "desc" },
      _limit: 50,
    });
    const items = (res.data as any[]) || [];
    return NextResponse.json({ ok: true, data: items });
  } catch (e: any) {
    console.error("[purchases GET] error:", e);
    return NextResponse.json({ ok: false, error: e?.message || "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    const body = (await req.json()) as { product_key?: string; business_plan_id?: string };
    const key = body.product_key || "";
    const product = PRODUCT_CATALOG[key];
    if (!product) {
      return NextResponse.json({ ok: false, error: "Unknown product" }, { status: 400 });
    }

    console.log("[purchases POST] user:", session.user.id, "product:", key);

    const payload: any = {
      product_name: product.name,
      product_type: product.type,
      amount_usd: product.amount,
      status: "pending",
      stripe_session_id: "",
      user: session.user.id,
    };
    if (body.business_plan_id) payload.business_plan = body.business_plan_id;

    const created = await totalumSdk.crud.createRecord("purchase", payload);
    return NextResponse.json({ ok: true, data: created.data });
  } catch (e: any) {
    console.error("[purchases POST] error:", e);
    return NextResponse.json({ ok: false, error: e?.message || "Server error" }, { status: 500 });
  }
}
