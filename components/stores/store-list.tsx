"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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

interface Store {
  id: string;
  name: string;
  city: string;
  state: string;
  market: string;
  population_density: string;
  avg_weekly_volume: number;
  performance_tier: string;
  competitor_count: number;
  store_format: string;
  trade_area_income: number;
}

type SortKey =
  | "name"
  | "market"
  | "avg_weekly_volume"
  | "performance_tier"
  | "competitor_count";

type SortDirection = "asc" | "desc";

const MARKETS = ["All", "Chicago", "Dallas", "Houston", "Indianapolis"];
const TIERS = ["All", "Top 25%", "Average", "Bottom 25%"];

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function getTierBadgeVariant(
  tier: string
): "default" | "secondary" | "destructive" | "outline" {
  switch (tier) {
    case "Top 25%":
      return "default";
    case "Average":
      return "secondary";
    case "Bottom 25%":
      return "destructive";
    default:
      return "outline";
  }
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

const TIER_ORDER: Record<string, number> = {
  "Top 25%": 1,
  Average: 2,
  "Bottom 25%": 3,
};

export function StoreList() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [marketFilter, setMarketFilter] = useState("All");
  const [tierFilter, setTierFilter] = useState("All");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  useEffect(() => {
    async function fetchStores() {
      try {
        setLoading(true);
        const response = await fetch("/api/stores");
        if (!response.ok) {
          throw new Error("Failed to fetch stores");
        }
        const data = await response.json();
        setStores(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    }
    fetchStores();
  }, []);

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
  }

  function getSortIndicator(key: SortKey): string {
    if (sortKey !== key) return "";
    return sortDirection === "asc" ? " \u2191" : " \u2193";
  }

  const filtered = stores
    .filter((store) => {
      const searchLower = search.toLowerCase();
      const matchesSearch =
        !search ||
        store.name.toLowerCase().includes(searchLower) ||
        store.city.toLowerCase().includes(searchLower) ||
        store.id.toLowerCase().includes(searchLower);
      const matchesMarket =
        marketFilter === "All" || store.market === marketFilter;
      const matchesTier =
        tierFilter === "All" || store.performance_tier === tierFilter;
      return matchesSearch && matchesMarket && matchesTier;
    })
    .sort((a, b) => {
      const direction = sortDirection === "asc" ? 1 : -1;
      switch (sortKey) {
        case "name":
          return direction * a.name.localeCompare(b.name);
        case "market":
          return direction * a.market.localeCompare(b.market);
        case "avg_weekly_volume":
          return direction * (a.avg_weekly_volume - b.avg_weekly_volume);
        case "performance_tier":
          return (
            direction *
            ((TIER_ORDER[a.performance_tier] || 99) -
              (TIER_ORDER[b.performance_tier] || 99))
          );
        case "competitor_count":
          return direction * (a.competitor_count - b.competitor_count);
        default:
          return 0;
      }
    });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-muted-foreground">Loading stores...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-red-600">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <Input
          placeholder="Search by name, city, or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Select value={marketFilter} onValueChange={setMarketFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Market" />
          </SelectTrigger>
          <SelectContent>
            {MARKETS.map((m) => (
              <SelectItem key={m} value={m}>
                {m === "All" ? "All Markets" : m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={tierFilter} onValueChange={setTierFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Performance Tier" />
          </SelectTrigger>
          <SelectContent>
            {TIERS.map((t) => (
              <SelectItem key={t} value={t}>
                {t === "All" ? "All Tiers" : t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Store count */}
      <div className="text-sm text-muted-foreground">
        Showing {filtered.length} of {stores.length} stores
      </div>

      {/* Table */}
      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead
                className="cursor-pointer select-none hover:text-gray-900"
                onClick={() => handleSort("name")}
              >
                Name{getSortIndicator("name")}
              </TableHead>
              <TableHead>City</TableHead>
              <TableHead
                className="cursor-pointer select-none hover:text-gray-900"
                onClick={() => handleSort("market")}
              >
                Market{getSortIndicator("market")}
              </TableHead>
              <TableHead>Density</TableHead>
              <TableHead>Format</TableHead>
              <TableHead
                className="cursor-pointer select-none hover:text-gray-900"
                onClick={() => handleSort("avg_weekly_volume")}
              >
                Avg Weekly Volume{getSortIndicator("avg_weekly_volume")}
              </TableHead>
              <TableHead
                className="cursor-pointer select-none hover:text-gray-900"
                onClick={() => handleSort("performance_tier")}
              >
                Tier{getSortIndicator("performance_tier")}
              </TableHead>
              <TableHead
                className="cursor-pointer select-none hover:text-gray-900"
                onClick={() => handleSort("competitor_count")}
              >
                Competitors{getSortIndicator("competitor_count")}
              </TableHead>
              <TableHead>Trade Area Income</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-8">
                  <span className="text-muted-foreground">
                    No stores match your filters
                  </span>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((store) => (
                <TableRow key={store.id} className="hover:bg-gray-50">
                  <TableCell className="font-mono text-sm">
                    <Link
                      href={`/stores/${store.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      {store.id}
                    </Link>
                  </TableCell>
                  <TableCell className="font-medium">
                    <Link
                      href={`/stores/${store.id}`}
                      className="hover:underline"
                    >
                      {store.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {store.city}, {store.state}
                  </TableCell>
                  <TableCell>{store.market}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={getDensityBadgeClass(
                        store.population_density
                      )}
                    >
                      {store.population_density}
                    </Badge>
                  </TableCell>
                  <TableCell>{store.store_format}</TableCell>
                  <TableCell>
                    {formatCurrency(store.avg_weekly_volume)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={getTierBadgeClass(store.performance_tier)}
                    >
                      {store.performance_tier}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    {store.competitor_count}
                  </TableCell>
                  <TableCell>
                    {formatCurrency(store.trade_area_income)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
