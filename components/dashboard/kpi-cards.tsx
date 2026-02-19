"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface KPIData {
  totalStores: number;
  activeOffers: number;
  avgRevenueLift: number;
  avgMarginImpact: number;
}

interface Store {
  id: string;
}

interface HistoricalOffer {
  id: string;
  offer_name: string;
  start_date: string;
  end_date: string;
  baseline_revenue: number;
  incremental_revenue: number;
  margin_with_offer: number;
  margin_without_offer: number;
}

export function KPICards() {
  const [data, setData] = useState<KPIData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchKPIs() {
      try {
        const [storesRes, historyRes] = await Promise.all([
          fetch("/api/stores"),
          fetch("/api/history"),
        ]);

        const stores: Store[] = await storesRes.json();
        const history: HistoricalOffer[] = await historyRes.json();

        const totalStores = stores.length;

        // Active offers: those whose end_date is in the future
        const now = new Date();
        const activeOffers = history.filter(
          (h) => new Date(h.end_date) >= now
        ).length;

        // Average revenue lift: avg of (incremental_revenue / baseline_revenue * 100)
        const lifts = history
          .filter((h) => h.baseline_revenue > 0)
          .map((h) => (h.incremental_revenue / h.baseline_revenue) * 100);
        const avgRevenueLift =
          lifts.length > 0
            ? lifts.reduce((sum, v) => sum + v, 0) / lifts.length
            : 0;

        // Average margin impact: avg of (margin_with_offer - margin_without_offer)
        const margins = history.map(
          (h) => h.margin_with_offer - h.margin_without_offer
        );
        const avgMarginImpact =
          margins.length > 0
            ? margins.reduce((sum, v) => sum + v, 0) / margins.length
            : 0;

        setData({ totalStores, activeOffers, avgRevenueLift, avgMarginImpact });
      } catch (error) {
        console.error("Failed to fetch KPI data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchKPIs();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
            </CardHeader>
            <CardContent>
              <div className="h-8 w-20 bg-gray-200 rounded animate-pulse" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const cards = [
    {
      title: "Total Stores",
      value: data.totalStores.toLocaleString(),
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-gray-500"
        >
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
      color: "text-gray-900",
    },
    {
      title: "Active Offers",
      value: data.activeOffers.toLocaleString(),
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-blue-500"
        >
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
          <line x1="7" y1="7" x2="7.01" y2="7" />
        </svg>
      ),
      color: "text-blue-600",
    },
    {
      title: "Avg Revenue Lift",
      value: `+${data.avgRevenueLift.toFixed(1)}%`,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-green-500"
        >
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
          <polyline points="17 6 23 6 23 12" />
        </svg>
      ),
      color: "text-green-600",
    },
    {
      title: "Avg Margin Impact",
      value: `${data.avgMarginImpact >= 0 ? "+" : ""}${data.avgMarginImpact.toFixed(1)}%`,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={data.avgMarginImpact >= 0 ? "text-green-500" : "text-red-500"}
        >
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
      color: data.avgMarginImpact >= 0 ? "text-green-600" : "text-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            {card.icon}
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${card.color}`}>
              {card.value}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
