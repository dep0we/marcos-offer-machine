"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { OfferPerformanceBadge } from "./offer-performance-badge";

interface Offer {
  id: string;
  name: string;
  offer_type: string;
  discount_value: string;
  items_eligible: string;
  min_purchase: string;
  estimated_cogs_impact: number;
  target_margin: number;
  performance_tier: string;
  best_use_case: string;
}

interface PerformanceSummary {
  times_used: number;
  avg_lift_pct: number | null;
  avg_margin: number | null;
  avg_new_customer_pct: number | null;
  avg_repeat_rate: number | null;
}

interface OfferDetail extends Offer {
  performanceSummary?: PerformanceSummary;
}

const TYPE_COLORS: Record<string, string> = {
  BOGO: "bg-red-100 text-red-800 border-red-200",
  "Percentage Off": "bg-blue-100 text-blue-800 border-blue-200",
  "Dollar Off": "bg-green-100 text-green-800 border-green-200",
  Combo: "bg-purple-100 text-purple-800 border-purple-200",
  "Free Item": "bg-orange-100 text-orange-800 border-orange-200",
};

const OFFER_TYPES = ["All", "BOGO", "Percentage Off", "Dollar Off", "Combo", "Free Item"];
const PERFORMANCE_TIERS = ["All", "Top", "Average", "Under", "Untested"];

export function OfferCatalogGrid() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [tierFilter, setTierFilter] = useState("All");
  const [selectedOffer, setSelectedOffer] = useState<OfferDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    async function fetchOffers() {
      try {
        setLoading(true);
        const res = await fetch("/api/offers");
        if (!res.ok) throw new Error("Failed to fetch offers");
        const data = await res.json();
        setOffers(data);
      } catch (err) {
        console.error("Error fetching offers:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchOffers();
  }, []);

  async function handleOfferClick(offer: Offer) {
    setDetailLoading(true);
    setSelectedOffer(null);
    try {
      const res = await fetch(`/api/offers?id=${encodeURIComponent(offer.id)}`);
      if (!res.ok) throw new Error("Failed to fetch offer detail");
      const data: OfferDetail = await res.json();
      setSelectedOffer(data);
    } catch (err) {
      console.error("Error fetching offer detail:", err);
      setSelectedOffer({ ...offer, performanceSummary: undefined });
    } finally {
      setDetailLoading(false);
    }
  }

  const filtered = offers.filter((o) => {
    const matchesSearch =
      search === "" ||
      o.name.toLowerCase().includes(search.toLowerCase()) ||
      o.id.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === "All" || o.offer_type === typeFilter;
    const matchesTier = tierFilter === "All" || o.performance_tier === tierFilter;
    return matchesSearch && matchesType && matchesTier;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-muted-foreground text-sm">Loading offers...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Input
          placeholder="Search by name or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Offer Type" />
          </SelectTrigger>
          <SelectContent>
            {OFFER_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={tierFilter} onValueChange={setTierFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Performance" />
          </SelectTrigger>
          <SelectContent>
            {PERFORMANCE_TIERS.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Count */}
      <p className="text-muted-foreground text-sm">
        Showing {filtered.length} of {offers.length} offers
      </p>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((offer) => (
          <Dialog key={offer.id} onOpenChange={(open) => open && handleOfferClick(offer)}>
            <DialogTrigger asChild>
              <Card className="cursor-pointer transition-shadow hover:shadow-md">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{offer.name}</CardTitle>
                    <OfferPerformanceBadge tier={offer.performance_tier} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${TYPE_COLORS[offer.offer_type] || "bg-gray-100 text-gray-800 border-gray-200"}`}
                    >
                      {offer.offer_type}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-2xl font-bold">{offer.discount_value}</p>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>
                      <span className="font-medium">Eligible:</span> {offer.items_eligible}
                    </p>
                    <p>
                      <span className="font-medium">Min purchase:</span> {offer.min_purchase}
                    </p>
                  </div>
                  <p className="text-xs italic text-gray-500">{offer.best_use_case}</p>
                  <div className="flex gap-4 text-xs text-gray-500">
                    <span>COGS: {(offer.estimated_cogs_impact * 100).toFixed(1)}%</span>
                    <span>Margin: {(offer.target_margin * 100).toFixed(1)}%</span>
                  </div>
                </CardContent>
              </Card>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>{offer.name}</DialogTitle>
              </DialogHeader>
              {detailLoading ? (
                <div className="flex items-center justify-center py-8">
                  <p className="text-muted-foreground text-sm">Loading details...</p>
                </div>
              ) : selectedOffer ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${TYPE_COLORS[selectedOffer.offer_type] || "bg-gray-100 text-gray-800 border-gray-200"}`}
                    >
                      {selectedOffer.offer_type}
                    </span>
                    <OfferPerformanceBadge tier={selectedOffer.performance_tier} />
                  </div>

                  <p className="text-3xl font-bold">{selectedOffer.discount_value}</p>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="font-medium text-gray-500">Eligible Items</p>
                      <p>{selectedOffer.items_eligible}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-500">Min Purchase</p>
                      <p>{selectedOffer.min_purchase}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-500">COGS Impact</p>
                      <p>{(selectedOffer.estimated_cogs_impact * 100).toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-500">Target Margin</p>
                      <p>{(selectedOffer.target_margin * 100).toFixed(1)}%</p>
                    </div>
                  </div>

                  <div>
                    <p className="font-medium text-gray-500 text-sm">Best Use Case</p>
                    <p className="text-sm italic">{selectedOffer.best_use_case}</p>
                  </div>

                  {/* Historical Performance Summary */}
                  <div className="border-t pt-4">
                    <h4 className="mb-3 font-semibold text-sm">Historical Performance</h4>
                    {selectedOffer.performanceSummary &&
                    selectedOffer.performanceSummary.times_used > 0 ? (
                      <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                        <div>
                          <p className="font-medium text-gray-500">Times Used</p>
                          <p className="text-lg font-semibold">
                            {selectedOffer.performanceSummary.times_used}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium text-gray-500">Avg Lift</p>
                          <p className="text-lg font-semibold">
                            {selectedOffer.performanceSummary.avg_lift_pct != null
                              ? `${selectedOffer.performanceSummary.avg_lift_pct.toFixed(1)}%`
                              : "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium text-gray-500">Avg Margin</p>
                          <p className="text-lg font-semibold">
                            {selectedOffer.performanceSummary.avg_margin != null
                              ? `${(selectedOffer.performanceSummary.avg_margin * 100).toFixed(1)}%`
                              : "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium text-gray-500">Avg New Customer %</p>
                          <p className="text-lg font-semibold">
                            {selectedOffer.performanceSummary.avg_new_customer_pct != null
                              ? `${(selectedOffer.performanceSummary.avg_new_customer_pct * 100).toFixed(1)}%`
                              : "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium text-gray-500">Avg Repeat Rate</p>
                          <p className="text-lg font-semibold">
                            {selectedOffer.performanceSummary.avg_repeat_rate != null
                              ? `${(selectedOffer.performanceSummary.avg_repeat_rate * 100).toFixed(1)}%`
                              : "N/A"}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-sm">
                        No historical data -- this offer is untested
                      </p>
                    )}
                  </div>
                </div>
              ) : null}
            </DialogContent>
          </Dialog>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground text-sm">
            No offers match your filters. Try adjusting your search or filters.
          </p>
        </div>
      )}
    </div>
  );
}
