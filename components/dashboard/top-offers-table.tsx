"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface HistoricalOffer {
  id: string;
  offer_catalog_id: string;
  offer_name: string;
  offer_type: string;
  discount_value: number;
  start_date: string;
  end_date: string;
  geographic_scope: string;
  baseline_revenue: number;
  incremental_revenue: number;
  margin_with_offer: number;
  margin_without_offer: number;
  new_customer_pct: number;
  repeat_rate_post: number;
  cannibalization_score: number;
}

const TYPE_COLORS: Record<string, string> = {
  BOGO: "bg-red-100 text-red-800",
  "Percentage Off": "bg-blue-100 text-blue-800",
  "Dollar Off": "bg-green-100 text-green-800",
  Combo: "bg-purple-100 text-purple-800",
  "Free Item": "bg-orange-100 text-orange-800",
};

function getTypeBadgeClass(offerType: string): string {
  return TYPE_COLORS[offerType] || "bg-gray-100 text-gray-800";
}

export function TopOffersTable() {
  const [offers, setOffers] = useState<HistoricalOffer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/history");
        const history: HistoricalOffer[] = await res.json();

        // Sort by revenue lift descending and take top 10
        const sorted = history
          .filter((h) => h.baseline_revenue > 0)
          .map((h) => ({
            ...h,
            revenueLift:
              (h.incremental_revenue / h.baseline_revenue) * 100,
            marginImpact: h.margin_with_offer - h.margin_without_offer,
          }))
          .sort((a, b) => b.revenueLift - a.revenueLift)
          .slice(0, 10);

        setOffers(
          sorted.map((s) => ({
            ...s,
            _revenueLift: s.revenueLift,
            _marginImpact: s.marginImpact,
          })) as unknown as HistoricalOffer[]
        );
      } catch (error) {
        console.error("Failed to fetch top offers:", error);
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
          <CardTitle>Top Performing Offers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-10 bg-gray-100 rounded animate-pulse"
              />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Performing Offers</CardTitle>
      </CardHeader>
      <CardContent>
        {offers.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">
            No historical offer data available
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Offer Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Revenue Lift</TableHead>
                <TableHead className="text-right">Margin Impact</TableHead>
                <TableHead>Region</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {offers.map((offer) => {
                const revenueLift =
                  offer.baseline_revenue > 0
                    ? (offer.incremental_revenue / offer.baseline_revenue) *
                      100
                    : 0;
                const marginImpact =
                  offer.margin_with_offer - offer.margin_without_offer;

                return (
                  <TableRow key={offer.id}>
                    <TableCell className="font-medium max-w-[200px] truncate">
                      {offer.offer_name}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={getTypeBadgeClass(offer.offer_type)}
                      >
                        {offer.offer_type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={
                          revenueLift >= 0
                            ? "text-green-600 font-semibold"
                            : "text-red-600 font-semibold"
                        }
                      >
                        {revenueLift >= 0 ? "+" : ""}
                        {revenueLift.toFixed(1)}%
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={
                          marginImpact >= 0
                            ? "text-green-600"
                            : "text-red-600"
                        }
                      >
                        {marginImpact >= 0 ? "+" : ""}
                        {marginImpact.toFixed(1)}%
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {offer.geographic_scope}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
