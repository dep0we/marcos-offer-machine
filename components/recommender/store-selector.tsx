"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Store {
  id: string;
  name: string;
  market: string;
  performance_tier: string;
}

interface StoreSelectorProps {
  value: string;
  onChange: (storeId: string) => void;
}

const tierColors: Record<string, string> = {
  high: "bg-green-500",
  medium: "bg-yellow-500",
  low: "bg-red-500",
};

export function StoreSelector({ value, onChange }: StoreSelectorProps) {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStores() {
      try {
        const res = await fetch("/api/stores");
        if (!res.ok) throw new Error("Failed to fetch stores");
        const data = await res.json();
        setStores(data);
      } catch (err) {
        console.error("Error fetching stores:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchStores();
  }, []);

  const storesByMarket = useMemo(() => {
    const grouped: Record<string, Store[]> = {};
    for (const store of stores) {
      if (!grouped[store.market]) {
        grouped[store.market] = [];
      }
      grouped[store.market].push(store);
    }
    // Sort markets alphabetically
    const sorted: Record<string, Store[]> = {};
    for (const market of Object.keys(grouped).sort()) {
      sorted[market] = grouped[market].sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }
    return sorted;
  }, [stores]);

  if (loading) {
    return (
      <Select disabled>
        <SelectTrigger className="w-[340px]">
          <SelectValue placeholder="Loading stores..." />
        </SelectTrigger>
      </Select>
    );
  }

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[340px]">
        <SelectValue placeholder="Select a store..." />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(storesByMarket).map(([market, marketStores]) => (
          <SelectGroup key={market}>
            <SelectLabel>{market}</SelectLabel>
            {marketStores.map((store) => (
              <SelectItem key={store.id} value={store.id}>
                <span className="flex items-center gap-2">
                  <span
                    className={`inline-block h-2 w-2 rounded-full ${
                      tierColors[store.performance_tier] ?? "bg-gray-400"
                    }`}
                  />
                  <span>
                    {store.name} ({store.id})
                  </span>
                  <span className="text-muted-foreground text-xs">
                    — {store.market}
                  </span>
                </span>
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
}
