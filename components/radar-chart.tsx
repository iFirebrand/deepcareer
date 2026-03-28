"use client";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Dimension } from "@/lib/schemas/fit-analysis";

interface FitRadarChartProps {
  dimensions: Dimension[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-sm">
        <p className="font-medium text-gray-900">{label}</p>
        <p className="text-blue-600 font-semibold">{payload[0].value}/100</p>
      </div>
    );
  }
  return null;
}

export function FitRadarChart({ dimensions }: FitRadarChartProps) {
  const data = dimensions.map((d) => ({
    subject: d.name.length > 20 ? d.name.substring(0, 20) + "…" : d.name,
    fullName: d.name,
    score: d.score,
  }));

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={280}>
        <RadarChart data={data} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
          <PolarGrid gridType="polygon" stroke="#E5E7EB" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fontSize: 11, fill: "#6B7280" }}
            tickLine={false}
          />
          <Radar
            name="Fit Score"
            dataKey="score"
            stroke="#2563EB"
            fill="#2563EB"
            fillOpacity={0.25}
            strokeWidth={2}
          />
          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
