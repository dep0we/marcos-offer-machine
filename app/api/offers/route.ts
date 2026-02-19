import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';

interface OfferCatalogItem {
  id: string;
  name: string;
  offer_type: string;
  discount_value: number;
  description: string;
  min_order: number | null;
  valid_days: string | null;
  daypart: string | null;
  category: string;
}

interface OfferPerformanceSummary {
  times_used: number;
  avg_lift_pct: number | null;
  avg_margin: number | null;
  avg_new_customer_pct: number | null;
  avg_repeat_rate: number | null;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const type = searchParams.get('type');

    if (id) {
      const offer = queryOne<OfferCatalogItem>(
        'SELECT * FROM offer_catalog WHERE id = ?',
        [id]
      );
      if (!offer) {
        return NextResponse.json({ error: 'Offer not found' }, { status: 404 });
      }

      const performanceSummary = queryOne<OfferPerformanceSummary>(`
        SELECT
          COUNT(*) as times_used,
          AVG(incremental_revenue / NULLIF(baseline_revenue, 0) * 100) as avg_lift_pct,
          AVG(margin_with_offer) as avg_margin,
          AVG(new_customer_pct) as avg_new_customer_pct,
          AVG(repeat_rate_post) as avg_repeat_rate
        FROM historical_offers WHERE offer_catalog_id = ?
      `, [id]);

      return NextResponse.json({
        ...offer,
        performanceSummary,
      });
    }

    let sql = 'SELECT * FROM offer_catalog';
    const params: unknown[] = [];
    if (type) {
      sql += ' WHERE offer_type = ?';
      params.push(type);
    }
    sql += ' ORDER BY offer_type, id';

    const offers = query<OfferCatalogItem>(sql, params);
    return NextResponse.json(offers);
  } catch (error) {
    console.error('Offers API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch offer data' },
      { status: 500 }
    );
  }
}
