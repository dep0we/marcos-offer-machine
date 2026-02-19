import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const offerId = searchParams.get('offer_id');
    const market = searchParams.get('market');
    const limitParam = searchParams.get('limit');

    const conditions: string[] = [];
    const params: unknown[] = [];

    let sql = `
      SELECT h.*, oc.name as offer_name, oc.offer_type, oc.discount_value
      FROM historical_offers h
      JOIN offer_catalog oc ON h.offer_catalog_id = oc.id
    `;

    if (offerId) {
      conditions.push('h.offer_catalog_id = ?');
      params.push(offerId);
    }

    if (market) {
      conditions.push('h.geographic_scope LIKE ?');
      params.push(`%${market}%`);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY h.start_date DESC';

    if (limitParam) {
      const limit = parseInt(limitParam, 10);
      if (!isNaN(limit) && limit > 0) {
        sql += ' LIMIT ?';
        params.push(limit);
      }
    }

    const history = query<HistoricalOffer>(sql, params);
    return NextResponse.json(history);
  } catch (error) {
    console.error('History API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch historical offer data' },
      { status: 500 }
    );
  }
}
