import { ProofPoint } from "@/lib/schemas/fit-analysis";
import { Sparkles } from "lucide-react";

interface ProofPointsProps {
  proofPoints: ProofPoint[];
}

export function ProofPoints({ proofPoints }: ProofPointsProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 uppercase tracking-wide">
        <Sparkles size={16} className="text-amber-500" />
        Highlight Reel
      </div>
      <div className="space-y-3">
        {proofPoints.map((point, i) => (
          <div
            key={i}
            className="p-4 bg-white border border-gray-100 rounded-xl hover:border-blue-200 transition-colors"
          >
            <p className="font-semibold text-gray-900 text-sm mb-1">
              {point.title}
            </p>
            <p className="text-gray-600 text-sm leading-relaxed mb-2">
              {point.description}
            </p>
            <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 border border-blue-100 rounded-full">
              <span className="text-xs text-blue-700 font-medium">
                Relevant because: {point.relevance}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
