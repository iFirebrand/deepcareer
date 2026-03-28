"use client";

import { MessageCircle } from "lucide-react";

interface SuggestedQuestionsProps {
  questions: string[];
  onQuestion: (q: string) => void;
  disabled?: boolean;
}

export function SuggestedQuestions({
  questions,
  onQuestion,
  disabled = false,
}: SuggestedQuestionsProps) {
  if (!questions.length) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
        <MessageCircle size={13} />
        Suggested Questions
      </div>
      <div className="flex flex-wrap gap-2">
        {questions.map((q, i) => (
          <button
            key={i}
            onClick={() => !disabled && onQuestion(q)}
            disabled={disabled}
            className="px-3 py-1.5 text-xs bg-white border border-gray-200 text-gray-700 rounded-full hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-left"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
