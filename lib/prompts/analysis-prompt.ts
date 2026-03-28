export function buildAnalysisPrompt(jobDescription: string): string {
  return `Analyze how well the candidate fits the following job description. Return a structured JSON analysis.

JOB DESCRIPTION:
${jobDescription}

Perform a thorough analysis and return ONLY valid JSON in this exact structure:
{
  "overallScore": <number 0-100>,
  "scoreLabel": <"Excellent Fit" | "Great Fit" | "Good Fit" | "Not a Strong Fit">,
  "dimensions": [
    {
      "name": "<dimension name>",
      "score": <number 0-100>,
      "justification": "<1-2 sentences explaining the score>",
      "matchedRequirements": ["<requirement 1>", "<requirement 2>"]
    }
  ],
  "proofPoints": [
    {
      "title": "<project or experience title>",
      "description": "<2-3 sentences about the experience>",
      "relevance": "<why this matters for this specific JD>",
      "sourceFile": "<which knowledge base file this comes from>"
    }
  ],
  "suggestedQuestions": [
    "<question 1>",
    "<question 2>",
    "<question 3>",
    "<question 4>",
    "<question 5>"
  ],
  "narrative": "<3-5 sentence overall assessment>",
  "extractedRequirements": ["<requirement 1>", "<requirement 2>", ...]
}

Rules:
- Extract 4-8 scoring dimensions dynamically from the JD requirements (e.g., Technical Skills, Leadership, Domain Expertise, Seniority, etc.)
- Score honestly based ONLY on evidence in the knowledge base files
- Select 3-4 proof points that are most relevant to THIS specific JD
- Generate 4-6 suggested questions tailored to this specific JD
- Score label must match: 85-100=Excellent Fit, 70-84=Great Fit, 50-69=Good Fit, <50=Not a Strong Fit
- Return ONLY the JSON object, no other text

Scoring principles for senior leadership roles:
- When evaluating senior leadership positions (VP, Head of, Director, C-level), weight leadership trajectory, transformation capability, and strategic judgment more heavily than specific technology keyword matches.
- Evaluate company stage fit based on the candidate's target roles at different stages.
- Do not penalize heavily for missing a specific technology when the knowledge base shows equivalent-level experience with similar technologies.`;
}
