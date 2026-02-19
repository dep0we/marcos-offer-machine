"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { StoreSelector } from "@/components/recommender/store-selector";
import { RecommendationCard } from "@/components/recommender/recommendation-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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

interface StoreContext {
  id: string;
  name: string;
  market: string;
  performance_tier: string;
  avg_daily_revenue?: number;
  expected_daily_revenue?: number;
}

const DEFAULT_WEIGHTS = {
  historical: 30,
  storeFit: 20,
  seasonality: 15,
  need: 15,
  freshness: 10,
  margin: 10,
};

const WEIGHT_LABELS: Record<keyof typeof DEFAULT_WEIGHTS, string> = {
  historical: "Historical Performance",
  storeFit: "Store Fit",
  seasonality: "Seasonality",
  need: "Need Score",
  freshness: "Freshness",
  margin: "Margin Optimization",
};

const tierColors: Record<string, string> = {
  high: "bg-green-500",
  medium: "bg-yellow-500",
  low: "bg-red-500",
};

export default function RecommenderPage() {
  const [selectedStore, setSelectedStore] = useState("");
  const [weights, setWeights] = useState(DEFAULT_WEIGHTS);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [storeContext, setStoreContext] = useState<StoreContext | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  function updateWeight(key: keyof typeof DEFAULT_WEIGHTS, value: number) {
    setWeights((prev) => ({ ...prev, [key]: value }));
  }

  function resetWeights() {
    setWeights(DEFAULT_WEIGHTS);
  }

  function normalizeWeights() {
    const sum = Object.values(weights).reduce((a, b) => a + b, 0);
    if (sum === 0) {
      // Avoid division by zero; return equal weights
      const count = Object.keys(weights).length;
      const equal = 1.0 / count;
      return Object.fromEntries(
        Object.keys(weights).map((key) => [key, equal])
      );
    }
    return Object.fromEntries(
      Object.entries(weights).map(([key, val]) => [key, val / sum])
    );
  }

  async function fetchRecommendations() {
    if (!selectedStore) return;

    setLoading(true);
    setHasSearched(true);

    try {
      // Fetch store context and recommendations in parallel
      const [storeRes, recRes] = await Promise.all([
        fetch(`/api/stores?id=${selectedStore}`),
        fetch("/api/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            storeId: selectedStore,
            weights: normalizeWeights(),
          }),
        }),
      ]);

      if (storeRes.ok) {
        const storeData = await storeRes.json();
        setStoreContext(storeData);
      }

      if (recRes.ok) {
        const recData = await recRes.json();
        setRecommendations(recData);
      } else {
        console.error("Failed to fetch recommendations");
        setRecommendations([]);
      }
    } catch (err) {
      console.error("Error fetching recommendations:", err);
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        title="Offer Recommender"
        description="AI-powered offer recommendations for your stores"
      />

      {/* Top bar: Store selector + action button */}
      <div className="border-b bg-white px-8 py-4">
        <div className="flex items-center gap-4">
          <StoreSelector value={selectedStore} onChange={setSelectedStore} />
          <Button
            onClick={fetchRecommendations}
            disabled={!selectedStore || loading}
          >
            {loading ? "Loading..." : "Get Recommendations"}
          </Button>
        </div>
      </div>

      {/* Main content: sidebar + results */}
      <div className="flex flex-1">
        {/* Left sidebar: Weight adjustment */}
        <aside className="w-80 shrink-0 border-r bg-gray-50/50 p-6">
          <Card>
            <CardHeader>
              <CardTitle>Scoring Weights</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              {(
                Object.entries(WEIGHT_LABELS) as [
                  keyof typeof DEFAULT_WEIGHTS,
                  string,
                ][]
              ).map(([key, label]) => (
                <div key={key} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">{label}</Label>
                    <span className="text-sm font-medium text-muted-foreground">
                      {weights[key]}
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={50}
                    step={1}
                    value={[weights[key]]}
                    onValueChange={(val) => updateWeight(key, val[0])}
                  />
                </div>
              ))}

              <Button
                variant="outline"
                size="sm"
                onClick={resetWeights}
                className="mt-2"
              >
                Reset to Defaults
              </Button>
            </CardContent>
          </Card>
        </aside>

        {/* Main area: Results */}
        <main className="flex-1 p-8">
          {!hasSearched && (
            <div className="flex h-64 items-center justify-center">
              <p className="text-lg text-muted-foreground">
                Select a store and click &quot;Get Recommendations&quot; to
                start
              </p>
            </div>
          )}

          {loading && (
            <div className="flex h-64 items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-[#D42B2B]" />
                <p className="text-sm text-muted-foreground">
                  Generating recommendations...
                </p>
              </div>
            </div>
          )}

          {hasSearched && !loading && (
            <div className="flex flex-col gap-6">
              {/* Store context banner */}
              {storeContext && (
                <Card className="border-l-4 border-l-[#D42B2B]">
                  <CardContent className="flex items-center gap-6 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-muted-foreground">
                        Store:
                      </span>
                      <span className="font-semibold">
                        {storeContext.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-muted-foreground">
                        Market:
                      </span>
                      <span>{storeContext.market}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-muted-foreground">
                        Tier:
                      </span>
                      <Badge
                        variant="outline"
                        className="flex items-center gap-1.5"
                      >
                        <span
                          className={`inline-block h-2 w-2 rounded-full ${
                            tierColors[storeContext.performance_tier] ??
                            "bg-gray-400"
                          }`}
                        />
                        {storeContext.performance_tier}
                      </Badge>
                    </div>
                    {storeContext.avg_daily_revenue !== undefined &&
                      storeContext.expected_daily_revenue !== undefined && (
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-muted-foreground">
                            Avg Daily Revenue:
                          </span>
                          <span className="font-semibold">
                            ${storeContext.avg_daily_revenue.toLocaleString()}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            vs expected $
                            {storeContext.expected_daily_revenue.toLocaleString()}
                          </span>
                        </div>
                      )}
                  </CardContent>
                </Card>
              )}

              {/* Recommendation cards */}
              {recommendations.length > 0 ? (
                <div className="flex flex-col gap-6">
                  {recommendations.map((rec, index) => (
                    <RecommendationCard
                      key={rec.offerId}
                      recommendation={rec}
                      rank={index + 1}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex h-48 items-center justify-center">
                  <p className="text-muted-foreground">
                    No recommendations found for this store.
                  </p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
