import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { totalumSdk } from "@/lib/totalum";

interface Idea {
  name: string;
  description: string;
  startup_cost_usd: number;
  monthly_revenue_usd: number;
  mission_alignment: string;
  launch_steps: string[];
  risks: string[];
}

function fallbackIdeas(profile: any): { title: string; summary: string; ideas: Idea[] } {
  const churchName = profile?.church_name || "Your church";
  const city = profile?.city || "your community";
  return {
    title: `Revenue plan for ${churchName}`,
    summary: `Based on the assets, people, and community needs you described, here are four mission-aligned revenue streams that can be launched within 30–90 days in ${city}. Each respects sabbath rhythms and the spiritual core of your work.`,
    ideas: [
      {
        name: "Weekday coworking lounge",
        description:
          "Open your fellowship hall to remote workers Monday–Friday. Membership tiers cover Wi-Fi, coffee, quiet rooms and a Friday community lunch hosted by volunteers.",
        startup_cost_usd: 4200,
        monthly_revenue_usd: 3800,
        mission_alignment:
          "Creates daily contact with non-members in a hospitable, non-religious setting that naturally leads to relationship and pastoral conversation.",
        launch_steps: [
          "Inventory tables, outlets and Wi-Fi capacity",
          "Set membership tiers ($59 day-pass, $189 monthly)",
          "Recruit 3 weekday hosts from the volunteer team",
          "Soft-launch with 10 invited founding members",
        ],
        risks: ["Wi-Fi capacity", "Volunteer burnout if undermanned"],
      },
      {
        name: "After-school enrichment program",
        description:
          "Use classrooms 3–6pm Mon–Thu for K–6 homework help, music, and STEM clubs led by retired teachers and paid coaches.",
        startup_cost_usd: 6800,
        monthly_revenue_usd: 7400,
        mission_alignment:
          "Directly serves working parents and underserved kids — a frequently-cited community need in most neighborhoods.",
        launch_steps: [
          "Run background checks for staff and volunteers",
          "Set tuition ($210/mo) with 20% scholarship slots",
          "Publish weekly menu and pickup procedure",
          "Open registration via parent night",
        ],
        risks: ["Liability insurance", "Staff turnover"],
      },
      {
        name: "Commercial kitchen rental",
        description:
          "Lease your kitchen by the block to caterers, food entrepreneurs and microbakeries. Add a shared cold-storage shelf.",
        startup_cost_usd: 2400,
        monthly_revenue_usd: 2200,
        mission_alignment:
          "Generates dignified income for entrepreneurs from your congregation and neighborhood without spiritual gatekeeping.",
        launch_steps: [
          "Confirm health code compliance for rental use",
          "Set block pricing ($35/hr or $250/day)",
          "Create simple online booking form",
          "Recruit 3 anchor tenants from members",
        ],
        risks: ["Health code", "Cleaning standards"],
      },
      {
        name: "Community event venue",
        description:
          "Rent the sanctuary or fellowship hall on Saturdays for weddings, memorials and community gatherings with an approved-vendor list.",
        startup_cost_usd: 1500,
        monthly_revenue_usd: 3100,
        mission_alignment:
          "Marks the building as a community asset, not just a Sunday space, while generating predictable Saturday revenue.",
        launch_steps: [
          "Write a one-page usage agreement aligned with mission",
          "Set rental tiers ($600 fellowship, $1,400 sanctuary)",
          "Build a vendor approval list",
          "List the venue on 2 local marketplaces",
        ],
        risks: ["Sabbath / Sunday-prep overlap", "Damage deposit policy"],
      },
    ],
  };
}

async function aiGenerate(profile: any): Promise<{ title: string; summary: string; ideas: Idea[] }> {
  const userPrompt = `You are an expert nonprofit-revenue strategist for churches.
Generate a tailored Church Revenue Plan based on this profile:

Church Name: ${profile.church_name || "(unspecified)"}
Denomination: ${profile.denomination || "(unspecified)"}
Location: ${profile.city || ""}${profile.state_region ? ", " + profile.state_region : ""}
Active members: ${profile.member_count || 0}
Staff: ${profile.staff_count || 0}
Weekly budget USD: ${profile.weekly_budget || 0}
Mission statement: ${profile.mission_statement || "(none)"}
Physical assets: ${profile.physical_assets || "(none)"}
Human assets / volunteer skills: ${profile.human_assets || "(none)"}
Community needs: ${profile.community_needs || "(none)"}
Mission-boundaries / constraints: ${profile.constraints || "(none)"}

Return STRICT JSON ONLY (no markdown fences) with this shape:
{
  "title": "Revenue Plan for <church name>",
  "summary": "2-3 sentence executive summary tailored to this church",
  "ideas": [
    {
      "name": "short idea name",
      "description": "1-2 paragraph description",
      "startup_cost_usd": number,
      "monthly_revenue_usd": number,
      "mission_alignment": "1-2 sentences explaining mission fit",
      "launch_steps": ["step 1", "step 2", "step 3", "step 4"],
      "risks": ["risk 1", "risk 2"]
    }
  ]
}

Return between 3 and 5 ideas. Avoid generic answers; reference the assets and needs above.
Respect the constraints field as hard rules.`;

  try {
    const res: any = await totalumSdk.openai.createChatCompletion({
      messages: [
        {
          role: "system",
          content:
            "You are a senior nonprofit revenue strategist. Always return strict JSON only, no commentary, no markdown.",
        },
        { role: "user", content: userPrompt },
      ],
      model: "gpt-4.1-mini",
      max_tokens: 2200,
      temperature: 0.7,
    });

    const text: string = res?.data?.choices?.[0]?.message?.content || "";

    if (!text) {
      console.warn("[plans/generate] OpenAI returned no text — using fallback");
      return fallbackIdeas(profile);
    }

    const trimmed = text
      .trim()
      .replace(/^```json/i, "")
      .replace(/^```/, "")
      .replace(/```$/, "")
      .trim();

    let parsed: any = null;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      const match = trimmed.match(/\{[\s\S]*\}/);
      if (match) {
        try {
          parsed = JSON.parse(match[0]);
        } catch (err) {
          console.error("[plans/generate] could not parse AI JSON", err);
        }
      }
    }

    if (!parsed?.ideas || !Array.isArray(parsed.ideas) || parsed.ideas.length === 0) {
      console.warn("[plans/generate] AI response missing ideas — using fallback");
      return fallbackIdeas(profile);
    }
    return parsed;
  } catch (err) {
    console.error("[plans/generate] AI call failed, using fallback:", err);
    return fallbackIdeas(profile);
  }
}

export async function POST() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    console.log("[plans/generate] user:", session.user.id);

    const profileRes = await totalumSdk.crud.query("church_profile", {
      _filter: { user: session.user.id },
      _sort: { createdAt: "desc" },
      _limit: 1,
    });
    const profile = (profileRes.data as any[])?.[0];

    if (!profile) {
      return NextResponse.json(
        { ok: false, error: "Please complete the questionnaire before generating a plan." },
        { status: 400 }
      );
    }

    const generated = await aiGenerate(profile);

    const created = await totalumSdk.crud.createRecord("business_plan", {
      title: generated.title || `Revenue Plan for ${profile.church_name || "your church"}`,
      summary: generated.summary || "",
      ideas: JSON.stringify(generated.ideas || []),
      status: "generated",
      church: profile._id,
      user: session.user.id,
    });

    const record = created.data;
    console.log("[plans/generate] created plan:", record?._id);

    return NextResponse.json({ ok: true, data: record });
  } catch (e: any) {
    console.error("[plans/generate] error:", e);
    return NextResponse.json({ ok: false, error: e?.message || "Server error" }, { status: 500 });
  }
}
