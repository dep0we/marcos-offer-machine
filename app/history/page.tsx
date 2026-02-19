"use client";

import { useEffect, useState, useMemo } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface HistoricalOffer {
  id: number;
  offer_catalog_id: string;
  offer_name: string;
  offer_type: string;
  discount_value: string;
  start_date: string;
  end_date: string;
  channel: string;
  geographic_scope: string;
  stores_count: number;
  total_redemptions: number;
  total_revenue: number;
  baseline_revenue: number;
  incremental_revenue: number;
  avg_ticket_with_offer: number;
  avg_ticket_baseline: number;
  margin_with_offer: number;
  margin_baseline: number;
  new_customer_pct: number;
  repeat_rate_post: number;
  target_audience: string;
  creative_theme: string;
}

type SortField =
  | "offer_name"
  | "offer_type"
  | "start_date"
  | "channel"
  | "geographic_scope"
  | "revenue_lift"
  | "margin_impact"
  | "total_redemptions"
  | "new_customer_pct";

type SortDir = "asc" | "desc";

interface ComparisonMetric {
  label: string;
  key: string;
  format: (v: number) => string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const OFFER_TYPES = ["All", "BOGO", "Percentage Off", "Dollar Off", "Combo", "Free Item"];
const CHANNELS = ["All", "Email", "App Push", "Mass Media", "Direct Mail", "In-Store POS"];
const MARKETS = ["All", "Chicago", "Dallas", "Houston", "Indianapolis"];

const TYPE_COLORS: Record<string, string> = {
  BOGO: "bg-red-100 text-red-800",
  "Percentage Off": "bg-blue-100 text-blue-800",
  "Dollar Off": "bg-green-100 text-green-800",
  Combo: "bg-purple-100 text-purple-800",
  "Free Item": "bg-orange-100 text-orange-800",
};

const CHANNEL_COLORS: Record<string, string> = {
  Email: "bg-sky-100 text-sky-800",
  "App Push": "bg-violet-100 text-violet-800",
  "Mass Media": "bg-amber-100 text-amber-800",
  "Direct Mail": "bg-teal-100 text-teal-800",
  "In-Store POS": "bg-pink-100 text-pink-800",
};

const COMPARISON_METRICS: ComparisonMetric[] = [
  { label: "Revenue Lift %", key: "revenue_lift", format: (v) => `${v >= 0 ? "+" : ""}${v.toFixed(1)}%` },
  { label: "Margin Impact", key: "margin_impact", format: (v) => `${v >= 0 ? "+" : ""}${v.toFixed(1)} pp` },
  { label: "Redemptions", key: "total_redemptions", format: (v) => v.toLocaleString() },
  { label: "New Customer %", key: "new_customer_pct", format: (v) => `${v.toFixed(1)}%` },
  { label: "Repeat Rate", key: "repeat_rate_post", format: (v) => `${v.toFixed(1)}%` },
];

const BAR_COLORS = ["#D42B2B", "#2563eb", "#16a34a", "#9333ea", "#ea580c"];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function revenueLift(o: HistoricalOffer): number {
  if (!o.baseline_revenue || o.baseline_revenue === 0) return 0;
  return (o.incremental_revenue / o.baseline_revenue) * 100;
}

function marginImpact(o: HistoricalOffer): number {
  return o.margin_with_offer - o.margin_baseline;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function heatmapColor(value: number | null): string {
  if (value === null) return "bg-gray-100 text-gray-400";
  if (value < 0) return "bg-red-200 text-red-900";
  if (value < 5) return "bg-red-100 text-red-800";
  if (value < 10) return "bg-yellow-100 text-yellow-800";
  if (value < 20) return "bg-green-100 text-green-800";
  return "bg-green-200 text-green-900";
}

function metricValue(offer: HistoricalOffer, key: string): number {
  switch (key) {
    case "revenue_lift":
      return revenueLift(offer);
    case "margin_impact":
      return marginImpact(offer);
    case "total_redemptions":
      return offer.total_redemptions;
    case "new_customer_pct":
      return offer.new_customer_pct;
    case "repeat_rate_post":
      return offer.repeat_rate_post;
    default:
      return 0;
  }
}

// ---------------------------------------------------------------------------
// Tooltip types for recharts
// ---------------------------------------------------------------------------

interface BarTooltipPayloadEntry {
  value: number;
  dataKey: string;
  name: string;
  fill: string;
  payload: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function HistoryPage() {
  const [offers, setOffers] = useState<HistoricalOffer[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [typeFilter, setTypeFilter] = useState("All");
  const [channelFilter, setChannelFilter] = useState("All");
  const [marketFilter, setMarketFilter] = useState("All");

  // Sorting
  const [sortField, setSortField] = useState<SortField>("start_date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  // Selection for comparison
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  // -----------------------------------------------------------------------
  // Fetch data
  // -----------------------------------------------------------------------

  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch("/api/history");
        const data: HistoricalOffer[] = await res.json();
        setOffers(data);
      } catch (error) {
        console.error("Failed to fetch historical offers:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, []);

  // -----------------------------------------------------------------------
  // Filtered & sorted data
  // -----------------------------------------------------------------------

  const filtered = useMemo(() => {
    return offers.filter((o) => {
      if (typeFilter !== "All" && o.offer_type !== typeFilter) return false;
      if (channelFilter !== "All" && o.channel !== channelFilter) return false;
      if (marketFilter !== "All" && !o.geographic_scope?.toLowerCase().includes(marketFilter.toLowerCase())) return false;
      return true;
    });
  }, [offers, typeFilter, channelFilter, marketFilter]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "offer_name":
          cmp = (a.offer_name || "").localeCompare(b.offer_name || "");
          break;
        case "offer_type":
          cmp = (a.offer_type || "").localeCompare(b.offer_type || "");
          break;
        case "start_date":
          cmp = (a.start_date || "").localeCompare(b.start_date || "");
          break;
        case "channel":
          cmp = (a.channel || "").localeCompare(b.channel || "");
          break;
        case "geographic_scope":
          cmp = (a.geographic_scope || "").localeCompare(b.geographic_scope || "");
          break;
        case "revenue_lift":
          cmp = revenueLift(a) - revenueLift(b);
          break;
        case "margin_impact":
          cmp = marginImpact(a) - marginImpact(b);
          break;
        case "total_redemptions":
          cmp = (a.total_redemptions || 0) - (b.total_redemptions || 0);
          break;
        case "new_customer_pct":
          cmp = (a.new_customer_pct || 0) - (b.new_customer_pct || 0);
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return arr;
  }, [filtered, sortField, sortDir]);

  // -----------------------------------------------------------------------
  // Selected offers for comparison
  // -----------------------------------------------------------------------

  const selectedOffers = useMemo(() => {
    return offers.filter((o) => selectedIds.has(o.id));
  }, [offers, selectedIds]);

  // -----------------------------------------------------------------------
  // Heatmap data
  // -----------------------------------------------------------------------

  const heatmapData = useMemo(() => {
    const offerTypes = ["BOGO", "Percentage Off", "Dollar Off", "Combo", "Free Item"];
    const markets = ["Chicago", "Dallas", "Houston", "Indianapolis"];

    const map = new Map<string, number[]>();

    for (const o of offers) {
      for (const market of markets) {
        if (o.geographic_scope?.toLowerCase().includes(market.toLowerCase())) {
          const key = `${o.offer_type}__${market}`;
          if (!map.has(key)) map.set(key, []);
          map.get(key)!.push(revenueLift(o));
        }
      }
    }

    const grid: { type: string; markets: { market: string; value: number | null }[] }[] = [];
    for (const type of offerTypes) {
      const row = {
        type,
        markets: markets.map((market) => {
          const key = `${type}__${market}`;
          const values = map.get(key);
          if (!values || values.length === 0) return { market, value: null };
          const avg = values.reduce((s, v) => s + v, 0) / values.length;
          return { market, value: avg };
        }),
      };
      grid.push(row);
    }
    return { offerTypes, markets, grid };
  }, [offers]);

  // -----------------------------------------------------------------------
  // Comparison bar chart data
  // -----------------------------------------------------------------------

  const comparisonChartData = useMemo(() => {
    return COMPARISON_METRICS.map((m) => {
      const point: Record<string, unknown> = { metric: m.label };
      for (const o of selectedOffers) {
        point[o.offer_name || `Offer ${o.id}`] = metricValue(o, m.key);
      }
      return point;
    });
  }, [selectedOffers]);

  // -----------------------------------------------------------------------
  // Event handlers
  // -----------------------------------------------------------------------

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  }

  function toggleSelection(id: number) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (next.size >= 3) return prev; // max 3
        next.add(id);
      }
      return next;
    });
  }

  function sortIndicator(field: SortField) {
    if (sortField !== field) return null;
    return sortDir === "asc" ? " \u2191" : " \u2193";
  }

  // -----------------------------------------------------------------------
  // Loading skeleton
  // -----------------------------------------------------------------------

  if (loading) {
    return (
      <div>
        <Header title="Historical Analysis" description="Analyze past offer campaign performance" />
        <div className="p-8 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-9 w-48 bg-gray-200 rounded animate-pulse" />
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Campaign Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-10 bg-gray-100 rounded animate-pulse" />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  return (
    <div>
      <Header title="Historical Analysis" description="Analyze past offer campaign performance" />
      <div className="p-8 space-y-8">
        {/* ================================================================
            Filters
            ================================================================ */}
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 flex-wrap">
              {/* Offer Type Filter */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Offer Type</label>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {OFFER_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Channel Filter */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Channel</label>
                <Select value={channelFilter} onValueChange={setChannelFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CHANNELS.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Market Filter */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Market</label>
                <Select value={marketFilter} onValueChange={setMarketFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MARKETS.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Active filter indicators */}
            {(typeFilter !== "All" || channelFilter !== "All" || marketFilter !== "All") && (
              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Active filters:</span>
                {typeFilter !== "All" && (
                  <Badge variant="secondary" className="text-xs">
                    Type: {typeFilter}
                  </Badge>
                )}
                {channelFilter !== "All" && (
                  <Badge variant="secondary" className="text-xs">
                    Channel: {channelFilter}
                  </Badge>
                )}
                {marketFilter !== "All" && (
                  <Badge variant="secondary" className="text-xs">
                    Market: {marketFilter}
                  </Badge>
                )}
                <button
                  onClick={() => {
                    setTypeFilter("All");
                    setChannelFilter("All");
                    setMarketFilter("All");
                  }}
                  className="text-xs text-red-600 hover:text-red-800 underline ml-2"
                >
                  Clear all
                </button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ================================================================
            Performance Table
            ================================================================ */}
        <Card>
          <CardHeader>
            <CardTitle>
              Campaign Performance
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({sorted.length} campaign{sorted.length !== 1 ? "s" : ""})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {sorted.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                <p className="text-lg font-medium">No campaigns found</p>
                <p className="text-sm mt-1">Try adjusting your filters to see results.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">
                      <span className="text-xs text-muted-foreground">Cmp</span>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none hover:text-foreground"
                      onClick={() => handleSort("offer_name")}
                    >
                      Offer Name{sortIndicator("offer_name")}
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none hover:text-foreground"
                      onClick={() => handleSort("offer_type")}
                    >
                      Type{sortIndicator("offer_type")}
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none hover:text-foreground"
                      onClick={() => handleSort("start_date")}
                    >
                      Dates{sortIndicator("start_date")}
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none hover:text-foreground"
                      onClick={() => handleSort("channel")}
                    >
                      Channel{sortIndicator("channel")}
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none hover:text-foreground"
                      onClick={() => handleSort("geographic_scope")}
                    >
                      Scope{sortIndicator("geographic_scope")}
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none hover:text-foreground text-right"
                      onClick={() => handleSort("revenue_lift")}
                    >
                      Revenue Lift %{sortIndicator("revenue_lift")}
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none hover:text-foreground text-right"
                      onClick={() => handleSort("margin_impact")}
                    >
                      Margin Impact{sortIndicator("margin_impact")}
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none hover:text-foreground text-right"
                      onClick={() => handleSort("total_redemptions")}
                    >
                      Redemptions{sortIndicator("total_redemptions")}
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none hover:text-foreground text-right"
                      onClick={() => handleSort("new_customer_pct")}
                    >
                      New Customers %{sortIndicator("new_customer_pct")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sorted.map((offer) => {
                    const lift = revenueLift(offer);
                    const margin = marginImpact(offer);
                    const isSelected = selectedIds.has(offer.id);

                    return (
                      <TableRow
                        key={offer.id}
                        data-state={isSelected ? "selected" : undefined}
                      >
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            disabled={!isSelected && selectedIds.size >= 3}
                            onChange={() => toggleSelection(offer.id)}
                            className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                          />
                        </TableCell>
                        <TableCell className="font-medium max-w-[220px] truncate">
                          {offer.offer_name}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={TYPE_COLORS[offer.offer_type] || "bg-gray-100 text-gray-800"}
                          >
                            {offer.offer_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDate(offer.start_date)} &mdash; {formatDate(offer.end_date)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={CHANNEL_COLORS[offer.channel] || "bg-gray-100 text-gray-800"}
                          >
                            {offer.channel}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {offer.geographic_scope}
                        </TableCell>
                        <TableCell className="text-right">
                          <span
                            className={`font-semibold ${
                              lift >= 0 ? "text-green-600" : "text-red-600"
                            }`}
                          >
                            {lift >= 0 ? "+" : ""}
                            {lift.toFixed(1)}%
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span
                            className={
                              margin >= 0 ? "text-green-600" : "text-red-600"
                            }
                          >
                            {margin >= 0 ? "+" : ""}
                            {margin.toFixed(1)} pp
                          </span>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {(offer.total_redemptions || 0).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {(offer.new_customer_pct || 0).toFixed(1)}%
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}

            {selectedIds.size > 0 && selectedIds.size < 2 && (
              <p className="mt-3 text-xs text-muted-foreground">
                Select at least 2 campaigns to compare (up to 3).
              </p>
            )}
          </CardContent>
        </Card>

        {/* ================================================================
            Comparison View (shown when 2-3 offers selected)
            ================================================================ */}
        {selectedOffers.length >= 2 && (
          <Card>
            <CardHeader>
              <CardTitle>
                Offer Comparison
                <button
                  onClick={() => setSelectedIds(new Set())}
                  className="ml-3 text-sm font-normal text-red-600 hover:text-red-800 underline"
                >
                  Clear selection
                </button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Side-by-side metric cards */}
              <div className={`grid gap-4 ${selectedOffers.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
                {selectedOffers.map((offer, idx) => {
                  return (
                    <div
                      key={offer.id}
                      className="border rounded-lg p-4 space-y-3"
                      style={{ borderTopColor: BAR_COLORS[idx], borderTopWidth: 3 }}
                    >
                      <h4 className="font-semibold text-sm truncate">{offer.offer_name}</h4>
                      <Badge
                        variant="outline"
                        className={TYPE_COLORS[offer.offer_type] || "bg-gray-100 text-gray-800"}
                      >
                        {offer.offer_type}
                      </Badge>

                      <div className="space-y-2 mt-3">
                        {COMPARISON_METRICS.map((m) => {
                          const val = metricValue(offer, m.key);

                          // Determine if this offer is the "winner" for this metric
                          const allVals = selectedOffers.map((so) => metricValue(so, m.key));
                          const best = Math.max(...allVals);
                          const isWinner = val === best && allVals.filter((v) => v === best).length === 1;

                          return (
                            <div key={m.key} className="flex justify-between items-center text-sm">
                              <span className="text-muted-foreground">{m.label}</span>
                              <span
                                className={
                                  isWinner
                                    ? "font-bold text-green-600"
                                    : "text-foreground"
                                }
                              >
                                {m.format(val)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bar chart comparison */}
              <div>
                <h4 className="text-sm font-semibold mb-3">Metric Comparison</h4>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart
                    data={comparisonChartData}
                    margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="metric"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis tick={{ fontSize: 12 }} tickLine={false} />
                    <Tooltip
                      content={({ active, payload, label }: any) => {
                        if (!active || !payload || payload.length === 0) return null;
                        return (
                          <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
                            <p className="font-semibold text-gray-900 mb-1">{label}</p>
                            {payload.map((entry: any, i: number) => (
                              <p key={i} style={{ color: entry.fill }}>
                                {entry.name}: {typeof entry.value === "number" ? entry.value.toFixed(1) : entry.value}
                              </p>
                            ))}
                          </div>
                        );
                      }}
                    />
                    {selectedOffers.map((offer, idx) => (
                      <Bar
                        key={offer.id}
                        dataKey={offer.offer_name || `Offer ${offer.id}`}
                        fill={BAR_COLORS[idx]}
                        radius={[4, 4, 0, 0]}
                      >
                        {comparisonChartData.map((_, cellIdx) => (
                          <Cell key={cellIdx} fill={BAR_COLORS[idx]} />
                        ))}
                      </Bar>
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ================================================================
            Market Performance Heatmap
            ================================================================ */}
        <Card>
          <CardHeader>
            <CardTitle>Performance by Market &amp; Offer Type</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground mb-4">
              Average revenue lift % for each offer type and market combination.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr>
                    <th className="text-left p-2 border-b font-medium text-muted-foreground">
                      Offer Type
                    </th>
                    {heatmapData.markets.map((market) => (
                      <th
                        key={market}
                        className="text-center p-2 border-b font-medium text-muted-foreground min-w-[120px]"
                      >
                        {market}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {heatmapData.grid.map((row) => (
                    <tr key={row.type}>
                      <td className="p-2 border-b font-medium">
                        <Badge
                          variant="outline"
                          className={TYPE_COLORS[row.type] || "bg-gray-100 text-gray-800"}
                        >
                          {row.type}
                        </Badge>
                      </td>
                      {row.markets.map((cell) => (
                        <td key={cell.market} className="p-2 border-b text-center">
                          <span
                            className={`inline-block rounded px-3 py-1.5 text-xs font-semibold min-w-[80px] ${heatmapColor(
                              cell.value
                            )}`}
                          >
                            {cell.value === null ? "No data" : `${cell.value >= 0 ? "+" : ""}${cell.value.toFixed(1)}%`}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-3 mt-4 text-xs">
              <div className="flex items-center gap-1">
                <span className="inline-block w-4 h-4 rounded bg-green-200" />
                <span>&gt; 20%</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="inline-block w-4 h-4 rounded bg-green-100" />
                <span>10-20%</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="inline-block w-4 h-4 rounded bg-yellow-100" />
                <span>5-10%</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="inline-block w-4 h-4 rounded bg-red-100" />
                <span>0-5%</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="inline-block w-4 h-4 rounded bg-red-200" />
                <span>Negative</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="inline-block w-4 h-4 rounded bg-gray-100" />
                <span>No data</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
