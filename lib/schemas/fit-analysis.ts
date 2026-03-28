import { z } from "zod";

export const DimensionSchema = z.object({
  name: z.string(),
  score: z.number().min(0).max(100),
  justification: z.string(),
  matchedRequirements: z.array(z.string()),
});

export const ProofPointSchema = z.object({
  title: z.string(),
  description: z.string(),
  relevance: z.string(),
  sourceFile: z.string(),
});

export const FitAnalysisSchema = z.object({
  overallScore: z.number().min(0).max(100),
  scoreLabel: z.enum(["Excellent Fit", "Great Fit", "Good Fit", "Not a Strong Fit"]),
  dimensions: z.array(DimensionSchema).min(4).max(8),
  proofPoints: z.array(ProofPointSchema).min(3).max(4),
  suggestedQuestions: z.array(z.string()).min(4).max(6),
  narrative: z.string(),
  extractedRequirements: z.array(z.string()),
});

export type Dimension = z.infer<typeof DimensionSchema>;
export type ProofPoint = z.infer<typeof ProofPointSchema>;
export type FitAnalysis = z.infer<typeof FitAnalysisSchema>;

export function getScoreLabel(score: number): FitAnalysis["scoreLabel"] {
  if (score >= 85) return "Excellent Fit";
  if (score >= 70) return "Great Fit";
  if (score >= 50) return "Good Fit";
  return "Not a Strong Fit";
}

export function getScoreColor(score: number): string {
  if (score >= 85) return "text-green-600";
  if (score >= 70) return "text-blue-600";
  if (score >= 50) return "text-amber-600";
  return "text-gray-500";
}

export function getScoreBgColor(score: number): string {
  if (score >= 85) return "bg-green-600";
  if (score >= 70) return "bg-blue-600";
  if (score >= 50) return "bg-amber-600";
  return "bg-gray-500";
}

export function getScoreBadgeColor(score: number): string {
  if (score >= 85) return "bg-green-100 text-green-800 border-green-200";
  if (score >= 70) return "bg-blue-100 text-blue-800 border-blue-200";
  if (score >= 50) return "bg-amber-100 text-amber-800 border-amber-200";
  return "bg-gray-100 text-gray-700 border-gray-200";
}
