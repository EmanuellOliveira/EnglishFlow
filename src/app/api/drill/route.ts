import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// GET /api/drill — gerar sessão de 10 cards para treino diário
export async function GET() {
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const TARGET_COUNT = 10;

  // Prioridade 1: cards vencidos
  const overdue = await prisma.card.findMany({
    where: { nextReviewAt: { lte: now } },
    orderBy: { nextReviewAt: 'asc' },
    take: TARGET_COUNT,
  });

  const selectedIds = new Set(overdue.map((c) => c.id));
  let items = [...overdue];

  // Prioridade 2: cards próximos a vencer (próximas 24h)
  if (items.length < TARGET_COUNT) {
    const upcoming = await prisma.card.findMany({
      where: {
        nextReviewAt: { gt: now, lte: tomorrow },
        id: { notIn: Array.from(selectedIds) },
      },
      orderBy: { nextReviewAt: 'asc' },
      take: TARGET_COUNT - items.length,
    });
    upcoming.forEach((c) => selectedIds.add(c.id));
    items = [...items, ...upcoming];
  }

  // Prioridade 3: completar com cards aleatórios
  if (items.length < TARGET_COUNT) {
    const remaining = await prisma.card.findMany({
      where: {
        id: { notIn: Array.from(selectedIds) },
      },
      take: TARGET_COUNT - items.length,
    });
    items = [...items, ...remaining];
  }

  // Embaralhar
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }

  return NextResponse.json(items);
}
