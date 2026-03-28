"use client";

import { useState, useEffect } from "react";
import { JDInput } from "@/components/jd-input";
import { FitAnalysisView } from "@/components/fit-analysis";
import { PasscodeGate } from "@/components/passcode-gate";
import { FitAnalysis } from "@/lib/schemas/fit-analysis";
import { Loader2, RefreshCw, HandPlatter, Plug } from "lucide-react";
import Link from "next/link";

const NSFW_KEY = "dc_nsfw_blocked";
const PASSCODE_KEY = "dc_access_code";

type AppState = "locked" | "landing" | "loading" | "results" | "error" | "nsfw";

export default function Home() {
  const [state, setState] = useState<AppState>("locked");
  const [analysis, setAnalysis] = useState<FitAnalysis | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (localStorage.getItem(NSFW_KEY)) {
      setState("nsfw");
      return;
    }
    const code = localStorage.getItem(PASSCODE_KEY);
    setState(code ? "landing" : "locked");
  }, []);

  const handleUnlock = (code: string) => {
    localStorage.setItem(PASSCODE_KEY, code);
    setState("landing");
  };

  const handleAnalyze = async (jd: string) => {
    setJobDescription(jd);
    setState("loading");
    setError(null);

    try {
      const code = localStorage.getItem(PASSCODE_KEY) ?? "";
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Site-Passcode": code,
        },
        body: JSON.stringify({ jobDescription: jd }),
      });

      const data = await res.json();

      if (res.status === 451 || data.error === "NSFW_BLOCKED") {
        localStorage.setItem(NSFW_KEY, "true");
        setState("nsfw");
        return;
      }

      if (!res.ok) {
        setError(data.error || "Failed to analyze the job description.");
        setState("error");
        return;
      }

      setAnalysis(data);
      setState("results");
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
      setState("error");
    }
  };

  const handleReset = () => {
    setState("landing");
    setAnalysis(null);
    setJobDescription("");
    setError(null);
  };

  return (
    <main className="min-h-screen py-8 px-4">
      <div className="max-w-[800px] mx-auto">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <HandPlatter size={22} className="text-white" />
            </div>
            <span className="text-sm font-medium text-gray-500">
              DeepCareer
            </span>
          </div>

          {(state === "landing" || state === "locked") && (
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Is this candidate your next hire?
              </h1>
              <p className="text-gray-500 text-base max-w-lg mx-auto">
                15+ years building enterprise AI, cloud, and data systems. Paste a job description to get an instant AI-powered fit score in seconds. Grounded in detailed project notes, not a resume.
              </p>
            </div>
          )}

          {state === "results" && analysis && (
            <div className="flex items-center justify-between">
              <div className="text-left">
                <h2 className="text-xl font-bold text-gray-900">Fit Analysis</h2>
                <p className="text-sm text-gray-500">
                  Based on the candidate&apos;s full career history
                </p>
              </div>
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-white transition-colors"
              >
                <RefreshCw size={14} />
                New Analysis
              </button>
            </div>
          )}
        </header>

        {/* Locked state */}
        {state === "locked" && <PasscodeGate onUnlock={handleUnlock} />}

        {/* Landing state */}
        {state === "landing" && (
          <>
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
              <JDInput onAnalyze={handleAnalyze} isLoading={false} />
            </div>
            <Link
              href="/usemcp"
              className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-400 hover:text-blue-600 transition-colors"
            >
              <Plug size={14} />
              <span>
                Access this experience from your MCP client (e.g., Claude).{" "}
                <span className="underline">Instructions here.</span>
              </span>
            </Link>
          </>
        )}

        {/* Loading state */}
        {state === "loading" && (
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-12 text-center space-y-4">
            <div className="relative inline-flex">
              <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center">
                <HandPlatter size={28} className="text-blue-600" />
              </div>
              <Loader2
                size={56}
                className="absolute -inset-0 animate-spin text-blue-600 opacity-20"
              />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Analyzing fit...</p>
              <p className="text-sm text-gray-500 mt-1">
                Reviewing the candidate&apos;s career against your requirements
              </p>
            </div>
            <div className="flex justify-center gap-1 pt-2">
              {["Reading JD", "Matching skills", "Scoring fit", "Selecting proof points"].map(
                (step, i) => (
                  <div
                    key={step}
                    className="px-2.5 py-1 text-xs bg-blue-50 text-blue-600 rounded-full animate-pulse"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  >
                    {step}
                  </div>
                )
              )}
            </div>
          </div>
        )}

        {/* Error state */}
        {state === "error" && (
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 space-y-4">
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              {error}
            </div>
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              <RefreshCw size={14} />
              Try again
            </button>
          </div>
        )}

        {/* Results state */}
        {state === "results" && analysis && (
          <FitAnalysisView analysis={analysis} jobDescription={jobDescription} />
        )}

        {/* NSFW Blocked state */}
        {state === "nsfw" && (
          <div className="bg-white border border-red-200 rounded-2xl shadow-sm p-12 text-center space-y-4">
            <div className="text-6xl">😵</div>
            <h2 className="text-2xl font-bold text-red-600">NSFW Filter Triggered</h2>
            <p className="text-gray-600 max-w-sm mx-auto">
              Inappropriate content was detected. Access to this tool has been disabled.
            </p>
          </div>
        )}

        {/* Footer */}
        <footer className="text-center mt-10 text-xs text-gray-400">
          Built with DeepCareer · Powered by AI
        </footer>
      </div>
    </main>
  );
}
