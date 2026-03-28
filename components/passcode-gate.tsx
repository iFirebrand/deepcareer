"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { Lock, ExternalLink, Loader2 } from "lucide-react";

// ── Static blurred preview ────────────────────────────────────────────────────

function RadarPreview() {
  // 7-axis radar approximation, center (140, 110), max radius 80
  // Scores: 95, 92, 55, 88, 85, 78, 82 → polygon points computed from axis endpoints
  const axisEndpoints = [
    [140, 30],  // top
    [202, 60],  // top-right
    [218, 128], // right
    [175, 182], // bottom-right
    [105, 182], // bottom-left
    [62, 128],  // left
    [78, 60],   // top-left
  ];
  const scores = [0.95, 0.92, 0.55, 0.88, 0.85, 0.78, 0.82];
  const cx = 140, cy = 110;

  const polyPoints = axisEndpoints
    .map(([x, y], i) => {
      const s = scores[i];
      return `${cx + s * (x - cx)},${cy + s * (y - cy)}`;
    })
    .join(" ");

  const gridCircles = [20, 40, 60, 80];

  return (
    <div className="flex justify-center py-2">
      <svg width="280" height="220" viewBox="0 0 280 220">
        {/* Grid circles */}
        {gridCircles.map((r) => (
          <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke="#e5e7eb" strokeWidth="1" />
        ))}
        {/* Axis lines */}
        {axisEndpoints.map(([x, y], i) => (
          <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#e5e7eb" strokeWidth="1" />
        ))}
        {/* Filled polygon */}
        <polygon
          points={polyPoints}
          fill="#3b82f6"
          fillOpacity="0.18"
          stroke="#3b82f6"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Polygon dots */}
        {axisEndpoints.map(([x, y], i) => {
          const s = scores[i];
          const px = cx + s * (x - cx);
          const py = cy + s * (y - cy);
          return <circle key={i} cx={px} cy={py} r="3" fill="#3b82f6" />;
        })}
      </svg>
    </div>
  );
}

function ScoreRowPreview({
  label,
  score,
}: {
  label: string;
  score: number;
}) {
  return (
    <div className="flex justify-between items-start py-2 border-b border-gray-100 last:border-0">
      <div className="flex-1 pr-4">
        <p className="font-semibold text-gray-900 text-sm">{label}</p>
        <div className="mt-1 h-1.5 bg-gray-100 rounded-full w-full">
          <div
            className="h-1.5 bg-blue-500 rounded-full"
            style={{ width: `${score}%` }}
          />
        </div>
      </div>
      <span className="text-gray-700 font-bold text-sm shrink-0">{score}</span>
    </div>
  );
}

// ── Passcode Gate ─────────────────────────────────────────────────────────────

interface PasscodeGateProps {
  onUnlock: (code: string) => void;
}

export function PasscodeGate({ onUnlock }: PasscodeGateProps) {
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  const handleDigitChange = async (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    setError("");

    if (digit && index < 3) {
      inputRefs[index + 1].current?.focus();
    }

    // Auto-submit when 4th digit entered
    if (digit && index === 3) {
      const code = [...next].join("");
      if (code.length === 4) {
        await submitCode(code);
      }
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!digits[index] && index > 0) {
        const next = [...digits];
        next[index - 1] = "";
        setDigits(next);
        inputRefs[index - 1].current?.focus();
      }
    } else if (e.key === "Enter") {
      const code = digits.join("");
      if (code.length === 4) submitCode(code);
    }
  };

  const submitCode = async (code: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/validate-passcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: code }),
      });
      if (res.ok) {
        onUnlock(code);
      } else {
        setError("Incorrect code. Check the candidate's LinkedIn About section.");
        setDigits(["", "", "", ""]);
        inputRefs[0].current?.focus();
        triggerShake();
      }
    } catch {
      setError("Connection error. Please try again.");
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative rounded-2xl overflow-hidden border border-gray-100 shadow-sm bg-white">
      {/* Blurred preview */}
      <div className="blur-sm pointer-events-none select-none p-6 opacity-60">
        <RadarPreview />
        <div className="mt-2 space-y-0">
          <ScoreRowPreview label="Forward-Deployed / Customer-Facing Technical Delivery" score={95} />
          <ScoreRowPreview label="Program Leadership in Regulated Environments" score={92} />
          <ScoreRowPreview label="Applied AI / Agentic Solutions Delivery" score={55} />
          <ScoreRowPreview label="Solution Architecture & Technical Direction" score={88} />
          <ScoreRowPreview label="Product Scoping, SOW, and Execution Operations" score={85} />
        </div>
      </div>

      {/* Lock overlay */}
      <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-[2px]">
        <div
          className={`bg-white border border-gray-200 rounded-2xl shadow-lg p-8 w-full max-w-sm mx-4 text-center space-y-5 transition-transform ${
            shake ? "animate-[shake_0.6s_ease-in-out]" : ""
          }`}
        >
          {/* Icon */}
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-50 rounded-xl">
            {loading ? (
              <Loader2 size={22} className="text-blue-600 animate-spin" />
            ) : (
              <Lock size={22} className="text-blue-600" />
            )}
          </div>

          {/* Heading */}
          <div>
            <h2 className="text-xl font-bold text-gray-900">Find out in seconds</h2>
            <p className="text-sm text-gray-500 mt-1">
              Enter the 4-digit code to continue
            </p>
          </div>

          {/* Digit inputs */}
          <div className="flex justify-center gap-3">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={inputRefs[i]}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={d}
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onFocus={(e) => e.target.select()}
                disabled={loading}
                className={`w-14 h-16 text-center text-2xl font-bold border-2 rounded-xl outline-none transition-all
                  ${error ? "border-red-400 bg-red-50 text-red-700" : "border-gray-200 text-gray-900"}
                  focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                  disabled:opacity-50`}
              />
            ))}
          </div>

          {/* Error */}
          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          {/* LinkedIn hint */}
          <p className="text-xs text-gray-400 leading-relaxed">
            Find the code in the candidate&apos;s{" "}
            <a
              href="https://www.linkedin.com/in/your-profile/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline inline-flex items-center gap-0.5"
            >
              LinkedIn About section
              <ExternalLink size={10} className="inline" />
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
