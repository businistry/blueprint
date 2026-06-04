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

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const gate = await requireAdmin();
    if (!gate.ok) return NextResponse.json({ ok: false, error: gate.error }, { status: gate.status });

    const { id } = await params;
    const body = (await req.json()) as { status?: string };
    const status = body.status;
    if (!status || !["pending", "completed", "cancelled"].includes(status)) {
      return NextResponse.json({ ok: false, error: "Invalid status" }, { status: 400 });
    }

    console.log("[admin/purchases PUT] updating", id, "to", status);
    const updated = await totalumSdk.crud.editRecordById("purchase", id, { status });
    return NextResponse.json({ ok: true, data: updated.data });
  } catch (e: any) {
    console.error("[admin/purchases PUT] error:", e);
    return NextResponse.json({ ok: false, error: e?.message || "Server error" }, { status: 500 });
  }
}
