"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

interface HistoricalOffer {
  id: string;
  offer_name: string;
  offer_type: string;
  start_date: string;
  end_date: string;
  baseline_revenue: number;
  incremental_revenue: number;
}

interface ChartPoint {
  month: string;
  avgLift: number;
  offerCount: number;
}

interface TooltipPayloadEntry {
  value: number;
  dataKey: string;
  payload: ChartPoint;
}

export function PerformanceChart() {
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/history");
        const history: HistoricalOffer[] = await res.json();

        // Group offers by month (YYYY-MM) based on start_date
        const monthMap = new Map<
          string,
          { lifts: number[]; count: number }
        >();

        for (const offer of history) {
          if (offer.baseline_revenue <= 0) continue;
          const date = new Date(offer.start_date);
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
          const lift =
            (offer.incremental_revenue / offer.baseline_revenue) * 100;

          if (!monthMap.has(monthKey)) {
            monthMap.set(monthKey, { lifts: [], count: 0 });
          }
          const entry = monthMap.get(monthKey)!;
          entry.lifts.push(lift);
          entry.count += 1;
        }

        // Convert to sorted array
        const sorted = Array.from(monthMap.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([month, { lifts, count }]) => ({
            month,
            avgLift:
              lifts.reduce((sum, v) => sum + v, 0) / lifts.length,
            offerCount: count,
          }));

        setChartData(sorted);
      } catch (error) {
        console.error("Failed to fetch performance data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Offer Performance Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            <div className="h-full w-full bg-gray-100 rounded animate-pulse" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Offer Performance Over Time</CardTitle>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            No historical offer data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={chartData}
              margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12 }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                tickLine={false}
                tickFormatter={(value: number) => `${value.toFixed(0)}%`}
              />
              <ReferenceLine y={0} stroke="#999" strokeDasharray="3 3" />
              <Tooltip
                content={({ active, payload }: any) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const point = payload[0].payload;
                  return (
                    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
                      <p className="font-semibold text-gray-900">
                        {point.month}
                      </p>
                      <p className="text-[#D42B2B]">
                        Avg Revenue Lift: {point.avgLift.toFixed(1)}%
                      </p>
                      <p className="text-gray-500">
                        Offers: {point.offerCount}
                      </p>
                    </div>
                  );
                }}
              />
              <Line
                type="monotone"
                dataKey="avgLift"
                stroke="#D42B2B"
                strokeWidth={2}
                dot={{ fill: "#D42B2B", r: 4 }}
                activeDot={{ r: 6, fill: "#D42B2B" }}
                name="Avg Revenue Lift %"
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
