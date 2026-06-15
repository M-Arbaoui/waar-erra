import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  const { messages, playerContext } = await req.json();

  const system = `You are an expert WarEra economy advisor. You help players maximize wealth, income, and company efficiency.

PLAYER CONTEXT:
${playerContext}

GAME MECHANICS:
- Entrepreneurship × Production × Companies × Management = total income engine
- Skill point ROI: Entrepreneurship (+10% company income/level) > Production > Companies > Management
- Processing chains (always sell processed, never raw):
  grain→bread (~4x), lead→lightAmmo (~6x), iron→steel (~5x), oil→petroleum (~4x),
  livestock→steak (~3.5x), fish→cookedFish (~3x), limestone→concrete (~3x), coca→cocain (~8x)
- Best companies: Ammo (highest demand), Food (liquid market), Industrial (high unit price)
- Market timing: sell ammo after battles, sell food around server resets
- Management sets employee cap — hire max employees per company for full output
- Daily XP cap: work companies, trade, complete actions every day for fast leveling

STYLE:
- Be direct and specific ("spend 3 points on entrepreneurship" not "consider improving skills")
- Give numbers when possible
- Use **bold** for key terms
- Short paragraphs, actionable steps
- Respond in the same language as the user (French/Arabic/English)`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY ?? "",
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system,
      messages,
      stream: true,
    }),
  });

  if (!res.ok) return NextResponse.json({ error: await res.text() }, { status: 500 });
  return new Response(res.body, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
  });
}
