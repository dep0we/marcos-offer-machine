"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ScoreRadar } from "./score-radar";

interface Recommendation {
  offerId: string;
  offerName: string;
  offerType: string;
  discountValue: string;
  predictedLift: number;
  confidence: number;
  scores: {
    historical: number;
    storeFit: number;
    seasonality: number;
    need: number;
    freshness: number;
    margin: number;
    total: number;
  };
  reasoning: string;
}

interface RecommendationCardProps {
  recommendation: Recommendation;
  rank: number;
}

function getScoreColor(score: number): string {
  if (score > 70) return "text-green-600";
  if (score > 50) return "text-yellow-600";
  return "text-red-600";
}

function getScoreBg(score: number): string {
  if (score > 70) return "bg-green-100";
  if (score > 50) return "bg-yellow-100";
  return "bg-red-100";
}

export function RecommendationCard({
  recommendation,
  rank,
}: RecommendationCardProps) {
  const {
    offerName,
    offerType,
    discountValue,
    predictedLift,
    confidence,
    scores,
    reasoning,
  } = recommendation;

  return (
    <Card className="relative">
      {/* Rank badge */}
      <div className="absolute -top-3 -left-3 z-10">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D42B2B] text-sm font-bold text-white shadow-md">
          #{rank}
        </span>
      </div>

      <CardHeader>
        <div className="flex items-center gap-3">
          <CardTitle className="text-lg">{offerName}</CardTitle>
          <Badge variant="secondary">{offerType}</Badge>
          <span className="text-sm font-medium text-muted-foreground">
            {discountValue}
          </span>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Left: Radar chart */}
          <div className="flex items-center justify-center">
            <ScoreRadar scores={scores} />
          </div>

          {/* Right: Stats and reasoning */}
          <div className="flex flex-col gap-4">
            {/* Total Score */}
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-medium text-muted-foreground">
                Total Score:
              </span>
              <span
                className={`text-2xl font-bold ${getScoreColor(scores.total)}`}
              >
                {scores.total}
              </span>
              <span className="text-sm text-muted-foreground">/ 100</span>
            </div>

            {/* Predicted Lift */}
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-medium text-muted-foreground">
                Predicted Lift:
              </span>
              <span className="text-lg font-semibold text-green-600">
                +{predictedLift}%
              </span>
            </div>

            {/* Confidence */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-medium text-muted-foreground">
                  Confidence:
                </span>
                <span className="text-sm font-semibold">{confidence}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className={`h-full rounded-full transition-all ${getScoreBg(confidence).replace("100", "500")} ${
                    confidence > 70
                      ? "bg-green-500"
                      : confidence > 50
                        ? "bg-yellow-500"
                        : "bg-red-500"
                  }`}
                  style={{ width: `${confidence}%` }}
                />
              </div>
            </div>

            {/* Reasoning */}
            <p className="text-sm italic text-muted-foreground">{reasoning}</p>
          </div>
        </div>

        {/* Bottom: Schedule button */}
        <div className="mt-6 flex justify-end border-t pt-4">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span tabIndex={0}>
                  <Button disabled variant="outline">
                    Schedule This Offer
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent>
                <p>Coming soon</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </CardContent>
    </Card>
  );
}
