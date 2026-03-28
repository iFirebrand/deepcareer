"use client";

import { FitAnalysis, getScoreColor, getScoreBgColor, getScoreBadgeColor } from "@/lib/schemas/fit-analysis";
import { FitRadarChart } from "@/components/radar-chart";
import { ProofPoints } from "@/components/proof-points";
import { CTAButtons } from "@/components/cta-buttons";
import { ChatInterface } from "@/components/chat-interface";
import { AlertCircle } from "lucide-react";

interface FitAnalysisProps {
  analysis: FitAnalysis;
  jobDescription: string;
}

export function FitAnalysisView({ analysis, jobDescription }: FitAnalysisProps) {
  const {
    overallScore,
    scoreLabel,
    dimensions,
    proofPoints,
    suggestedQuestions,
    narrative,
  } = analysis;

  return (
    <div className="space-y-6">
      {/* Score Header */}
      <div className="p-6 bg-white border border-gray-100 rounded-2xl shadow-sm space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-baseline gap-3 mb-2">
              <span className={`text-5xl font-bold ${getScoreColor(overallScore)}`}>
                {overallScore}
              </span>
              <span className="text-2xl text-gray-300 font-light">/100</span>
            </div>
            <span
              className={`inline-block px-3 py-1 text-sm font-semibold rounded-full border ${getScoreBadgeColor(overallScore)}`}
            >
              {scoreLabel}
            </span>
          </div>
          <div className="shrink-0">
            <CTAButtons score={overallScore} />
          </div>
        </div>

        {/* Score bar */}
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-1000 ${getScoreBgColor(overallScore)}`}
            style={{ width: `${overallScore}%` }}
          />
        </div>

        <p className="text-sm text-gray-600 leading-relaxed">{narrative}</p>

        {/* Not a strong fit message */}
        {overallScore < 50 && (
          <div className="flex items-start gap-2 p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-600">
            <AlertCircle size={16} className="shrink-0 mt-0.5 text-gray-400" />
            <p>
              This tool is still experimental. This role
              doesn&apos;t appear to be a great fit based on the analysis, but only a
              human conversation can truly confirm this. If you think there&apos;s a match
              the algorithm might be missing, don&apos;t hesitate to reach out.
            </p>
          </div>
        )}
      </div>

      {/* Radar Chart + Dimensions */}
      <div className="p-6 bg-white border border-gray-100 rounded-2xl shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">
          Fit by Dimension
        </h3>
        <FitRadarChart dimensions={dimensions} />
        <div className="mt-4 space-y-2">
          {dimensions.map((d, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-gray-700 truncate">
                    {d.name}
                  </span>
                  <span className={`text-xs font-bold ml-2 ${getScoreColor(d.score)}`}>
                    {d.score}
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full ${getScoreBgColor(d.score)}`}
                    style={{ width: `${d.score}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1 leading-snug">
                  {d.justification}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Proof Points */}
      <div className="p-6 bg-white border border-gray-100 rounded-2xl shadow-sm">
        <ProofPoints proofPoints={proofPoints} />
      </div>

      {/* Chat Interface */}
      <div className="p-6 bg-white border border-gray-100 rounded-2xl shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">
          Ask Follow-Up Questions
        </h3>
        <ChatInterface
          jobDescription={jobDescription}
          analysisNarrative={narrative}
          initialSuggestedQuestions={suggestedQuestions}
          fitScore={overallScore}
        />
      </div>
    </div>
  );
}
