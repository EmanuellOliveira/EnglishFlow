import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// GET /api/stats — estatísticas para o dashboard
export async function GET() {
  const now = new Date();

  const [totalCards, dueCards, totalReviews, recentReviews, writingEntries] =
    await Promise.all([
      prisma.card.count(),
      prisma.card.count({ where: { nextReviewAt: { lte: now } } }),
      prisma.review.count(),
      prisma.review.findMany({
        orderBy: { reviewedAt: 'desc' },
        take: 50,
        select: { correct: true, reviewedAt: true },
      }),
      prisma.writingEntry.count(),
    ]);

  const correctCount = recentReviews.filter((r) => r.correct).length;
  const accuracy = recentReviews.length > 0
    ? Math.round((correctCount / recentReviews.length) * 100)
    : 0;

  return NextResponse.json({
    totalCards,
    dueCards,
    totalReviews,
    accuracy,
    writingEntries,
  });
}
