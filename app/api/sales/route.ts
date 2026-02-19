import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

interface DailySalesRow {
  date: string;
  store_id: string;
  total_revenue: number;
  transaction_count: number;
  avg_ticket: number;
  new_customer_count: number;
  returning_customer_count: number;
  discount_amount: number;
}

interface AggregatedSalesRow {
  period: string;
  period_start: string;
  total_revenue: number;
  transaction_count: number;
  avg_ticket: number;
  new_customer_count: number;
  returning_customer_count: number;
  discount_amount: number;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const storeId = searchParams.get('store_id');
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');
    const aggregate = searchParams.get('aggregate');

    if (!storeId) {
      return NextResponse.json(
        { error: 'store_id query parameter is required' },
        { status: 400 }
      );
    }

    if (aggregate === 'weekly' || aggregate === 'monthly') {
      const periodFormat =
        aggregate === 'weekly'
          ? "strftime('%Y-W%W', date)"
          : "strftime('%Y-%m', date)";

      const conditions: string[] = ['store_id = ?'];
      const params: unknown[] = [storeId];

      if (startDate) {
        conditions.push('date >= ?');
        params.push(startDate);
      }
      if (endDate) {
        conditions.push('date <= ?');
        params.push(endDate);
      }

      if (!startDate && !endDate) {
        conditions.push("date >= date('now', '-90 days')");
      }

      const whereClause = conditions.join(' AND ');

      const sql = `
        SELECT
          ${periodFormat} as period,
          MIN(date) as period_start,
          SUM(total_revenue) as total_revenue,
          SUM(transaction_count) as transaction_count,
          AVG(avg_ticket) as avg_ticket,
          SUM(new_customer_count) as new_customer_count,
          SUM(returning_customer_count) as returning_customer_count,
          SUM(discount_amount) as discount_amount
        FROM daily_sales
        WHERE ${whereClause}
        GROUP BY period
        ORDER BY period
      `;

      const data = query<AggregatedSalesRow>(sql, params);
      return NextResponse.json(data);
    }

    // Default: return raw daily data
    const conditions: string[] = ['store_id = ?'];
    const params: unknown[] = [storeId];

    if (startDate) {
      conditions.push('date >= ?');
      params.push(startDate);
    }
    if (endDate) {
      conditions.push('date <= ?');
      params.push(endDate);
    }

    if (!startDate && !endDate) {
      conditions.push("date >= date('now', '-90 days')");
    }

    const whereClause = conditions.join(' AND ');
    const sql = `
      SELECT * FROM daily_sales
      WHERE ${whereClause}
      ORDER BY date
    `;

    const data = query<DailySalesRow>(sql, params);
    return NextResponse.json(data);
  } catch (error) {
    console.error('Sales API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sales data' },
      { status: 500 }
    );
  }
}
