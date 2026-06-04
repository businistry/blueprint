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

    console.log("[church-profile GET] user:", session.user.id);

    const res = await totalumSdk.crud.query("church_profile", {
      _filter: { user: session.user.id },
      _sort: { createdAt: "desc" },
      _limit: 1,
    });

    const profile = (res.data as any[])?.[0] || null;
    return NextResponse.json({ ok: true, data: profile });
  } catch (e: any) {
    console.error("[church-profile GET] error:", e);
    return NextResponse.json({ ok: false, error: e?.message || "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    const body = (await req.json()) as Record<string, any>;

    const payload = {
      church_name: body.church_name || "",
      denomination: body.denomination || "",
      city: body.city || "",
      state_region: body.state_region || "",
      member_count: Number(body.member_count) || 0,
      staff_count: Number(body.staff_count) || 0,
      weekly_budget: Number(body.weekly_budget) || 0,
      mission_statement: body.mission_statement || "",
      physical_assets: body.physical_assets || "",
      human_assets: body.human_assets || "",
      community_needs: body.community_needs || "",
      constraints: body.constraints || "",
      user: session.user.id,
    };

    console.log("[church-profile POST] saving for user:", session.user.id);

    const existing = await totalumSdk.crud.query("church_profile", {
      _filter: { user: session.user.id },
      _limit: 1,
    });
    const existingRecord = (existing.data as any[])?.[0];

    let record: any;
    if (existingRecord?._id) {
      const updated = await totalumSdk.crud.editRecordById(
        "church_profile",
        existingRecord._id,
        payload
      );
      record = updated.data;
      console.log("[church-profile POST] updated:", existingRecord._id);
    } else {
      const created = await totalumSdk.crud.createRecord("church_profile", payload);
      record = created.data;
      console.log("[church-profile POST] created:", record?._id);
    }
    return NextResponse.json({ ok: true, data: record });
  } catch (e: any) {
    console.error("[church-profile POST] error:", e);
    return NextResponse.json({ ok: false, error: e?.message || "Server error" }, { status: 500 });
  }
}
