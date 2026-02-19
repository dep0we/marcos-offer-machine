import { NextRequest, NextResponse } from 'next/server';
import { getRecommendations, ScoringWeights } from '@/lib/scoring';

interface RecommendRequestBody {
  storeId: string;
  weights?: Partial<ScoringWeights>;
  targetDate?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: RecommendRequestBody = await request.json();
    const { storeId, weights, targetDate } = body;

    if (!storeId) {
      return NextResponse.json(
        { error: 'storeId is required' },
        { status: 400 }
      );
    }

    const recommendations = getRecommendations(storeId, weights, targetDate);
    return NextResponse.json(recommendations);
  } catch (error) {
    console.error('Recommendation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate recommendations' },
      { status: 500 }
    );
  }
}
