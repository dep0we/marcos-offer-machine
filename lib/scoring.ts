import { query, queryOne } from './db';

// ============================================================
// Types & Interfaces
// ============================================================

export interface ScoringWeights {
  historical: number;   // default 0.30
  storeFit: number;     // default 0.20
  seasonality: number;  // default 0.15
  need: number;         // default 0.15
  freshness: number;    // default 0.10
  margin: number;       // default 0.10
}

export interface ScoreBreakdown {
  historical: number;   // 0-100
  storeFit: number;     // 0-100
  seasonality: number;  // 0-100
  need: number;         // 0-100
  freshness: number;    // 0-100
  margin: number;       // 0-100
  total: number;        // weighted sum 0-100
}

export interface Recommendation {
  offerId: string;
  offerName: string;
  offerType: string;
  discountValue: string;
  predictedLift: number;     // percentage
  confidence: number;        // 0-1
  scores: ScoreBreakdown;
  reasoning: string;         // Human-readable explanation
}

export const DEFAULT_WEIGHTS: ScoringWeights = {
  historical: 0.30,
  storeFit: 0.20,
  seasonality: 0.15,
  need: 0.15,
  freshness: 0.10,
  margin: 0.10,
};

// ============================================================
// Helper types for SQL query results
// ============================================================

interface HistoricalAggRow {
  avg_lift: number | null;
  avg_repeat_rate: number | null;
  avg_new_customer_pct: number | null;
  record_count: number;
}

interface StoreRow {
  id: string;
  trade_area_income: number | null;
  population_density: string | null;
  performance_tier: string | null;
  avg_weekly_volume: number | null;
  market: string | null;
}

interface SimilarStorePerformanceRow {
  avg_lift: number | null;
  record_count: number;
}

interface SeasonalPerformanceRow {
  month: string;
  avg_lift: number | null;
}

interface DailySalesAggRow {
  recent_revenue: number | null;
}

interface FreshnessRow {
  last_end_date: string | null;
}

interface OfferCatalogRow {
  id: string;
  name: string;
  offer_type: string | null;
  discount_value: string | null;
  estimated_cogs_impact: number | null;
  target_margin: number | null;
}

interface HistoricalLiftRow {
  avg_lift: number | null;
  record_count: number;
}

// ============================================================
// Scoring Functions
// ============================================================

/**
 * Score based on historical performance of this offer.
 * Looks at average incremental lift, repeat rate, and new customer acquisition.
 * Returns 50 (neutral) if no historical data exists.
 */
export function scoreHistorical(offerId: string): number {
  const row = queryOne<HistoricalAggRow>(
    `SELECT
       AVG(CASE WHEN baseline_revenue > 0
            THEN incremental_revenue / baseline_revenue
            ELSE 0 END) AS avg_lift,
       AVG(repeat_rate_post) AS avg_repeat_rate,
       AVG(new_customer_pct) AS avg_new_customer_pct,
       COUNT(*) AS record_count
     FROM historical_offers
     WHERE offer_catalog_id = ?`,
    [offerId]
  );

  if (!row || row.record_count === 0 || row.avg_lift === null) {
    return 50; // Untested offer -- neutral score
  }

  // Primary factor: lift percentage (0% = 0, 30%+ = 100, linear)
  const liftPct = row.avg_lift * 100; // convert ratio to percentage
  let liftScore = Math.max(0, Math.min(100, (liftPct / 30) * 100));

  // Secondary factors: repeat rate and new customer pct (each adds up to 10 bonus points)
  const repeatBonus = row.avg_repeat_rate !== null
    ? Math.min(10, (row.avg_repeat_rate / 100) * 10)
    : 0;
  const newCustBonus = row.avg_new_customer_pct !== null
    ? Math.min(10, (row.avg_new_customer_pct / 100) * 10)
    : 0;

  // Combine: lift is the dominant signal, bonuses can push higher
  liftScore = Math.max(0, Math.min(100, liftScore + repeatBonus + newCustBonus));

  return Math.round(liftScore);
}

/**
 * Score based on how well this offer fits the target store.
 * Compares against historical performance at similar stores
 * (same density, similar income bracket +/-20k, same performance tier).
 */
export function scoreStoreFit(offerId: string, storeId: string): number {
  const store = queryOne<StoreRow>(
    `SELECT id, trade_area_income, population_density, performance_tier,
            avg_weekly_volume, market
     FROM stores WHERE id = ?`,
    [storeId]
  );

  if (!store) {
    return 50;
  }

  const income = store.trade_area_income;
  const density = store.population_density;
  const tier = store.performance_tier;

  if (income === null || density === null || tier === null) {
    return 50;
  }

  const incomeLow = income - 20000;
  const incomeHigh = income + 20000;

  const row = queryOne<SimilarStorePerformanceRow>(
    `SELECT
       AVG(CASE WHEN ho.baseline_revenue > 0
            THEN ho.incremental_revenue / ho.baseline_revenue
            ELSE 0 END) AS avg_lift,
       COUNT(*) AS record_count
     FROM historical_offers ho
     JOIN historical_offer_stores hos ON hos.historical_offer_id = ho.id
     JOIN stores s ON s.id = hos.store_id
     WHERE ho.offer_catalog_id = ?
       AND s.population_density = ?
       AND s.trade_area_income BETWEEN ? AND ?
       AND s.performance_tier = ?
       AND s.id != ?`,
    [offerId, density, incomeLow, incomeHigh, tier, storeId]
  );

  if (!row || row.record_count === 0 || row.avg_lift === null) {
    return 50;
  }

  // Convert lift ratio to a 0-100 score (same scale as historical)
  const liftPct = row.avg_lift * 100;
  const score = Math.max(0, Math.min(100, (liftPct / 30) * 100));

  return Math.round(score);
}

/**
 * Score based on seasonal fit for this offer type.
 * Checks whether the current season/month historically yields better performance.
 */
export function scoreSeasonality(offerId: string, targetDate?: string): number {
  const date = targetDate ? new Date(targetDate) : new Date();
  const month = date.getMonth() + 1; // 1-12
  const dayOfWeek = date.getDay(); // 0=Sunday, 6=Saturday

  // Get the offer type for seasonal logic
  const offer = queryOne<OfferCatalogRow>(
    `SELECT id, name, offer_type, discount_value, estimated_cogs_impact, target_margin
     FROM offer_catalog WHERE id = ?`,
    [offerId]
  );

  const offerType = offer?.offer_type || '';

  // Base score: always moderate
  let score = 50;

  // Summer (Jun-Aug): combo deals and value offers score higher
  if (month >= 6 && month <= 8) {
    if (offerType === 'Combo' || offerType === 'Dollar Off' || offerType === 'Percentage Off') {
      score += 25;
    }
  }

  // Football season (Sep-Jan): BOGO and family deals score higher
  if (month >= 9 || month === 1) {
    if (offerType === 'BOGO' || offerType === 'Combo') {
      score += 25;
    }
  }

  // Weekend bonus: all offers do slightly better on weekends
  if (dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6) {
    score += 5;
  }

  // Now check historical seasonal data for this specific offer
  const seasonalRows = query<SeasonalPerformanceRow>(
    `SELECT
       CAST(strftime('%m', start_date) AS TEXT) AS month,
       AVG(CASE WHEN baseline_revenue > 0
            THEN incremental_revenue / baseline_revenue
            ELSE 0 END) AS avg_lift
     FROM historical_offers
     WHERE offer_catalog_id = ?
     GROUP BY strftime('%m', start_date)`,
    [offerId]
  );

  if (seasonalRows.length > 0) {
    // Find the best month and current month's performance
    const currentMonthStr = month.toString().padStart(2, '0');
    const currentMonthData = seasonalRows.find(r => r.month === currentMonthStr);
    const bestMonth = seasonalRows.reduce((best, r) =>
      (r.avg_lift || 0) > (best.avg_lift || 0) ? r : best,
      seasonalRows[0]
    );

    if (currentMonthData && bestMonth && bestMonth.avg_lift && bestMonth.avg_lift > 0) {
      // If current month is the best month, bonus points
      const ratio = (currentMonthData.avg_lift || 0) / bestMonth.avg_lift;
      score += Math.round(ratio * 15); // Up to 15 bonus points if this is the best season
    }
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

/**
 * Score based on how much the store needs a boost.
 * Compares recent 7-day revenue against expected weekly volume.
 */
export function scoreNeed(storeId: string): number {
  const store = queryOne<StoreRow>(
    `SELECT id, trade_area_income, population_density, performance_tier,
            avg_weekly_volume, market
     FROM stores WHERE id = ?`,
    [storeId]
  );

  if (!store || !store.avg_weekly_volume || store.avg_weekly_volume <= 0) {
    return 50;
  }

  const expectedRevenue = store.avg_weekly_volume;

  // Get the most recent 7 days of sales for this store
  const recentSales = queryOne<DailySalesAggRow>(
    `SELECT SUM(total_revenue) AS recent_revenue
     FROM daily_sales
     WHERE store_id = ?
     ORDER BY date DESC
     LIMIT 7`,
    [storeId]
  );

  // If no recent sales data at all, that's a strong need signal
  if (!recentSales || recentSales.recent_revenue === null) {
    return 80;
  }

  const recentRevenue = recentSales.recent_revenue;

  // Formula: need = max(0, min(100, (1 - recentRevenue/expectedRevenue) * 200))
  // If recent revenue is 50% of expected => need = 100
  // If recent revenue equals expected => need = 0
  // If recent revenue exceeds expected => need is 0 (clamped)
  const need = Math.max(0, Math.min(100, (1 - recentRevenue / expectedRevenue) * 200));

  // If store is performing at or above expected, keep score low (0-20)
  if (recentRevenue >= expectedRevenue) {
    return Math.round(Math.max(0, 20 - ((recentRevenue / expectedRevenue - 1) * 100)));
  }

  return Math.round(need);
}

/**
 * Score based on how recently this offer was used at the store.
 * Fresher = less risk of offer fatigue.
 */
export function scoreFreshness(offerId: string, storeId: string): number {
  const row = queryOne<FreshnessRow>(
    `SELECT MAX(ho.end_date) AS last_end_date
     FROM historical_offers ho
     JOIN historical_offer_stores hos ON hos.historical_offer_id = ho.id
     WHERE ho.offer_catalog_id = ?
       AND hos.store_id = ?`,
    [offerId, storeId]
  );

  if (!row || !row.last_end_date) {
    return 90; // Never used at this store -- very fresh
  }

  const lastUsed = new Date(row.last_end_date);
  const now = new Date();
  const daysSinceUsed = Math.floor(
    (now.getTime() - lastUsed.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysSinceUsed > 180) return 80;  // > 6 months ago
  if (daysSinceUsed > 90) return 50;   // 3-6 months ago
  if (daysSinceUsed > 30) return 20;   // 1-3 months ago
  return 5;                             // < 1 month ago -- fatigue risk
}

/**
 * Score based on the offer's margin impact.
 * Lower COGS impact and higher target margin = better score.
 */
export function scoreMargin(offerId: string): number {
  const offer = queryOne<OfferCatalogRow>(
    `SELECT id, name, offer_type, discount_value, estimated_cogs_impact, target_margin
     FROM offer_catalog WHERE id = ?`,
    [offerId]
  );

  if (!offer) {
    return 50;
  }

  const cogsImpact = offer.estimated_cogs_impact ?? 20; // default to moderate if null
  const targetMargin = offer.target_margin ?? 50;       // default to 50% if null

  // Base score from COGS: lower impact = higher score
  // Formula: score = max(0, min(100, (50 - cogsImpact) * 2.5))
  // cogsImpact of 0% => 125 clamped to 100
  // cogsImpact of 20% => 75
  // cogsImpact of 40% => 25
  // cogsImpact of 50%+ => 0
  let score = Math.max(0, Math.min(100, (50 - cogsImpact) * 2.5));

  // Bonus for high target margin (up to 15 extra points)
  // targetMargin of 60%+ gives full bonus
  const marginBonus = Math.min(15, Math.max(0, (targetMargin - 30) / 2));
  score = Math.min(100, score + marginBonus);

  return Math.round(score);
}

// ============================================================
// Reasoning Builder
// ============================================================

/**
 * Build a human-readable reasoning string based on the top contributing factors.
 */
function buildReasoning(
  scores: ScoreBreakdown,
  store: StoreRow | undefined,
  offerId: string,
  storeId: string
): string {
  const parts: { score: number; text: string }[] = [];

  // Need-based reasoning
  if (scores.need > 70 && store) {
    const recentSales = queryOne<DailySalesAggRow>(
      `SELECT SUM(total_revenue) AS recent_revenue
       FROM daily_sales
       WHERE store_id = ?
       ORDER BY date DESC
       LIMIT 7`,
      [storeId]
    );
    const expected = store.avg_weekly_volume || 0;
    const actual = recentSales?.recent_revenue || 0;
    const shortfall = expected > 0
      ? Math.round((1 - actual / expected) * 100)
      : 0;
    parts.push({
      score: scores.need,
      text: `This store is underperforming baseline by ${shortfall}%.`,
    });
  }

  // Historical reasoning
  if (scores.historical > 70) {
    const row = queryOne<HistoricalAggRow>(
      `SELECT
         AVG(CASE WHEN baseline_revenue > 0
              THEN incremental_revenue / baseline_revenue
              ELSE 0 END) AS avg_lift,
         AVG(repeat_rate_post) AS avg_repeat_rate,
         AVG(new_customer_pct) AS avg_new_customer_pct,
         COUNT(*) AS record_count
       FROM historical_offers
       WHERE offer_catalog_id = ?`,
      [offerId]
    );
    const avgLiftPct = row && row.avg_lift !== null
      ? Math.round(row.avg_lift * 100)
      : 0;
    parts.push({
      score: scores.historical,
      text: `This offer type has a strong track record with ${avgLiftPct}% average lift.`,
    });
  }

  // Store fit reasoning
  if (scores.storeFit > 70 && store) {
    const density = store.population_density || 'similar';
    const market = store.market || 'comparable';
    parts.push({
      score: scores.storeFit,
      text: `This offer performs well in ${density.toLowerCase()} ${market} stores.`,
    });
  }

  // Freshness reasoning
  if (scores.freshness > 80) {
    parts.push({
      score: scores.freshness,
      text: `This offer hasn't been used at this store recently.`,
    });
  }

  // Margin reasoning
  if (scores.margin > 70) {
    parts.push({
      score: scores.margin,
      text: `This offer preserves strong margins.`,
    });
  }

  // Seasonality reasoning
  if (scores.seasonality > 70) {
    parts.push({
      score: scores.seasonality,
      text: `Current season is favorable for this offer type.`,
    });
  }

  // Sort by score descending and take top 3
  parts.sort((a, b) => b.score - a.score);
  const topParts = parts.slice(0, 3);

  if (topParts.length === 0) {
    return 'This offer shows moderate potential across all scoring factors.';
  }

  return topParts.map(p => p.text).join(' ');
}

// ============================================================
// Main Recommendation Engine
// ============================================================

/**
 * Generate ranked offer recommendations for a given store.
 * Returns the top 10 offers sorted by weighted composite score.
 */
export function getRecommendations(
  storeId: string,
  weights?: Partial<ScoringWeights>,
  targetDate?: string
): Recommendation[] {
  // Merge provided weights with defaults
  const w: ScoringWeights = { ...DEFAULT_WEIGHTS, ...weights };

  // Fetch all offers from the catalog
  const offers = query<OfferCatalogRow>(
    `SELECT id, name, offer_type, discount_value, estimated_cogs_impact, target_margin
     FROM offer_catalog`
  );

  // Fetch the store for reasoning context
  const store = queryOne<StoreRow>(
    `SELECT id, trade_area_income, population_density, performance_tier,
            avg_weekly_volume, market
     FROM stores WHERE id = ?`,
    [storeId]
  );

  const recommendations: Recommendation[] = offers.map((offer) => {
    // Calculate all 6 dimension scores
    const historical = scoreHistorical(offer.id);
    const storeFit = scoreStoreFit(offer.id, storeId);
    const seasonality = scoreSeasonality(offer.id, targetDate);
    const need = scoreNeed(storeId);
    const freshness = scoreFreshness(offer.id, storeId);
    const margin = scoreMargin(offer.id);

    // Weighted total
    const total = Math.round(
      historical * w.historical +
      storeFit * w.storeFit +
      seasonality * w.seasonality +
      need * w.need +
      freshness * w.freshness +
      margin * w.margin
    );

    const scores: ScoreBreakdown = {
      historical,
      storeFit,
      seasonality,
      need,
      freshness,
      margin,
      total,
    };

    // Build the reasoning string
    const reasoning = buildReasoning(scores, store, offer.id, storeId);

    // Calculate predicted lift from historical data, adjusted by store fit
    const liftRow = queryOne<HistoricalLiftRow>(
      `SELECT
         AVG(CASE WHEN baseline_revenue > 0
              THEN incremental_revenue / baseline_revenue
              ELSE 0 END) AS avg_lift,
         COUNT(*) AS record_count
       FROM historical_offers
       WHERE offer_catalog_id = ?`,
      [offer.id]
    );

    let predictedLift = 0;
    if (liftRow && liftRow.avg_lift !== null && liftRow.record_count > 0) {
      // Base lift from historical data (as percentage)
      predictedLift = liftRow.avg_lift * 100;
      // Adjust by store fit: if storeFit is above average (50), amplify; below, dampen
      const fitMultiplier = 0.5 + (storeFit / 100);
      predictedLift = Math.round(predictedLift * fitMultiplier * 10) / 10;
    } else {
      // No history: estimate conservatively based on offer type
      predictedLift = 5; // default conservative 5% lift estimate
    }

    // Calculate confidence based on amount of historical data
    // More data points = higher confidence, capped at 1.0
    const dataCount = liftRow?.record_count || 0;
    let confidence: number;
    if (dataCount === 0) {
      confidence = 0.1; // Very low confidence for untested offers
    } else if (dataCount <= 2) {
      confidence = 0.3;
    } else if (dataCount <= 5) {
      confidence = 0.5;
    } else if (dataCount <= 10) {
      confidence = 0.7;
    } else if (dataCount <= 20) {
      confidence = 0.85;
    } else {
      confidence = 0.95;
    }

    return {
      offerId: offer.id,
      offerName: offer.name || '',
      offerType: offer.offer_type || '',
      discountValue: offer.discount_value || '',
      predictedLift,
      confidence,
      scores,
      reasoning,
    };
  });

  // Sort by total score descending, then by predicted lift as tiebreaker
  recommendations.sort((a, b) => {
    if (b.scores.total !== a.scores.total) {
      return b.scores.total - a.scores.total;
    }
    return b.predictedLift - a.predictedLift;
  });

  // Return top 10
  return recommendations.slice(0, 10);
}
