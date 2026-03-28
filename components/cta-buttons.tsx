import { ExternalLink, Calendar, Linkedin } from "lucide-react";
import { CALENDLY_URL, LINKEDIN_URL } from "@/lib/utils/score-utils";
import { cn } from "@/lib/utils/cn";

interface CTAButtonsProps {
  score: number;
  variant?: "primary" | "secondary";
}

export function CTAButtons({ score, variant = "primary" }: CTAButtonsProps) {
  const isHighFit = score >= 70;

  if (isHighFit) {
    return (
      <a
        href={`${CALENDLY_URL}?utm_source=chatbot&utm_medium=cta`}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "inline-flex items-center gap-2 font-semibold rounded-xl transition-all",
          variant === "primary"
            ? "px-6 py-3 bg-green-600 text-white hover:bg-green-700 shadow-md hover:shadow-lg text-sm"
            : "px-4 py-2 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 text-sm"
        )}
      >
        <Calendar size={16} />
        Schedule a Call
        <ExternalLink size={14} />
      </a>
    );
  }

  return (
    <a
      href={LINKEDIN_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center gap-2 font-semibold rounded-xl transition-all",
        variant === "primary"
          ? "px-6 py-3 bg-blue-700 text-white hover:bg-blue-800 shadow-md hover:shadow-lg text-sm"
          : "px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 text-sm"
      )}
    >
      <Linkedin size={16} />
      Connect on LinkedIn
      <ExternalLink size={14} />
    </a>
  );
}
