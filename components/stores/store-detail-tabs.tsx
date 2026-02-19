"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface StoreDetailProps {
  storeId: string;
}

interface StoreData {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  market: string;
  open_date: string;
  trade_area_income: number;
  population_density: string;
  college_nearby: number;
  store_format: string;
  delivery_radius: number;
  avg_weekly_volume: number;
  performance_tier: string;
  competitor_count: number;
  salesSummary: {
    avg_daily_revenue: number | null;
    total_revenue_30d: number | null;
    avg_daily_transactions: number | null;
    avg_ticket: number | null;
  };
  offerCount: number;
}

interface SalesDay {
  date: string;
  total_revenue: number;
  transaction_count: number;
  avg_ticket: number;
  new_customer_count: number;
  returning_customer_count: number;
  discount_amount: number;
}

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
  margin_with_offer: number;
  margin_baseline: number;
  new_customer_pct: number;
  repeat_rate_post: number;
}

function formatCurrency(value: number | null | undefined): string {
  if (value == null) return "N/A";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCurrencyDecimal(value: number | null | undefined): string {
  if (value == null) return "N/A";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatPercent(value: number | null | undefined): string {
  if (value == null) return "N/A";
  return `${(value * 100).toFixed(1)}%`;
}

function formatNumber(value: number | null | undefined): string {
  if (value == null) return "N/A";
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(value);
}

function getTierBadgeClass(tier: string): string {
  switch (tier) {
    case "Top 25%":
      return "bg-green-100 text-green-800 hover:bg-green-100";
    case "Average":
      return "bg-amber-100 text-amber-800 hover:bg-amber-100";
    case "Bottom 25%":
      return "bg-red-100 text-red-800 hover:bg-red-100";
    default:
      return "";
  }
}

function getDensityBadgeClass(density: string): string {
  switch (density) {
    case "Urban":
      return "bg-blue-100 text-blue-800 hover:bg-blue-100";
    case "Suburban":
      return "bg-gray-100 text-gray-800 hover:bg-gray-100";
    case "Rural":
      return "bg-green-100 text-green-800 hover:bg-green-100";
    default:
      return "";
  }
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || payload.length === 0) return null;
  const data = payload[0].payload;
  return (
    <div className="rounded-md border bg-white p-3 shadow-md">
      <p className="text-sm font-medium">{label}</p>
      <p className="text-sm text-muted-foreground">
        Revenue: {formatCurrency(data.total_revenue)}
      </p>
      <p className="text-sm text-muted-foreground">
        Transactions: {data.transaction_count}
      </p>
    </div>
  );
}

export function StoreDetailTabs({ storeId }: StoreDetailProps) {
  const [store, setStore] = useState<StoreData | null>(null);
  const [salesData, setSalesData] = useState<SalesDay[]>([]);
  const [offerHistory, setOfferHistory] = useState<HistoricalOffer[]>([]);
  const [loadingStore, setLoadingStore] = useState(true);
  const [loadingSales, setLoadingSales] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [storeError, setStoreError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStore() {
      try {
        setLoadingStore(true);
        const response = await fetch(`/api/stores?id=${storeId}`);
        if (!response.ok) throw new Error("Failed to fetch store details");
        const data = await response.json();
        setStore(data);
      } catch (err) {
        setStoreError(
          err instanceof Error ? err.message : "An error occurred"
        );
      } finally {
        setLoadingStore(false);
      }
    }

    async function fetchSales() {
      try {
        setLoadingSales(true);
        const response = await fetch(`/api/sales?store_id=${storeId}`);
        if (!response.ok) throw new Error("Failed to fetch sales data");
        const data = await response.json();
        setSalesData(data);
      } catch {
        // Sales data is optional, fail silently
        setSalesData([]);
      } finally {
        setLoadingSales(false);
      }
    }

    async function fetchHistory() {
      try {
        setLoadingHistory(true);
        const response = await fetch("/api/history");
        if (!response.ok) throw new Error("Failed to fetch offer history");
        const data = await response.json();
        setOfferHistory(data);
      } catch {
        // History is optional, fail silently
        setOfferHistory([]);
      } finally {
        setLoadingHistory(false);
      }
    }

    fetchStore();
    fetchSales();
    fetchHistory();
  }, [storeId]);

  if (loadingStore) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-muted-foreground">Loading store details...</div>
      </div>
    );
  }

  if (storeError || !store) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-red-600">
          Error: {storeError || "Store not found"}
        </div>
      </div>
    );
  }

  // Compute sales summary from fetched daily data (last 30 days)
  const last30Days = salesData.slice(-30);
  const salesSummary = {
    avgDailyRevenue:
      store.salesSummary?.avg_daily_revenue ??
      (last30Days.length > 0
        ? last30Days.reduce((sum, d) => sum + d.total_revenue, 0) /
          last30Days.length
        : null),
    totalRevenue30d:
      store.salesSummary?.total_revenue_30d ??
      (last30Days.length > 0
        ? last30Days.reduce((sum, d) => sum + d.total_revenue, 0)
        : null),
    avgTicket:
      store.salesSummary?.avg_ticket ??
      (last30Days.length > 0
        ? last30Days.reduce((sum, d) => sum + d.avg_ticket, 0) /
          last30Days.length
        : null),
    avgTransactionsPerDay:
      store.salesSummary?.avg_daily_transactions ??
      (last30Days.length > 0
        ? last30Days.reduce((sum, d) => sum + d.transaction_count, 0) /
          last30Days.length
        : null),
  };

  return (
    <Tabs defaultValue="overview" className="space-y-6">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="sales">Sales Trends</TabsTrigger>
        <TabsTrigger value="offers">Offer History</TabsTrigger>
      </TabsList>

      {/* Tab 1: Overview */}
      <TabsContent value="overview">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                {store.name}
                <Badge
                  variant="outline"
                  className={getTierBadgeClass(store.performance_tier)}
                >
                  {store.performance_tier}
                </Badge>
                <Badge
                  variant="outline"
                  className={getDensityBadgeClass(store.population_density)}
                >
                  {store.population_density}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    Location
                  </h3>
                  <div className="space-y-1.5">
                    <p className="text-sm">
                      <span className="text-muted-foreground">Address:</span>{" "}
                      {store.address}
                    </p>
                    <p className="text-sm">
                      <span className="text-muted-foreground">City/State:</span>{" "}
                      {store.city}, {store.state} {store.zip}
                    </p>
                    <p className="text-sm">
                      <span className="text-muted-foreground">Market:</span>{" "}
                      {store.market}
                    </p>
                    <p className="text-sm">
                      <span className="text-muted-foreground">
                        Delivery Radius:
                      </span>{" "}
                      {store.delivery_radius} miles
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    Store Details
                  </h3>
                  <div className="space-y-1.5">
                    <p className="text-sm">
                      <span className="text-muted-foreground">Format:</span>{" "}
                      {store.store_format}
                    </p>
                    <p className="text-sm">
                      <span className="text-muted-foreground">
                        Population Density:
                      </span>{" "}
                      {store.population_density}
                    </p>
                    <p className="text-sm">
                      <span className="text-muted-foreground">
                        Open Date:
                      </span>{" "}
                      {store.open_date}
                    </p>
                    <p className="text-sm">
                      <span className="text-muted-foreground">
                        College Nearby:
                      </span>{" "}
                      {store.college_nearby ? "Yes" : "No"}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    Performance
                  </h3>
                  <div className="space-y-1.5">
                    <p className="text-sm">
                      <span className="text-muted-foreground">
                        Trade Area Income:
                      </span>{" "}
                      {formatCurrency(store.trade_area_income)}
                    </p>
                    <p className="text-sm">
                      <span className="text-muted-foreground">
                        Avg Weekly Volume:
                      </span>{" "}
                      {formatCurrency(store.avg_weekly_volume)}
                    </p>
                    <p className="text-sm">
                      <span className="text-muted-foreground">
                        Competitors (3mi):
                      </span>{" "}
                      {store.competitor_count}
                    </p>
                    <p className="text-sm">
                      <span className="text-muted-foreground">
                        Historical Offers:
                      </span>{" "}
                      {store.offerCount}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Summary stats cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Avg Daily Revenue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {formatCurrency(salesSummary.avgDailyRevenue)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Revenue (30d)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {formatCurrency(salesSummary.totalRevenue30d)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Avg Ticket
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {formatCurrencyDecimal(salesSummary.avgTicket)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Avg Transactions/Day
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {formatNumber(salesSummary.avgTransactionsPerDay)}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </TabsContent>

      {/* Tab 2: Sales Trends */}
      <TabsContent value="sales">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Daily Revenue (Last 90 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingSales ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-muted-foreground">
                    Loading sales data...
                  </div>
                </div>
              ) : salesData.length === 0 ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-muted-foreground">
                    No sales data available for this store
                  </div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value: string) => {
                        const date = new Date(value + "T00:00:00");
                        return date.toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        });
                      }}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value: number) =>
                        `$${(value / 1000).toFixed(0)}k`
                      }
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="total_revenue"
                      stroke="#D42B2B"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Avg Daily Revenue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {formatCurrency(salesSummary.avgDailyRevenue)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Revenue (30d)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {formatCurrency(salesSummary.totalRevenue30d)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Avg Ticket
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {formatCurrencyDecimal(salesSummary.avgTicket)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Avg Transactions/Day
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {formatNumber(salesSummary.avgTransactionsPerDay)}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </TabsContent>

      {/* Tab 3: Offer History */}
      <TabsContent value="offers">
        <Card>
          <CardHeader>
            <CardTitle>Offer History</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingHistory ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-muted-foreground">
                  Loading offer history...
                </div>
              </div>
            ) : offerHistory.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-muted-foreground">
                  No offer history for this store
                </div>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Offer Name</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Channel</TableHead>
                      <TableHead>Revenue Lift %</TableHead>
                      <TableHead>Margin Impact</TableHead>
                      <TableHead>Redemptions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {offerHistory.map((offer) => {
                      const revenueLift =
                        offer.baseline_revenue > 0
                          ? (offer.incremental_revenue /
                              offer.baseline_revenue) *
                            100
                          : 0;
                      const marginImpact =
                        offer.margin_with_offer - offer.margin_baseline;
                      return (
                        <TableRow key={offer.id}>
                          <TableCell className="font-medium">
                            {offer.offer_name}
                          </TableCell>
                          <TableCell className="text-sm">
                            {offer.start_date} to {offer.end_date}
                          </TableCell>
                          <TableCell>{offer.channel}</TableCell>
                          <TableCell>
                            <span
                              className={
                                revenueLift >= 0
                                  ? "text-green-600"
                                  : "text-red-600"
                              }
                            >
                              {revenueLift >= 0 ? "+" : ""}
                              {revenueLift.toFixed(1)}%
                            </span>
                          </TableCell>
                          <TableCell>
                            <span
                              className={
                                marginImpact >= 0
                                  ? "text-green-600"
                                  : "text-red-600"
                              }
                            >
                              {marginImpact >= 0 ? "+" : ""}
                              {marginImpact.toFixed(1)}pp
                            </span>
                          </TableCell>
                          <TableCell>
                            {offer.total_redemptions?.toLocaleString() ?? "N/A"}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
