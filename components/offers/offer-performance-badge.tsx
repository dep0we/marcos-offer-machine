interface OfferPerformanceBadgeProps {
  tier: string;
}

export function OfferPerformanceBadge({ tier }: OfferPerformanceBadgeProps) {
  const variants: Record<string, string> = {
    "Top": "bg-green-100 text-green-800 border-green-200",
    "Average": "bg-yellow-100 text-yellow-800 border-yellow-200",
    "Under": "bg-red-100 text-red-800 border-red-200",
    "Untested": "bg-gray-100 text-gray-800 border-gray-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${variants[tier] || variants["Untested"]}`}
    >
      {tier}
    </span>
  );
}
