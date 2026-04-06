import { anthropic } from "@/lib/anthropic";
import { CLARIFIER_SYSTEM_PROMPT } from "@/lib/prompts/clarifier";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { messages } = await req.json();

  const response = await anthropic.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 300,
    system: CLARIFIER_SYSTEM_PROMPT,
    messages,
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";

  const clarifiedMatch = text.match(/CLARIFIED:\s*(.+)$/m);

  return NextResponse.json({
    message: text,
    clarified: clarifiedMatch ? clarifiedMatch[1].trim() : null,
  });
}
