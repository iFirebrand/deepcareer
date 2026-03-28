"use client";

import { useEffect, useRef, useState } from "react";
import { useChat } from "ai/react";
import { Send, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { SuggestedQuestions } from "@/components/suggested-questions";
import { CTAButtons } from "@/components/cta-buttons";
import { CALENDLY_URL, LINKEDIN_URL } from "@/lib/utils/score-utils";

const SESSION_LIMIT = 20;
const WARNING_AT = 15;

interface ChatInterfaceProps {
  jobDescription: string;
  analysisNarrative: string;
  initialSuggestedQuestions: string[];
  fitScore: number;
}

// Parse suggested questions from assistant message
function parseSuggestedQuestions(content: string): {
  text: string;
  questions: string[];
} {
  const match = content.match(/SUGGESTED_QUESTIONS:\s*(\[[\s\S]*?\])/);
  if (!match) return { text: content, questions: [] };

  try {
    const questions = JSON.parse(match[1]) as string[];
    const text = content.replace(/SUGGESTED_QUESTIONS:\s*\[[\s\S]*?\]/, "").trim();
    return { text, questions };
  } catch {
    return { text: content, questions: [] };
  }
}

export function ChatInterface({
  jobDescription,
  analysisNarrative,
  initialSuggestedQuestions,
  fitScore,
}: ChatInterfaceProps) {
  const [questionCount, setQuestionCount] = useState(0);
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>(
    initialSuggestedQuestions
  );
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const passcode =
    typeof window !== "undefined"
      ? (localStorage.getItem("dc_access_code") ?? "")
      : "";

  const { messages, input, setInput, append, isLoading } = useChat({
    api: "/api/chat",
    headers: { "X-Site-Passcode": passcode },
    body: {
      jobDescription,
      analysisNarrative,
    },
    onFinish: (message) => {
      const { questions } = parseSuggestedQuestions(message.content);
      if (questions.length > 0) {
        setSuggestedQuestions(questions);
      }
    },
  });

  const isAtLimit = questionCount >= SESSION_LIMIT;
  const showWarning = questionCount >= WARNING_AT && questionCount < SESSION_LIMIT;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text?: string) => {
    const content = text || input.trim();
    if (!content || isLoading || isAtLimit) return;

    setInput("");
    setQuestionCount((prev) => prev + 1);
    await append({ role: "user", content });
  };

  const handleQuestionClick = (q: string) => {
    handleSend(q);
  };

  return (
    <div className="space-y-4">
      <div className="text-xs text-gray-400 text-right">
        {isAtLimit
          ? "Session complete"
          : `${SESSION_LIMIT - questionCount} question${SESSION_LIMIT - questionCount === 1 ? "" : "s"} remaining`}
      </div>

      {/* Messages */}
      {messages.length > 0 && (
        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
          {messages.map((m) => {
            const isUser = m.role === "user";
            const { text } = parseSuggestedQuestions(m.content);

            return (
              <div
                key={m.id}
                className={cn(
                  "flex gap-3",
                  isUser ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div
                  className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0",
                    isUser
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600"
                  )}
                >
                  {isUser ? "R" : "CK"}
                </div>
                <div
                  className={cn(
                    "max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap",
                    isUser
                      ? "bg-blue-600 text-white rounded-tr-sm"
                      : "bg-gray-50 border border-gray-100 text-gray-800 rounded-tl-sm"
                  )}
                >
                  {text}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3">
              <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                CK
              </div>
              <div className="px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl rounded-tl-sm">
                <Loader2 size={16} className="animate-spin text-gray-400" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Warning at question 15 */}
      {showWarning && (
        <div className="flex items-start gap-2 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <p>
            It sounds like you&apos;re enjoying this conversation! Just a heads up
            — you have {SESSION_LIMIT - questionCount} more question
            {SESSION_LIMIT - questionCount === 1 ? "" : "s"} in this session.
          </p>
        </div>
      )}

      {/* Session limit reached */}
      {isAtLimit && (
        <div className="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl space-y-3">
          <p className="font-semibold text-gray-900">
            You&apos;ve asked great questions!
          </p>
          <p className="text-sm text-gray-600">
            Ready to continue the conversation directly?
          </p>
          <div className="pt-1">
            <CTAButtons score={fitScore} />
          </div>
          {fitScore < 70 && (
            <p className="text-xs text-gray-500 pt-1">
              This tool is still experimental. If you think
              there&apos;s a match the algorithm might be missing, don&apos;t hesitate to{" "}
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline"
              >
                reach out on LinkedIn
              </a>{" "}
              or{" "}
              <a
                href={CALENDLY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline"
              >
                book a call
              </a>
              .
            </p>
          )}
        </div>
      )}

      {/* Suggested questions */}
      {!isAtLimit && suggestedQuestions.length > 0 && (
        <SuggestedQuestions
          questions={suggestedQuestions}
          onQuestion={handleQuestionClick}
          disabled={isLoading}
        />
      )}

      {/* Input */}
      {!isAtLimit && (
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder="Ask a follow-up question..."
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white disabled:bg-gray-50 disabled:text-gray-400"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className={cn(
              "px-4 py-2.5 rounded-xl transition-all",
              !input.trim() || isLoading
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            )}
          >
            <Send size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
