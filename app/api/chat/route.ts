import { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { openai } from "@ai-sdk/openai";
import { streamText } from "ai";
import { buildChatSystemPrompt } from "@/lib/prompts/system-prompt";

function validatePasscode(req: NextRequest): boolean {
  const expected = process.env.SITE_PASSCODE;
  if (!expected) return true;
  return req.headers.get("x-site-passcode") === expected;
}

export async function POST(req: NextRequest) {
  try {
    if (!validatePasscode(req)) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    const { messages, jobDescription, analysisNarrative } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "Messages are required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const systemPrompt = buildChatSystemPrompt(
      jobDescription || "",
      analysisNarrative || ""
    );

    const modelId = process.env.OPENAI_MODEL || "gpt-4.1-mini";
    const result = streamText({
      model: openai(modelId),
      system: systemPrompt,
      messages,
      maxTokens: 1024,
      temperature: 0.4,
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error("Chat error:", error);
    return new Response(JSON.stringify({ error: "Failed to process chat message" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
