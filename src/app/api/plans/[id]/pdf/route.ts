import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { totalumSdk } from "@/lib/totalum";

function escapeHtml(input: string): string {
  return String(input ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderHtml(plan: any, church: any, ideas: any[]): string {
  const total = ideas.reduce((sum, i) => sum + (Number(i.monthly_revenue_usd) || 0), 0);
  return `<!doctype html>
<html><head>
<meta charset="utf-8" />
<title>${escapeHtml(plan.title || "Revenue Plan")}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; color: #1a2332; margin: 40px; line-height: 1.55; }
  h1 { font-size: 28px; color: #1a2332; margin: 0 0 6px; }
  h2 { font-size: 18px; color: #1a2332; margin: 26px 0 10px; border-bottom: 2px solid #d0b53c; padding-bottom: 4px; }
  h3 { font-size: 16px; color: #1a2332; margin: 18px 0 6px; }
  .meta { color: #475569; font-size: 12px; margin-bottom: 22px; }
  .badge { display: inline-block; padding: 3px 8px; background: #f1b92e; color: #1a2332; border-radius: 999px; font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; margin-right: 6px; font-weight: 600; }
  .summary { background: #f8fafc; border-left: 4px solid #d0b53c; padding: 14px 18px; border-radius: 8px; color: #1a2332; font-size: 13.5px; }
  .idea { page-break-inside: avoid; border: 1px solid #e2e8f0; border-radius: 10px; padding: 18px 20px; margin: 14px 0; background: #fff; }
  .row { display: flex; gap: 16px; margin: 8px 0 14px; flex-wrap: wrap; }
  .stat { background: #f8fafc; border-radius: 8px; padding: 8px 12px; font-size: 12px; color: #475569; }
  .stat b { display: block; font-size: 16px; color: #1a2332; }
  ul { padding-left: 18px; margin: 6px 0; }
  ul li { margin: 4px 0; }
  .totals { background: #1a2332; color: white; padding: 16px 20px; border-radius: 10px; margin-top: 22px; display: flex; justify-content: space-between; align-items: center; }
  .totals .big { font-size: 24px; }
  .footer { margin-top: 40px; color: #94a3b8; font-size: 11px; text-align: center; }
</style>
</head>
<body>
  <h1>${escapeHtml(plan.title || "Revenue Plan")}</h1>
  <div class="meta">
    Prepared for <b>${escapeHtml(church?.church_name || "your church")}</b>${
    church?.city ? " · " + escapeHtml(church.city) : ""
  }${church?.state_region ? ", " + escapeHtml(church.state_region) : ""}<br/>
    Generated ${new Date(plan.createdAt || Date.now()).toLocaleDateString()}
  </div>

  <div class="summary">${escapeHtml(plan.summary || "")}</div>

  <h2>Recommended revenue streams</h2>
  ${ideas
    .map(
      (idea, idx) => `
    <div class="idea">
      <div><span class="badge">Idea ${idx + 1}</span></div>
      <h3>${escapeHtml(idea.name || "Untitled")}</h3>
      <p>${escapeHtml(idea.description || "")}</p>
      <div class="row">
        <div class="stat"><span>Startup cost</span><b>$${(Number(idea.startup_cost_usd) || 0).toLocaleString()}</b></div>
        <div class="stat"><span>Projected / month</span><b>$${(Number(idea.monthly_revenue_usd) || 0).toLocaleString()}</b></div>
      </div>
      <h3>Mission alignment</h3>
      <p>${escapeHtml(idea.mission_alignment || "")}</p>
      <h3>Launch plan</h3>
      <ul>${(idea.launch_steps || []).map((s: string) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
      <h3>Risks to watch</h3>
      <ul>${(idea.risks || []).map((s: string) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
    </div>
  `
    )
    .join("")}

  <div class="totals">
    <span>Combined projected monthly revenue</span>
    <span class="big">$${total.toLocaleString()}</span>
  </div>

  <div class="footer">Businistry Blueprint · A Businistry Group product · businistry.group</div>
</body></html>`;
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    console.log("[plan PDF] user:", session.user.id, "plan:", id);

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

    let ideas: any[] = [];
    try {
      ideas = typeof plan.ideas === "string" ? JSON.parse(plan.ideas) : plan.ideas || [];
    } catch (err) {
      console.error("[plan PDF] failed to parse ideas:", err);
    }

    const html = renderHtml(plan, church, ideas);
    const pdf = await totalumSdk.files.createPdfFromHtml({
      html,
      name: `${(plan.title || "revenue-plan").toString().toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`,
    });

    const url = (pdf.data as any)?.url;
    if (!url) {
      console.error("[plan PDF] no url returned", pdf);
      return NextResponse.json({ ok: false, error: "PDF generation failed" }, { status: 500 });
    }
    return NextResponse.json({ ok: true, data: { url } });
  } catch (e: any) {
    console.error("[plan PDF] error:", e);
    return NextResponse.json({ ok: false, error: e?.message || "Server error" }, { status: 500 });
  }
}
