import { z } from "zod";
import { createMcpHandler } from "mcp-handler";
import { openai } from "@ai-sdk/openai";
import { generateText } from "ai";
import {
  buildSystemPrompt,
  buildChatSystemPrompt,
} from "@/lib/prompts/system-prompt";
import { buildAnalysisPrompt } from "@/lib/prompts/analysis-prompt";
import { FitAnalysisSchema, getScoreLabel } from "@/lib/schemas/fit-analysis";

export const maxDuration = 60;

const handler = createMcpHandler(
  (server) => {
    // ── Tool 1: assess_fit ──────────────────────────────────────────────
    server.tool(
      "assess_fit",
      "Analyze how well the candidate fits a specific job description. This is the PRIMARY tool — start here. Provide the full text of a job description and receive a structured fit analysis with an overall score (0-100), dimension scores across 4-8 areas extracted from the JD, proof points from the candidate's career, a narrative assessment, and suggested follow-up questions. All analysis is grounded in a verified knowledge base covering real project work, not generated or inferred.",
      {
        job_description: z
          .string()
          .min(
            100,
            "Job description must be at least 100 characters. Paste the full JD."
          )
          .describe(
            "The complete job description text to evaluate fit against"
          ),
      },
      async ({ job_description }) => {
        try {
          const systemPrompt = buildSystemPrompt(job_description);
          const userPrompt = buildAnalysisPrompt(job_description);

          const modelId = process.env.OPENAI_MODEL || "gpt-4.1-mini";
          const { text } = await generateText({
            model: openai(modelId),
            system: systemPrompt,
            prompt: userPrompt,
            maxTokens: 4096,
            temperature: 0.2,
          });

          // Extract JSON from response
          let jsonText = text.trim();
          jsonText = jsonText
            .replace(/^```(?:json)?\s*/i, "")
            .replace(/\s*```$/i, "");
          const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
          if (!jsonMatch) {
            console.error(
              "MCP assess_fit: No JSON in LLM response:",
              text.slice(0, 500)
            );
            return {
              content: [
                {
                  type: "text" as const,
                  text: "Analysis failed: the model did not return valid structured output. Please try again.",
                },
              ],
            };
          }
          jsonText = jsonMatch[0];

          const raw = JSON.parse(jsonText);
          raw.scoreLabel = getScoreLabel(raw.overallScore);
          const analysis = FitAnalysisSchema.parse(raw);

          return {
            content: [
              {
                type: "text" as const,
                text: JSON.stringify(analysis, null, 2),
              },
            ],
          };
        } catch (err) {
          const message =
            err instanceof Error ? err.message : "Unknown error";
          console.error("MCP assess_fit error:", message);
          return {
            content: [
              {
                type: "text" as const,
                text: `Analysis failed: ${message}`,
              },
            ],
          };
        }
      }
    );

    // ── Tool 2: ask_about_candidate ─────────────────────────────────────
    server.tool(
      "ask_about_candidate",
      "Ask a follow-up question about the candidate in the context of a specific job description. Requires both the job description (for context) and your question. Use this AFTER calling assess_fit to dig deeper into specific areas such as leadership style, technical depth, project details, domain experience, or team management. All answers are grounded in the candidate's verified knowledge base and will not speculate beyond documented evidence.",
      {
        job_description: z
          .string()
          .min(100)
          .describe(
            "The job description for context — use the same one from assess_fit"
          ),
        question: z
          .string()
          .min(10)
          .describe(
            "Your question about the candidate's fit, experience, or background for this role"
          ),
      },
      async ({ job_description, question }) => {
        try {
          const systemPrompt = buildChatSystemPrompt(job_description, "");
          const modelId = process.env.OPENAI_MODEL || "gpt-4.1-mini";

          const { text } = await generateText({
            model: openai(modelId),
            system: systemPrompt,
            prompt: question,
            maxTokens: 1024,
            temperature: 0.4,
          });

          // Strip the SUGGESTED_QUESTIONS suffix the chat prompt appends
          let responseText = text;
          const sqIdx = responseText.indexOf("SUGGESTED_QUESTIONS:");
          if (sqIdx !== -1) {
            responseText = responseText.substring(0, sqIdx).trim();
          }

          return {
            content: [{ type: "text" as const, text: responseText }],
          };
        } catch (err) {
          const message =
            err instanceof Error ? err.message : "Unknown error";
          console.error("MCP ask_about_candidate error:", message);
          return {
            content: [
              {
                type: "text" as const,
                text: `Failed to answer question: ${message}`,
              },
            ],
          };
        }
      }
    );

    // ── Tool 3: get_candidate_overview ───────────────────────────────────
    server.tool(
      "get_candidate_overview",
      "Get a brief overview of the candidate — enough to decide whether to run a full job description analysis. Returns experience level, current status, target roles, and location. Does NOT require a job description. For a detailed, JD-specific fit analysis, call assess_fit with the full job description text.",
      {},
      async () => {
        const overview = {
          name: "Alex Rivera",
          experience:
            "15+ years in software engineering and technology leadership",
          education: [
            "MS Computer Science, Georgia Institute of Technology",
            "BS Software Engineering, University of Maryland",
          ],
          location: "San Francisco Bay Area",
          workArrangement:
            "Open to remote, hybrid, or in-person in the Bay Area",
          currentStatus: "Actively exploring senior leadership opportunities",
          targetRoles: [
            "VP of Engineering",
            "Head of Platform Engineering",
            "Sr. Director Engineering & Product",
            "Head of Solutions Architecture",
            "CTO (seed/Series A)",
          ],
          industryFocus:
            "AI infrastructure and deployment, developer tools, enterprise platforms, data infrastructure.",
          careerHighlights: [
            "7 years at Meridian Consulting — senior technical lead on enterprise data platform migrations",
            "5 years at NovaTech Labs — VP Engineering, co-created CloudBridge platform ($5M ARR)",
            "3 years at Catalyst AI — VP Engineering, built AI governance platform for Fortune 500",
            "Built this AI recruiter tool using Next.js, Vercel AI SDK, and OpenAI",
          ],
          knowledgeBase:
            "This MCP server is backed by a detailed knowledge base covering documented project work, skills, leadership philosophy, and career history. All responses are grounded in verified evidence.",
          howToUse:
            "Call assess_fit with a full job description to get a scored, evidence-grounded fit analysis. Then use ask_about_candidate for follow-up questions.",
        };

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(overview, null, 2),
            },
          ],
        };
      }
    );
  },
  {
    serverInfo: {
      name: "deepcareer",
      version: "1.0.0",
    },
  },
  { basePath: "/api/mcp" }
);

export { handler as GET, handler as POST, handler as DELETE };
