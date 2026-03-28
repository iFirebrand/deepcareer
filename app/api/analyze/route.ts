import { NextRequest, NextResponse } from "next/server";
import { openai } from "@ai-sdk/openai";
import { generateText } from "ai";
import { buildSystemPrompt } from "@/lib/prompts/system-prompt";
import { buildAnalysisPrompt } from "@/lib/prompts/analysis-prompt";
import { FitAnalysisSchema, getScoreLabel } from "@/lib/schemas/fit-analysis";

function validatePasscode(req: NextRequest): boolean {
  const expected = process.env.SITE_PASSCODE;
  if (!expected) return true; // not configured → open access
  return req.headers.get("x-site-passcode") === expected;
}

async function checkModeration(text: string): Promise<boolean> {
  const res = await fetch("https://api.openai.com/v1/moderations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({ input: text }),
  });
  if (!res.ok) return false; // if moderation API fails, allow through
  const data = await res.json();
  return data.results?.[0]?.flagged === true;
}

function isLikelyJobDescription(text: string): boolean {
  const lower = text.toLowerCase();
  const keywords = [
    "responsibilities",
    "requirements",
    "qualifications",
    "experience",
    "skills",
    "role",
    "position",
    "job",
    "candidate",
    "apply",
    "team",
    "salary",
    "benefits",
    "remote",
    "hybrid",
    "onsite",
    "years of experience",
  ];
  const matches = keywords.filter((kw) => lower.includes(kw));
  return matches.length >= 3;
}

export async function POST(req: NextRequest) {
  try {
    const { jobDescription } = await req.json();

    if (!validatePasscode(req)) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    if (!jobDescription || typeof jobDescription !== "string") {
      return NextResponse.json(
        { error: "Job description is required" },
        { status: 400 }
      );
    }

    if (jobDescription.trim().length < 100) {
      return NextResponse.json(
        { error: "The job description seems too short. Please paste the full JD." },
        { status: 400 }
      );
    }

    if (!isLikelyJobDescription(jobDescription)) {
      return NextResponse.json(
        { error: "This doesn't look like a job description. Please paste a real JD." },
        { status: 400 }
      );
    }

    const flagged = await checkModeration(jobDescription);
    if (flagged) {
      return NextResponse.json(
        { error: "NSFW_BLOCKED" },
        { status: 451 }
      );
    }

    const systemPrompt = buildSystemPrompt(jobDescription);
    const userPrompt = buildAnalysisPrompt(jobDescription);

    const modelId = process.env.OPENAI_MODEL || "gpt-4.1-mini";
    const { text } = await generateText({
      model: openai(modelId),
      system: systemPrompt,
      prompt: userPrompt,
      maxTokens: 4096,
      temperature: 0.2,
    });

    // Extract JSON from response (handle markdown code fences, extra text)
    let jsonText = text.trim();
    // Strip markdown code fences if present
    jsonText = jsonText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
    const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error("Raw LLM response (no JSON found):", text.slice(0, 500));
      throw new Error("No JSON found in response");
    }
    jsonText = jsonMatch[0];

    const raw = JSON.parse(jsonText);

    // Ensure scoreLabel matches the score
    raw.scoreLabel = getScoreLabel(raw.overallScore);

    const analysis = FitAnalysisSchema.parse(raw);

    return NextResponse.json(analysis);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Analysis error:", message);
    return NextResponse.json(
      { error: `Analysis failed: ${message}` },
      { status: 500 }
    );
  }
}
