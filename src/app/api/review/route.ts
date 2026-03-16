import { prisma } from '@/lib/prisma';
import { calculateNextReview } from '@/lib/srs';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/review — buscar cards vencidos (prontos para revisão)
export async function GET() {
  const now = new Date();

  const cards = await prisma.card.findMany({
    where: {
      nextReviewAt: { lte: now },
    },
    orderBy: { nextReviewAt: 'asc' },
  });

  return NextResponse.json(cards);
}

// POST /api/review — processar revisão (acerto/erro)
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { cardId, correct } = body;

  if (!cardId || typeof correct !== 'boolean') {
    return NextResponse.json(
      { error: 'cardId e correct (boolean) são obrigatórios' },
      { status: 400 }
    );
  }

  // Buscar card atual
  const card = await prisma.card.findUnique({ where: { id: cardId } });
  if (!card) {
    return NextResponse.json({ error: 'Card não encontrado' }, { status: 404 });
  }

  // Calcular novo agendamento
  const result = calculateNextReview(
    { intervalDays: card.intervalDays, ease: card.ease },
    correct
  );

  // Atualizar card + criar review
  const [updatedCard] = await prisma.$transaction([
    prisma.card.update({
      where: { id: cardId },
      data: {
        intervalDays: result.intervalDays,
        ease: result.ease,
        nextReviewAt: result.nextReviewAt,
        lastReviewAt: new Date(),
      },
    }),
    prisma.review.create({
      data: {
        cardId,
        correct,
      },
    }),
  ]);

  return NextResponse.json(updatedCard);
}
