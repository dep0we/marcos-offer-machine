"use client";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface ScoreBreakdown {
  historical: number;
  storeFit: number;
  seasonality: number;
  need: number;
  freshness: number;
  margin: number;
  total: number;
}

interface ScoreRadarProps {
  scores: ScoreBreakdown;
}

interface RadarDataPoint {
  factor: string;
  score: number;
}

export function ScoreRadar({ scores }: ScoreRadarProps) {
  const data: RadarDataPoint[] = [
    { factor: "Historical", score: scores.historical },
    { factor: "Store Fit", score: scores.storeFit },
    { factor: "Seasonality", score: scores.seasonality },
    { factor: "Need", score: scores.need },
    { factor: "Freshness", score: scores.freshness },
    { factor: "Margin", score: scores.margin },
  ];

  return (
    <ResponsiveContainer width={250} height={200}>
      <RadarChart data={data} cx="50%" cy="50%" outerRadius="70%">
        <PolarGrid />
        <PolarAngleAxis
          dataKey="factor"
          tick={{ fontSize: 11, fill: "#6b7280" }}
        />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar
          name="Score"
          dataKey="score"
          stroke="#D42B2B"
          fill="#D42B2B"
          fillOpacity={0.3}
        />
        <Tooltip
          formatter={(value: any) => [`${value}`, "Score"]}
          contentStyle={{
            backgroundColor: "white",
            border: "1px solid #e5e7eb",
            borderRadius: "6px",
            fontSize: "12px",
          }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
