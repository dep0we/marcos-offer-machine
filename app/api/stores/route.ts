import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';

interface Store {
  id: string;
  name: string;
  market: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  store_type: string;
  opened_date: string;
}

interface SalesSummary {
  avg_daily_revenue: number | null;
  total_revenue_30d: number | null;
  avg_daily_transactions: number | null;
  avg_ticket: number | null;
}

interface OfferCount {
  count: number;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const market = searchParams.get('market');

    if (id) {
      const store = queryOne<Store>('SELECT * FROM stores WHERE id = ?', [id]);
      if (!store) {
        return NextResponse.json({ error: 'Store not found' }, { status: 404 });
      }

      const salesSummary = queryOne<SalesSummary>(`
        SELECT
          AVG(total_revenue) as avg_daily_revenue,
          SUM(total_revenue) as total_revenue_30d,
          AVG(transaction_count) as avg_daily_transactions,
          AVG(avg_ticket) as avg_ticket
        FROM daily_sales
        WHERE store_id = ? AND date >= date('now', '-30 days')
      `, [id]);

      const offerCount = queryOne<OfferCount>(`
        SELECT COUNT(*) as count FROM historical_offer_stores WHERE store_id = ?
      `, [id]);

      return NextResponse.json({
        ...store,
        salesSummary,
        offerCount: offerCount?.count || 0,
      });
    }

    let sql = 'SELECT * FROM stores';
    const params: unknown[] = [];
    if (market) {
      sql += ' WHERE market = ?';
      params.push(market);
    }
    sql += ' ORDER BY market, id';

    const stores = query<Store>(sql, params);
    return NextResponse.json(stores);
  } catch (error) {
    console.error('Stores API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch store data' },
      { status: 500 }
    );
  }
}
